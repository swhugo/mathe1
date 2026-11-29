// Wave (wie in Geometry Dash) – kostet 50 Punkte pro Runde, höchstens 3 Runden pro Tag.
// Steuerung: Leertaste, Pfeil hoch, Maus oder Finger gedrückt halten = hoch, loslassen = runter.
(function () {
    const COST = 50;
    const LIMIT_MSG = 'Du hast heute schon 3 Mal gespielt. Komm morgen wieder!';
    const canvas = document.getElementById('waveCanvas');
    const playBtn = document.getElementById('wavePlayBtn');
    const info = document.getElementById('waveInfo');
    const card = document.getElementById('waveCard');
    const modal = document.getElementById('waveModal');
    const closeBtn = document.getElementById('waveCloseBtn');
    const msg = document.getElementById('arcadeMsg');
    if (!canvas || !playBtn || !card || !modal) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const PLAYER_X = 120, HIT = 5, SPEED = 3.2;
    const START_GAP = 170, MIN_GAP = 105, MAX_SLOPE = 0.6, MARGIN = 20;
    const STEP_MS = 1000 / 60; // gleich schnell auf jedem Bildschirm

    let y, trail, points, distance, running = false, started = false, holding = false;
    let rafId = 0, lastTime = 0, waiting = 0;
    let color = '#00f0ff'; // Farbe der Welle, im Shop änderbar
    let background = 'standard'; // auch im Shop änderbar

    // Der Tunnel besteht aus Punkten: x, Mitte und Höhe der Öffnung
    function extendTunnel() {
        while (points[points.length - 1].x < distance + W + 100) {
            const last = points[points.length - 1];
            const length = 50 + Math.random() * 60;
            const gap = Math.max(MIN_GAP, START_GAP - last.x / 120);
            const low = gap / 2 + MARGIN, high = H - gap / 2 - MARGIN;
            // flacher als 45 Grad, damit die Welle immer folgen kann
            let change = (Math.random() * 2 - 1) * MAX_SLOPE * length;
            if (last.center + change < low || last.center + change > high) change = -change;
            const center = Math.max(low, Math.min(high, last.center + change));
            points.push({ x: last.x + length, center, gap });
        }
        // Punkte, die links aus dem Bild sind, wegwerfen
        while (points.length > 2 && points[1].x < distance) points.shift();
    }

    // Decke und Boden an der Stelle x (Weltkoordinate)
    function edgesAt(x) {
        let i = 0;
        while (i < points.length - 2 && points[i + 1].x < x) i++;
        const a = points[i], b = points[i + 1];
        const t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
        const center = a.center + (b.center - a.center) * t;
        const gap = a.gap + (b.gap - a.gap) * t;
        return { top: center - gap / 2, bottom: center + gap / 2 };
    }

    function reset() {
        y = H / 2;
        distance = 0;
        started = false;
        holding = false;
        trail = [];
        // am Anfang ein gerades Stück
        points = [{ x: 0, center: H / 2, gap: START_GAP }, { x: W, center: H / 2, gap: START_GAP }];
        extendTunnel();
    }

    function score() { return Math.floor(distance / 60); }

    function end() {
        running = false;
        window.matheGames.reportScore('wave', score());
        const left = window.matheGames.getPlaysLeft('wave');
        playBtn.style.display = left > 0 ? '' : 'none';
        info.textContent = `Game Over! Score: ${score()} (Rekord: ${window.matheGames.getBest('wave')}). ` + (left > 0
            ? `Nochmal spielen kostet ${COST} Punkte (heute noch ${left} Mal).`
            : LIMIT_MSG);
    }

    function update() {
        if (!started) return; // wartet auf den ersten Tastendruck
        distance += SPEED;
        y += holding ? -SPEED : SPEED; // immer im 45-Grad-Winkel
        extendTunnel();
        trail.push({ x: distance + PLAYER_X, y });
        while (trail.length && trail[0].x < distance) trail.shift();
        const hit = [-HIT, 0, HIT].some(dx => {
            const e = edgesAt(distance + PLAYER_X + dx);
            return y - HIT < e.top || y + HIT > e.bottom;
        });
        if (hit) end();
    }

    // Decke (sign -1) oder Boden (sign 1) zeichnen
    function drawWall(outerY, sign) {
        ctx.beginPath();
        ctx.moveTo(points[0].x - distance, outerY);
        points.forEach(p => ctx.lineTo(p.x - distance, p.center + sign * p.gap / 2));
        ctx.lineTo(points[points.length - 1].x - distance, outerY);
        ctx.closePath();
        ctx.fillStyle = '#14145a';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function draw() {
        if (!window.drawGameBackground(ctx, W, H, background)) {
            const sky = ctx.createLinearGradient(0, 0, 0, H);
            sky.addColorStop(0, '#2b32c8');
            sky.addColorStop(1, '#5b2fd0');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, W, H);
        }
        drawWall(-5, -1);
        drawWall(H + 5, 1);

        // Spur hinter der Welle
        if (trail.length > 1) {
            ctx.beginPath();
            trail.forEach(p => ctx.lineTo(p.x - distance, p.y));
            ctx.strokeStyle = color;
            ctx.lineWidth = 5;
            ctx.stroke();
        }

        // die Welle: ein Pfeil, der nach oben oder unten zeigt
        ctx.save();
        ctx.translate(PLAYER_X, y);
        if (started) ctx.rotate(holding ? -Math.PI / 4 : Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-9, -9);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-9, 9);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(String(score()), W / 2, 34);
        if (running && !started) {
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText('Drücken zum Starten', W / 2, H / 2 - 40);
        }
    }

    function loop(time) {
        if (!running) return;
        waiting += Math.min(time - lastTime, 100);
        lastTime = time;
        while (running && waiting >= STEP_MS) {
            update();
            waiting -= STEP_MS;
        }
        draw();
        if (running) rafId = requestAnimationFrame(loop);
    }

    function startRound() {
        const api = window.matheGames;
        if (!api || api.getPlaysLeft('wave') <= 0 || !api.spendPoints(COST)) return false;
        api.usePlay('wave');
        color = api.getSkin('wave');
        background = api.getSkin('gamebg');
        cancelAnimationFrame(rafId);
        reset();
        running = true;
        playBtn.style.display = 'none';
        info.textContent = 'Gedrückt halten = hoch, loslassen = runter';
        waiting = 0;
        lastTime = performance.now();
        draw();
        rafId = requestAnimationFrame(loop);
        return true;
    }

    function press() {
        if (!running) return;
        holding = true;
        started = true;
    }

    function release() { holding = false; }

    // Klick auf die Spielkarte: bezahlen, Spiel öffnen
    card.addEventListener('click', () => {
        card.blur(); // sonst startet die Leertaste nach Game Over aus Versehen eine neue Runde
        const api = window.matheGames;
        if (api && api.getPlaysLeft('wave') <= 0) {
            msg.textContent = LIMIT_MSG;
            return;
        }
        if (!api || api.getPoints() < COST) {
            msg.textContent = `Du brauchst ${COST} Punkte (du hast ${api ? api.getPoints() : 0}). Löse Aufgaben, um Punkte zu sammeln!`;
            return;
        }
        msg.textContent = '';
        modal.style.display = 'flex';
        startRound();
    });

    playBtn.addEventListener('click', () => {
        if (running) return;
        if (!startRound()) {
            info.textContent = window.matheGames.getPlaysLeft('wave') <= 0
                ? LIMIT_MSG
                : `Du brauchst ${COST} Punkte für eine neue Runde.`;
        }
    });

    closeBtn.addEventListener('click', () => {
        running = false;
        modal.style.display = 'none';
    });

    const isControl = e => e.code === 'Space' || e.code === 'ArrowUp';
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    document.addEventListener('keydown', e => {
        if (isControl(e) && running) { e.preventDefault(); press(); }
    });
    document.addEventListener('keyup', e => { if (isControl(e)) release(); });

    reset();
    draw();
})();
