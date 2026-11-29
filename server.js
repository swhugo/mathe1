const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const IDEAS_FILE = path.join(ROOT, 'ideas.json'); // hier landen die Ideen
const MAX_IDEAS = 500;
const MAX_BYTES = 4000;
const VISITORS_FILE = path.join(ROOT, 'visitors.json'); // hier werden die Besucher gezählt
const MAX_VISITORS = 5000;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function sendJson(res, status, value) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(value));
}

// Kommt die Anfrage von diesem Computer? Nur dann darf man die Ideen lesen und löschen.
function isOwner(req) {
    const fromHere = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    return fromHere && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '');
}

function readIdeas() {
    try {
        const ideas = JSON.parse(fs.readFileSync(IDEAS_FILE, 'utf8'));
        return Array.isArray(ideas) ? ideas : [];
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error; // eine kaputte Datei nicht überschreiben
    }
}

function writeIdeas(ideas) {
    fs.writeFileSync(IDEAS_FILE, JSON.stringify(ideas, null, 2), 'utf8');
}

function addIdea(req, res) {
    // nur Anfragen von der eigenen Seite (fremde Webseiten können diesen Typ nicht einfach senden)
    if (!String(req.headers['content-type']).startsWith('application/json')) return sendJson(res, 415, {});
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
        size += chunk.length;
        if (size <= MAX_BYTES) chunks.push(chunk);
    });
    req.on('end', () => {
        if (size > MAX_BYTES) return sendJson(res, 413, {});
        try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            const text = String(body.text || '').trim().slice(0, 500);
            const name = String(body.name || '').trim().slice(0, 20);
            if (!text) return sendJson(res, 400, {});
            const ideas = readIdeas();
            if (ideas.length >= MAX_IDEAS) return sendJson(res, 507, {});
            const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
            ideas.push({ id, name, text, date: new Date().toISOString() });
            writeIdeas(ideas);
            sendJson(res, 201, {});
        } catch (error) {
            sendJson(res, 400, {});
        }
    });
}

function handleIdeas(req, res, id) {
    if (req.method === 'POST' && !id) return addIdea(req, res);
    if (!isOwner(req)) return sendJson(res, 403, {});
    try {
        if (req.method === 'GET' && !id) return sendJson(res, 200, readIdeas());
        if (req.method === 'DELETE' && id) {
            writeIdeas(readIdeas().filter(idea => idea.id !== id));
            return sendJson(res, 200, {});
        }
    } catch (error) {
        return sendJson(res, 500, {});
    }
    sendJson(res, 405, {});
}

// Besucher: zu jeder zufälligen Browser-Nummer wird nur der letzte Besuchstag gespeichert
function readVisitors() {
    try {
        const visitors = JSON.parse(fs.readFileSync(VISITORS_FILE, 'utf8'));
        return visitors && typeof visitors === 'object' && !Array.isArray(visitors) ? visitors : {};
    } catch (error) {
        if (error.code === 'ENOENT') return {};
        throw error; // eine kaputte Datei nicht überschreiben
    }
}

// Datum auf diesem Computer als JJJJ-MM-TT
function day(daysAgo = 0) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toLocaleDateString('sv-SE');
}

function addVisitor(req, res) {
    if (!String(req.headers['content-type']).startsWith('application/json')) return sendJson(res, 415, {});
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
        size += chunk.length;
        if (size <= MAX_BYTES) chunks.push(chunk);
    });
    req.on('end', () => {
        if (size > MAX_BYTES) return sendJson(res, 413, {});
        try {
            const { id } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (typeof id !== 'string' || !/^[a-z0-9]{8,32}$/.test(id)) return sendJson(res, 400, {});
            if (isOwner(req)) return sendJson(res, 200, {}); // du selbst zählst nicht mit
            const visitors = readVisitors();
            if (!Object.hasOwn(visitors, id) && Object.keys(visitors).length >= MAX_VISITORS) return sendJson(res, 507, {});
            visitors[id] = day();
            fs.writeFileSync(VISITORS_FILE, JSON.stringify(visitors, null, 2), 'utf8');
            sendJson(res, 200, {});
        } catch (error) {
            sendJson(res, 400, {});
        }
    });
}

function handleVisitors(req, res) {
    if (req.method === 'POST') return addVisitor(req, res);
    if (!isOwner(req)) return sendJson(res, 403, {});
    if (req.method !== 'GET') return sendJson(res, 405, {});
    try {
        const days = Object.values(readVisitors());
        sendJson(res, 200, {
            total: days.length,
            today: days.filter(last => last === day()).length,
            week: days.filter(last => last >= day(6)).length
        });
    } catch (error) {
        sendJson(res, 500, {});
    }
}

function notFound(res) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 Nicht gefunden</h1>');
}

// Nur die Dateien der Webseite ausliefern: nichts außerhalb des Ordners und nichts Verstecktes
function serveFile(res, pathname) {
    const filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
    const relative = path.relative(ROOT, filePath);
    const hidden = relative.split(path.sep).some(part => part.startsWith('.'));
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()];
    if (!type || hidden || path.isAbsolute(relative)) return notFound(res);
    fs.readFile(filePath, (error, content) => {
        if (error) return notFound(res);
        res.writeHead(200, { 'Content-Type': type });
        res.end(content);
    });
}

const server = http.createServer((req, res) => {
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch (error) {
        return notFound(res);
    }
    const ideas = pathname.match(/^\/api\/ideas(?:\/([a-z0-9]+))?$/);
    if (ideas) return handleIdeas(req, res, ideas[1]);
    if (pathname === '/api/visitors') return handleVisitors(req, res);
    serveFile(res, pathname);
});

server.listen(PORT, () => {
    console.log(`Mathe-Trainer läuft unter http://localhost:${PORT}`);
    Object.values(os.networkInterfaces()).flat()
        .filter(address => address.family === 'IPv4' && !address.internal)
        .forEach(address => console.log(`Für Geräte im selben WLAN: http://${address.address}:${PORT}`));
});
