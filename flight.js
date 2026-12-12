// Der Flug zwischen den beiden Apps ist ein kleines Spiel: selbst starten, Sterne und Sprit
// sammeln, Gewitterwolken ausweichen und landen. W = steigen, S = sinken, loslassen = Höhe halten.
// Manchmal brennt ein Triebwerk oder der Tank wird leer: dann notlanden, sonst gibt es einen Absturz.
// Die Fluglinie heißt so wie der Name im Profil. Das Flugzeug und seine Farbe kauft man im Shop.

// Die Flugzeuge: Größe, Passagiere, Steigkraft, Spritverbrauch und Tempo
window.flightModels = {
    jet: { name: 'Standard Jet', scale: 1, pax: [60, 180], lift: 1, fuel: 1, speed: 1, engines: [[24, 42, 28, 13]] },
    prop: { name: 'Propeller Plane', scale: 0.85, pax: [12, 40], lift: 1.15, fuel: 0.7, speed: 0.85, engines: [[24, 42, 16, 9]] },
    concorde: { name: 'Supersonic Jet', scale: 1.05, pax: [80, 120], lift: 1, fuel: 1.35, speed: 1.25, engines: [[-95, 44, 30, 9], [-95, 58, 28, 8]] },
    jumbo: { name: 'Jumbo Jet', scale: 1.3, pax: [300, 480], lift: 0.85, fuel: 1.15, speed: 1, engines: [[24, 42, 26, 12], [-16, 54, 24, 11]] },
    a380: { name: 'Giant Double-Decker (A380)', scale: 1.5, pax: [500, 800], lift: 0.75, fuel: 1.3, speed: 0.95, engines: [[26, 42, 26, 12], [-20, 54, 24, 11]] }
};

// Farben: Rumpf | Streifen | Leitwerk
window.flightColors = {
    standard: '#ffffff|#2b6cb0|#c53030',
    gold: '#f6e27a|#b7791f|#975a16',
    black: '#2d3748|#ed8936|#1a202c',
    pink: '#fed7e2|#d53f8c|#97266d',
    camo: '#8fae6b|#4a6b2f|#2f4a1f',
    retro: '#fff3d6|#dd6b20|#c05621',
    rainbow: '#ffffff|rainbow|#805ad5',
    pegasus: '#ffffff|#e30613|#fcd116'
};

// Zeichnet ein Flugzeug von der Seite (Nase nach rechts, Mitte bei 0/0). Auch für die Vorschau im Shop.
window.drawFlightPlane = function (g, o) {
    const m = window.flightModels[o.model] || window.flightModels.jet;
    const parts = String(o.color || '').split('|');
    const [body, stripe, tail] = parts.length === 3 ? parts : window.flightColors.standard.split('|');
    const time = o.time || 0;
    const letter = o.letter || '';
    const airline = o.airline || '';
    const lightBody = (() => {
        const hex = body.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16), gr = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
        return 0.3 * r + 0.59 * gr + 0.11 * b > 120;
    })();
    const ink = lightBody ? '#1a365d' : '#ffffff';

    const shape = (points, color) => {
        g.beginPath();
        points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = color;
        g.fill();
    };
    const oval = (x, y, rx, ry, color) => {
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
        g.fillStyle = color;
        g.fill();
    };
    const label = (value, x, y, size, color, width) => {
        g.font = `bold ${size}px 'Segoe UI', sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = color;
        g.fillText(value, x, y, width);
    };
    // ein Streifen von links nach rechts (Regenbogen = vier bunte)
    const band = (points) => {
        if (stripe !== 'rainbow') { shape(points, stripe); return; }
        ['#e53e3e', '#ecc94b', '#48bb78', '#4299e1'].forEach((color, i) => {
            shape(points.map(([x, y], k) => [x, y + (k < 2 ? 0 : 0) + i * 2.6 - 3.9]), color);
        });
    };

    g.save();
    g.scale(o.zoom * m.scale, o.zoom * m.scale);

    const burningEngine = m.engines[0];
    const flames = () => {
        if (!o.burning) return;
        const dx = burningEngine[0] - 24, dy = burningEngine[1] - 42;
        const flicker = Math.sin(time / 45) * 10 + Math.sin(time / 31) * 6;
        const mv = points => points.map(([x, y]) => [x + dx, y + dy]);
        shape(mv([[40, 34], [-50 - flicker, 38], [-110 - flicker * 1.5, 44], [-48 - flicker, 52], [40, 52]]), '#e53e3e');
        shape(mv([[34, 38], [-30 - flicker, 42], [-72 - flicker, 45], [-28 - flicker, 49], [34, 49]]), '#ed8936');
        shape(mv([[28, 41], [-10 - flicker * 0.5, 43], [-36 - flicker, 45], [-8 - flicker * 0.5, 47], [28, 47]]), '#faf089');
    };
    const gearAt = (positions) => {
        if (!(o.gear > 0)) return;
        positions.forEach(([x, y]) => {
            g.fillStyle = '#4a5568';
            g.fillRect(x - 3, 16, 6, (y - 16) * o.gear);
            oval(x, 16 + (y - 16) * o.gear + 6, 10, 10, '#1a202c');
            oval(x, 16 + (y - 16) * o.gear + 6, 4, 4, '#a0aec0');
        });
    };
    const lights = () => {
        if (!o.night) return;
        const blink = Math.sin(time / 260) > 0.6;
        oval(-52, -46, 4, 4, '#ff3b3b');
        oval(66, 14, 4, 4, '#3bff6b');
        if (blink) { oval(-146, -86, 5, 5, '#ffffff'); oval(0, 25, 4, 4, '#ffffff'); }
    };

    if (o.model === 'concorde') {
        shape([[-118, -6], [-152, -74], [-124, -74], [-72, -10]], tail);
        label(letter, -124, -48, 22, '#fff', 30);
        g.beginPath(); // schmaler Rumpf mit spitzer Nase
        g.moveTo(-150, -8);
        g.quadraticCurveTo(-20, -24, 110, -10);
        g.quadraticCurveTo(160, -2, 196, 8);
        g.quadraticCurveTo(120, 16, 60, 18);
        g.lineTo(-100, 18);
        g.quadraticCurveTo(-140, 12, -150, -8);
        g.fillStyle = body;
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#a0aec0';
        g.stroke();
        band([[-128, 6], [150, 6], [146, 10], [-110, 11]]);
        shape([[100, -9], [130, -6], [142, -1], [104, -1]], '#2d3748');
        for (let x = -90; x <= 90; x += 11) oval(x, -7, 2.4, 3.4, '#4a5568');
        label(airline, -8, 3, 14, ink, 150);
        shape([[96, 12], [-110, 14], [-156, 68], [-70, 64]], '#cbd5e0'); // Delta-Flügel
        gearAt([[-20, 40], [110, 34]]);
        m.engines.forEach(([x, y, rx, ry], i) => {
            oval(x, y, rx, ry, o.burning && i === 0 ? '#1a202c' : '#2d3748');
            oval(x + rx - 4, y, 4, ry - 2, '#718096');
        });
        flames();
        lights();
        g.restore();
        return;
    }

    shape([[-135, -8], [-150, -88], [-112, -88], [-72, -14]], tail); // Leitwerk
    label(letter, -116, -55, 30, '#fff', 40);
    shape([[-20, -6], [-62, -46], [-40, -46], [28, -6]], '#a0aec0'); // hinterer Flügel
    gearAt(o.model === 'jumbo' || o.model === 'a380' ? [[-30, 40], [20, 40], [96, 34]] : [[-18, 40], [92, 34]]);
    if (o.model === 'jumbo' || o.model === 'a380') {
        // der Buckel mit dem Oberdeck
        const from = o.model === 'a380' ? -100 : 20;
        g.beginPath();
        g.moveTo(from, -24);
        g.quadraticCurveTo((from + 140) / 2, o.model === 'a380' ? -66 : -64, 138, -22);
        g.closePath();
        g.fillStyle = body;
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#a0aec0';
        g.stroke();
    }
    g.beginPath(); // Rumpf
    g.moveTo(-148, -14);
    g.quadraticCurveTo(-40, -30, 100, -26);
    g.quadraticCurveTo(152, -20, 152, 2);
    g.quadraticCurveTo(146, 22, 100, 24);
    g.lineTo(-60, 24);
    g.quadraticCurveTo(-120, 14, -148, -14);
    g.fillStyle = body;
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = '#a0aec0';
    g.stroke();
    band([[-122, 6], [148, 8], [140, 16], [-100, 15]]);
    shape([[116, -20], [134, -15], [142, -7], [118, -8]], '#2d3748'); // Cockpit
    for (let x = -72; x <= 100; x += 13) oval(x, -14, 3.2, 4.5, '#4a5568');
    if (o.model === 'a380') for (let x = -80; x <= 100; x += 12) oval(x, -36, 2.6, 3.6, '#4a5568'); // Oberdeck
    if (o.model === 'jumbo') for (let x = 40; x <= 110; x += 12) oval(x, -36, 2.6, 3.6, '#4a5568');
    label(airline, 20, -2, 17, ink, 165);
    shape([[-72, -6], [-118, -18], [-134, -16], [-100, 0]], '#cbd5e0'); // Höhenleitwerk
    shape([[34, 8], [-52, 62], [-26, 64], [70, 14]], '#cbd5e0'); // Flügel
    m.engines.forEach(([x, y, rx, ry], i) => {
        oval(x, y, rx, ry, o.burning && i === 0 ? '#1a202c' : '#2d3748');
        oval(x + rx - 2, y, 5, ry - 1, '#718096');
        if (o.model === 'prop') {
            // der Propeller wirbelt als Schleier
            g.globalAlpha = 0.35 + 0.25 * Math.abs(Math.sin(time / 25));
            oval(x + rx + 2, y, 4, 26, '#e2e8f0');
            g.globalAlpha = 1;
        } else {
            oval(x + rx - 2, y, 2, (ry - 4) * Math.abs(Math.sin(time / 20)), '#e2e8f0');
        }
    });
    if (o.model === 'prop') {
        g.globalAlpha = 0.35 + 0.25 * Math.abs(Math.cos(time / 25));
        oval(156, 2, 4, 30, '#e2e8f0'); // Propeller an der Nase
        g.globalAlpha = 1;
    }
    flames();
    lights();
    g.restore();
};

window.playFlight = function ({ pilot, from, to, minutes = 3.5, calm, done, plane = 'jet', color = 'standard|', unlocked = 1, unlock, reward, rank = 'copilot' }) {

    const SPEED = 1.7;        // Strecke pro Sekunde in der Luft
    const FLIGHT_MIN = Math.max(4, Math.min(60, Number(minutes) || 3.5)); // how long the flight is (you can type it in)
    const LENGTH = Math.round(FLIGHT_MIN * 60 * SPEED * 0.95 + 20); // Strecke von Flughafen zu Flughafen
    const GROUND_SPEED = 6;   // am Boden geht es schneller voran
    const RUNWAY_END = 70;    // so weit reicht die Startbahn
    const LANDING_FROM = LENGTH - 20, LANDING_TO = LENGTH + 10; // a shorter landing runway // die Landebahn
    const GATE_OUT = -40;     // das Gate am Startflughafen
    const HOLD_AT = -8;       // die Haltelinie vor der Startbahn
    const GATE_IN = LANDING_TO + 18; // the gate is close to the runway, so taxiing is short // das Gate am Zielflughafen
    const TAXI_CAP = 0.45;    // so schnell darf man am Boden rollen
    const TAXI_IN_CAP = 0.95;  // taxiing to the gate after landing
    // small airports on the way: there you can make an emergency landing on a real runway
    // vier Zielflughäfen, einer in jeder Himmelsrichtung; der Tower sucht einen aus
    const DESTS = [
        { hdg: 360, dir: 'north', name: 'Odesa', fields: ['Kirklareli', 'Constanta'] },
        { hdg: 90, dir: 'east', name: 'Ankara', fields: ['Sakarya', 'Bolu'] },
        { hdg: 180, dir: 'south', name: 'Antalya', fields: ['Bursa', 'Isparta'] },
        { hdg: 270, dir: 'west', name: 'Thessaloniki', fields: ['Tekirdag', 'Alexandroupoli'] }
    ];
    const DEST = DESTS[Math.floor(Math.random() * DESTS.length)];
    to = DEST.name;
    const RWY = String(DEST.hdg / 10).padStart(2, '0');   // runway 09, 18, 27 or 36 at the destination: you land pointing that way
    const RWY_SAY = RWY.split('').join(' ');
    const HOME_HDG = 270;                                   // the home runway always points west: runway 27
    const RWY_HOME = '27', RWY_HOME_SAY = '2 7';
    const HDG_SAY = String(DEST.hdg).padStart(3, '0').split('').join(' ');
    // Die Karte: dein Flughafen in der Mitte, in jeder Himmelsrichtung ein Flughafen.
    // Der Tower schickt dich zu einem davon (geradeaus), die anderen liegen links, rechts und hinter dir.
    // Du kannst dich ganz herumdrehen und zu jedem fliegen und dort landen.
    const destAt = h => DESTS.find(d => d.hdg === ((h + 359) % 360) + 1);
    const FAR = Math.max(240, Math.round(LENGTH * 0.8));
    const FIELDS = [
        { ...destAt(DEST.hdg - 90), lat: -FAR, from: -14, to: 14 },
        { ...destAt(DEST.hdg + 90), lat: FAR, from: -14, to: 14 },
        { ...destAt(DEST.hdg + 180), lat: 0, from: -FAR - 14, to: -FAR + 14 }
    ];
    const HOME_FIELD = { name: from || 'Home', hdg: 0, lat: 0, from: -6, to: RUNWAY_END, home: true };
    const fieldCenter = f => f.home ? hToR(0, (f.from + f.to) / 2) : [f.lat, (f.from + f.to) / 2];
    const fieldAt = () => LAND_FIELDS.find(f => { const p = f.home ? homePos() : flight; return p.way >= f.from && p.way <= f.to && Math.abs(p.lat - f.lat) < 1.5; });
    const LAND_FIELDS = FIELDS.concat([HOME_FIELD]);
    const RUNWAYS = [[-6, RUNWAY_END, 0], [LANDING_FROM, LANDING_TO + 4, 0]].concat(FIELDS.map(f => [f.from, f.to, f.lat]));
    const TURN_RATE = 0.5;    // so schnell dreht das Flugzeug in der Luft (eine ganze Runde in etwa 12 s)
    const norm = a => Math.atan2(Math.sin(a), Math.cos(a));
    // The home airport is turned by DELTA against the route: while you taxi and roll you are in the "home" frame,
    // at liftoff everything is turned into the "route" frame (the destination is straight ahead) and you turn in the air.
    const DELTA = norm((DEST.hdg - HOME_HDG) * Math.PI / 180);
    let pivot = 30; // the point the home frame turns around: at liftoff it becomes the liftoff point, so you are exactly on the route
    const hToR = (lat, way, ang = DELTA) => { const a = way - pivot, c = Math.cos(ang), sn = Math.sin(ang); return [lat * c - a * sn, pivot + lat * sn + a * c]; };
    const rToH = (lat, way) => hToR(lat, way, -DELTA);
    // where the plane is in the route frame (what the radar, compass and airports use), and in the home frame
    const viewPos = () => { if (!flight || flight.frame !== 'home' || !DELTA) return { lat: flight ? flight.lat : 0, way: flight ? flight.way : 0, gyaw: flight ? flight.gyaw || 0 : 0 }; const [l, w] = hToR(flight.lat, flight.way); return { lat: l, way: w, gyaw: (flight.gyaw || 0) + DELTA }; };
    const homePos = () => { if (!flight || flight.frame === 'home' || !DELTA) return { lat: flight.lat, way: flight.way, gyaw: flight.gyaw || 0 }; const [l, w] = rToH(flight.lat, flight.way); return { lat: l, way: w, gyaw: (flight.gyaw || 0) - DELTA }; };
    const pad3 = n => String(Math.round(n)).padStart(3, '0');
    const compass = deg => ((Math.round(deg) % 360) + 360) % 360 || 360;
    // Richtung (Kompass) von dir zu einem Punkt: die Strecke zeigt nach DEST.hdg, rechts davon ist +90
    const bearingTo = (way, lat) => { const p = viewPos(); return compass(DEST.hdg + Math.atan2(lat - p.lat, way - p.way) * 180 / Math.PI); };
    const myHeading = () => compass(DEST.hdg - viewPos().gyaw * 180 / Math.PI);
    // the nearest airport, wherever it is
    const nextAirport = () => {
        const all = [{ name: to, way: (LANDING_FROM + LANDING_TO) / 2, lat: 0 }].concat(LAND_FIELDS.map(f => { const c = fieldCenter(f); return { name: f.name, way: c[1], lat: c[0] }; }));
        const vp = viewPos();
        const near = all.map(a => ({ ...a, dist: Math.hypot(a.way - vp.way, a.lat - vp.lat) })).sort((a, b) => a.dist - b.dist)[0];
        return { name: near.name + ' Airport', dist: near.dist, hdg: bearingTo(near.way, near.lat) };
    };
    const radarAirports = () => [{ name: to, way: (LANDING_FROM + LANDING_TO) / 2, lat: 0, main: true }].concat(LAND_FIELDS.map(f => { const c = fieldCenter(f); return { name: f.name, way: c[1], lat: c[0] }; }))
        .map(a => ({ ...a, hdg: pad3(bearingTo(a.way, a.lat)) }));
    // Landehilfe (ILS) für den Zielflughafen: Abweichung von der Mittellinie und Entfernung
    const ilsInfo = () => ({ lat: flight.lat, dist: (LANDING_FROM - flight.way), hdg: Math.round(flight.gyaw * 57.3), name: to, rwy: String(DEST.hdg / 10).padStart(2, '0') });
    const airportText = () => { const a = nextAirport(); return `Nearest airport: ${a.name}, heading ${pad3(a.hdg)}, ${Math.round(a.dist * 3)} km.`; };
    const TAXIWAYS = [[-150, -6], [LANDING_TO + 4, GATE_IN + 140]];
    const GATE_LAT = 4.5;     // so weit neben dem Rollweg stehen die Flugzeuge am Gate
    const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const outLat = d => 0;                                                   // the taxi line runs down the middle; the tug pushes you onto it
    const inLat = d => GATE_LAT * smooth((d - (GATE_IN - 16)) / 12);        // von der Mitte rechts zum Gate
    const pathLat = d => d < 100 ? outLat(d) : inLat(d);
    const GATES = [];
    // all terminals in one row, next to each other: at the start airport on the left, at the arrival airport on the right
    [-136, -112, -88, -64, -40, -16].forEach(way => GATES.push({ way, side: -1 }));
    [0, 24, 48, 72, 96, 120].forEach(d => GATES.push({ way: GATE_IN + d, side: 1 }));
    const STAND_IN = GATE_IN + 24; // dort parkt das Flugzeug, das vor dir ankommt
    // Funk in der Luft: bei diesen Stellen musst du die Frequenz wechseln
    const RADIO = []; // typing frequencies is off; the other pilot answers the radio instead
    const HANDOFFS = [{ way: 70, who: 'Departure', freq: '125.3' }, { way: Math.round(LENGTH * 0.53), who: 'Center', freq: '132.4' }, { way: LANDING_FROM - 80, who: 'Approach', freq: '119.7' }];
    let pendingSay = [];
    const spokenFreq = f => f.split('').map(c => c === '.' ? 'decimal' : c).join(' ');
    const KICK_ALT = 10;      // ab 100000 m (Höhe 10) fliegt man aus dem Luftraum
    const FT = 32808;         // Höhe 1 = 10000 m = 32808 Fuß
    const feet = alt => Math.round(alt * FT / 10) * 10;
    const CLIMB = 0.05, DESC = 0.06; // steigen und sinken (Höhe pro Sekunde): W steigt, S sinkt, loslassen hält die Höhe
    const SINK_K = DESC / 0.6;      // für die Landung: so hart war das alte "ganz schnell sinken"
    const STALL_WARN = 0.55, STALL = 0.42, STALL_OUT = 0.62; // zu langsam: erst Warnung, dann Strömungsabriss (Stall), erholt sich ab STALL_OUT
    const OVERSPEED = 1.12, OVERSPEED_MAX_S = 8;             // zu schnell: Warnung, nach einigen Sekunden bricht das Flugzeug auseinander
    const MISSED_FT = 15000, APPROACH_FT = 6000; // runway blocked: climb to 15000 ft, 180° away, 180° back, descend to 6000 ft, land
    const GA_FT = 10000;      // after a go-around the autopilot climbs to this height
    const FIRE_LIMIT = 40;    // so viele Sekunden hält das brennende Triebwerk (genug, um umzukehren: eine ganze Runde dauert etwa 13 s)

    const model = window.flightModels[plane] || window.flightModels.jet;
    const paint = window.flightColors[color] || (String(color).split('|').length === 3 ? color : window.flightColors.standard);

    // Die Stufen: wer gut landet, schaltet die nächste frei
    const LEVELS = [
        { name: 'Day flight', icon: '☀️', look: 'day', gap: 26, traffic: 0.3, fire: 0.08, use: 0.012, tanks: 3, gain: 0.35, hidden: false, text: 'Sunshine and good view.' },
        { name: 'Evening flight', icon: '🌇', look: 'dusk', gap: 20, traffic: 0.4, fire: 0.15, use: 0.015, tanks: 3, gain: 0.3, hidden: false, text: 'Sunset, more traffic.' },
        { name: 'Night flight', icon: '🌙', look: 'night', gap: 17, traffic: 0.5, fire: 0.22, use: 0.017, tanks: 3, gain: 0.3, hidden: true, text: 'Dark! More traffic.' },
        { name: 'Storm night', icon: '⛈️', look: 'night', gap: 12, traffic: 0.6, fire: 0.35, use: 0.021, tanks: 4, gain: 0.28, hidden: true, text: 'Night with lots of traffic. Pros only!' }
    ];
    // Himmel, Berge, Häuser und Boden je nach Tageszeit
    const LOOKS = {
        day: { sky: ['#2f8fd8', '#bfe9ff', '#1e63b0'], sun: '#ffe066', sunY: 0.24, cloud: '#ffffff', cloudAlpha: 0.55, hill: '#7fa7c9', houses: ['#8896ab', '#9aa7bb'], ground: '#48a860', lit: false },
        dusk: { sky: ['#3b3a8a', '#ffc98a', '#2d2a6e'], sun: '#ff8a3d', sunY: 0.5, cloud: '#ffb89a', cloudAlpha: 0.5, hill: '#6b5b95', houses: ['#5a4a78', '#6a5a88'], ground: '#357552', lit: true },
        night: { sky: ['#050b20', '#1c2c58', '#02050f'], sun: '#eef2ff', sunY: 0.22, cloud: '#3a4a7a', cloudAlpha: 0.35, hill: '#1b2a4a', houses: ['#161d33', '#1c2540'], ground: '#1b4630', lit: true }
    };

    const airline = pilot ? `${pilot} Airlines` : 'My Airlines';
    const letter = (pilot || 'M').charAt(0).toUpperCase();

    const box = document.createElement('div');
    box.className = 'flight';
    const canvas = document.createElement('canvas');
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Skip ⏩';
    // nach einem Absturz: nochmal versuchen oder einfach weiter
    const crashBar = document.createElement('div');
    crashBar.className = 'crash-buttons';
    crashBar.hidden = true;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '🔄 Fly again';
    const onward = document.createElement('button');
    onward.type = 'button';
    onward.textContent = 'Continue ⏩';
    const retryLanding = document.createElement('button');
    retryLanding.type = 'button';
    retryLanding.textContent = '🛬 Retry landing';
    retryLanding.hidden = true;
    crashBar.append(retryLanding, retry, onward);
    // Ansicht wechseln: von außen oder aus dem Cockpit
    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'view-btn';
    // vor dem Start: Stufe wählen
    const plan = document.createElement('div');
    plan.className = 'flight-plan';
    // Lenken mit dem Finger: links und rechts
    const steerBar = document.createElement('div');
    steerBar.className = 'steer';
    ['left', 'right'].forEach(side => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = side === 'left' ? '◀' : '▶';
        button.setAttribute('aria-label', side === 'left' ? 'to the left' : 'to the right');
        const on = event => { event.preventDefault(); held.add(side); };
        const off = () => held.delete(side);
        button.addEventListener('pointerdown', on);
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => button.addEventListener(type, off));
        steerBar.appendChild(button);
    });
    // Funk mit der Flugsicherung (mit Sprache) und der Autopilot
    const atcBox = document.createElement('div');
    atcBox.className = 'atc';
    const atcWho = document.createElement('b');
    atcWho.textContent = '🗼 Tower: ';
    const atcText = document.createElement('span');
    const atcMute = document.createElement('button');
    atcMute.type = 'button';
    atcMute.className = 'atc-mute';
    atcMute.title = 'Radio voice on or off';
    atcMute.textContent = window.flightMuted ? '🔇' : '🔊';
    atcMute.addEventListener('click', () => {
        window.flightMuted = !window.flightMuted;
        atcMute.textContent = window.flightMuted ? '🔇' : '🔊';
        try { if (window.flightMuted) window.speechSynthesis.cancel(); } catch (e) { /* ohne Sprache */ }
    });
    atcBox.append(atcWho, atcText, atcMute);
    atcBox.hidden = true;
    // Funkgerät: die Frequenz (und manchmal den Transpondercode) eintippen
    const radio = document.createElement('div');
    radio.className = 'radio';
    radio.hidden = true;
    const radioLabel = document.createElement('b');
    const radioFreq = document.createElement('input');
    radioFreq.type = 'text';
    radioFreq.inputMode = 'decimal';
    radioFreq.placeholder = 'MHz';
    radioFreq.setAttribute('aria-label', 'Radio frequency');
    const radioSquawk = document.createElement('input');
    radioSquawk.type = 'text';
    radioSquawk.inputMode = 'numeric';
    radioSquawk.maxLength = 4;
    radioSquawk.placeholder = 'Squawk';
    radioSquawk.setAttribute('aria-label', 'Radio squawk');
    const radioSet = document.createElement('button');
    radioSet.type = 'button';
    radioSet.textContent = 'Set';
    const radioAgain = document.createElement('button');
    radioAgain.type = 'button';
    radioAgain.textContent = '🔁';
    radioAgain.title = 'Repeat radio call';
    const radioNote = document.createElement('small');
    radio.append(radioLabel, radioFreq, radioSquawk, radioSet, radioAgain, radioNote);
    const apBtn = document.createElement('button');
    apBtn.type = 'button';
    apBtn.className = 'ap-chip';
    apBtn.hidden = true;
    // aufstehen, in die Kabine gehen und eine Durchsage machen
    const cabinBtn = document.createElement('button');
    cabinBtn.type = 'button';
    cabinBtn.className = 'cabin-btn';
    cabinBtn.hidden = true;
    const annBtn = document.createElement('button');
    annBtn.type = 'button';
    annBtn.className = 'ann-btn';
    annBtn.textContent = '📢 Announce (M)';
    annBtn.hidden = true;
    const annPanel = document.createElement('div');
    annPanel.className = 'ann-panel';
    annPanel.hidden = true;
    const annTitle = document.createElement('b');
    annTitle.textContent = '📢 Announcement to the passengers';
    const annPresets = document.createElement('div');
    annPresets.className = 'ann-presets';
    const annInput = document.createElement('input');
    annInput.type = 'text';
    annInput.maxLength = 140;
    annInput.placeholder = 'Type your announcement …';
    annInput.setAttribute('aria-label', 'Your announcement');
    const annSay = document.createElement('button');
    annSay.type = 'button';
    annSay.textContent = '📢 Say it';
    const annClose = document.createElement('button');
    annClose.type = 'button';
    annClose.className = 'ann-close';
    annClose.textContent = '✖';
    annClose.setAttribute('aria-label', 'Close');
    annPanel.append(annClose, annTitle, annPresets, annInput, annSay);
    box.append(canvas, skip, viewBtn, cabinBtn, annBtn, steerBar, atcBox, apBtn, radio, crashBar, plan, annPanel);
    document.body.appendChild(box);
    const g = canvas.getContext('2d');

    // --- Steuerung: Taste, Maus oder Finger ---
    const held = new Set();
    // WASD (und Leertaste) fliegen das Flugzeug, die Pfeiltasten machen schneller und langsamer
    const UP = ['KeyW', 'Space'], DOWN = ['KeyS'];
    const LEFT = ['KeyA'], RIGHT = ['KeyD'];
    const FASTER = ['ArrowUp'], SLOWER = ['ArrowDown'];
    const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

    const LOOK_KEYS = ['KeyQ', 'KeyE', 'KeyZ', 'KeyX'];
    const lookKeys = new Set();
    const freeLook = { yaw: 0, pitch: 0 }; // look around in the cockpit and outside (Q/E/Z/X or right mouse drag)
    let lookDrag = null;
    function keyDown(event) {
        if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return; // beim Tippen nicht steuern
        if (event.code === 'Escape') finish();
        if (event.code === 'KeyC' && view !== 'cabin') toggleView();
        if (event.code === 'KeyU') toggleCabin();
        if (event.code === 'KeyM' && view === 'cabin') { event.preventDefault(); openAnnounce(); return; }
        if (event.code === 'KeyP') toggleAp();
        if (event.code === 'KeyG') toggleGear();
        if (event.code === 'KeyH') glance = true;
        if (LOOK_KEYS.includes(event.code)) lookKeys.add(event.code);
        if (!UP.includes(event.code) && !DOWN.includes(event.code) && !LEFT.includes(event.code) && !RIGHT.includes(event.code) && !ARROWS.includes(event.code)) return;
        event.preventDefault(); // die Seite dahinter soll nicht scrollen
        held.add(event.code);
    }
    let apLockedHint = false; // the "autopilot is flying" hint shows once per press
    let glance = false; // hold H to look at the other pilot
    function toggleGear() {
        if (!started || !flight || flight.crashed || flight.landed || flight.kicked || view === 'cabin') return;
        if (!flight.airborne || flight.alt < 0.02) { hint('🛞 The gear stays down on the ground.', 1.5); return; }
        flight.gear = !flight.gear;
        hint(flight.gear ? '🛞 Gear DOWN' : '🛞 Gear UP', 1.5);
    }
    const keyUp = event => { lookKeys.delete(event.code); if (event.code === 'KeyH') glance = false; held.delete(event.code); };
    const release = () => held.delete('finger');
    const releaseAll = () => held.clear();
    const listeners = [['keydown', keyDown], ['keyup', keyUp], ['pointerup', release], ['pointercancel', release], ['blur', releaseAll]];
    listeners.forEach(([type, handler]) => window.addEventListener(type, handler));
    canvas.addEventListener('pointerdown', event => {
        event.preventDefault();
        if (event.button === 2 || view === 'cabin' || (flight && flight.ap)) { lookDrag = { x: event.clientX, y: event.clientY, yaw: freeLook.yaw, pitch: freeLook.pitch }; return; }
        held.add('finger');
    });
    const lookMove = event => {
        if (!lookDrag) return;
        freeLook.yaw = view === 'cabin' ? lookDrag.yaw + (event.clientX - lookDrag.x) * 0.006 : Math.max(-3.1, Math.min(3.1, lookDrag.yaw + (event.clientX - lookDrag.x) * 0.006));
        freeLook.pitch = Math.max(-0.6, Math.min(0.7, lookDrag.pitch - (event.clientY - lookDrag.y) * 0.005));
    };
    const lookEnd = () => { lookDrag = null; };
    // im Cockpit schaut man mit der Maus umher: wohin die Maus zeigt, dahin schaut man
    const mouseAim = { on: false, yaw: 0, pitch: 0 };
    const zone = v => Math.sign(v) * Math.max(0, Math.min(1, (Math.abs(v) - 0.15) / 0.8));
    canvas.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const r = canvas.getBoundingClientRect();
        const nx = ((event.clientX - r.left) / r.width) * 2 - 1, ny = ((event.clientY - r.top) / r.height) * 2 - 1;
        mouseAim.on = true;
        mouseAim.yaw = zone(nx) * 2.6;
        mouseAim.pitch = -zone(ny) * (ny < 0 ? 0.7 : 0.6);
    });
    canvas.addEventListener('pointerleave', () => { mouseAim.on = false; });
    window.addEventListener('pointermove', lookMove);
    window.addEventListener('pointerup', lookEnd);
    canvas.addEventListener('contextmenu', event => event.preventDefault());

    let finished = false;
    // --- Alarm im Cockpit: Töne (WebAudio) und Sprache, wenn das Flugzeug zu langsam (Stall) oder zu schnell (Overspeed) ist ---
    let audio = null, alarmKind = '', alarmBeepIn = 0, alarmSpeakIn = 0;
    function beep(freq, ms, volume) {
        try {
            if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
            if (audio.state === 'suspended') audio.resume();
            const o = audio.createOscillator(), gn = audio.createGain();
            o.type = 'square';
            o.frequency.value = freq;
            gn.gain.setValueAtTime(volume, audio.currentTime);
            gn.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + ms / 1000);
            o.connect(gn); gn.connect(audio.destination);
            o.start(); o.stop(audio.currentTime + ms / 1000 + 0.02);
        } catch (e) { /* ohne Ton gibt es nur die Anzeige */ }
    }
    function updateAlarm(kind, dt) {
        if (kind !== alarmKind) { alarmKind = kind; alarmBeepIn = 0; alarmSpeakIn = 0; }
        if (!kind || window.flightMuted) return;
        alarmBeepIn -= dt; alarmSpeakIn -= dt;
        if (alarmBeepIn <= 0) {
            if (kind === 'stall') { beep(1500, 70, 0.16); setTimeout(() => beep(1100, 70, 0.16), 90); alarmBeepIn = 0.34; } // schnelles Zirpen
            else { beep(760, 110, 0.18); alarmBeepIn = 0.17; }                                                               // Klappern
        }
        if (alarmSpeakIn <= 0) {
            alarmSpeakIn = 3.5;
            try {
                if (window.speechSynthesis && !window.speechSynthesis.speaking) {
                    const v = new SpeechSynthesisUtterance(kind === 'stall' ? 'Stall! Stall! Speed up!' : 'Overspeed! Overspeed! Slow down!');
                    v.lang = 'en-US'; v.rate = 1.15; v.pitch = 0.8;
                    window.speechSynthesis.speak(v);
                }
            } catch (e) { /* ohne Sprache */ }
        }
    }
    function finish() {
        updateAlarm('', 0);
        try { if (audio) audio.close(); } catch (e) { /* schon zu */ }
        if (finished) return;
        finished = true;
        try { window.speechSynthesis.cancel(); } catch (e) { /* ohne Sprache */ }
        listeners.forEach(([type, handler]) => window.removeEventListener(type, handler));
        window.removeEventListener('pointermove', lookMove);
        window.removeEventListener('pointerup', lookEnd);
        use3d = false;
        if (s3) { s3.dispose(); s3 = null; }
        done();
    }
    skip.addEventListener('click', finish);
    let view = window.flightView === 'outside' ? 'outside' : 'cockpit'; // so sieht man den Flug
    function toggleView() {
        view = view === 'cockpit' ? 'outside' : 'cockpit';
        window.flightView = view;
        updateView();
    }
    function updateView() {
        viewBtn.textContent = view === 'cockpit' ? '🌤️ Outside (C)' : '🧑‍✈️ Cockpit (C)';
        viewBtn.hidden = view === 'cabin';
    }
    // --- die Kabine: aufstehen (U), durch den Gang laufen (W/S, A/D drehen) und eine Durchsage machen (M) ---
    const cabinWalk = { z: 0.7 };
    let announceAt = -1e9, lastAnnounceMood = -1e9;
    const cabinRows = () => Math.max(8, Math.min(30, Math.ceil(((flight && flight.pax) || 120) / 6)));
    const cabinLen = () => 1.6 + cabinRows() * 0.86 + 1.2;
    // aufstehen geht in der Luft (der andere Pilot fliegt dann mit dem Autopiloten) und am Boden, wenn das Flugzeug steht
    const canLeaveSeat = () => !!flight && started && use3d && !flight.crashed && !flight.kicked && !flight.fire && !flight.dry && !flight.orbit && !flight.missed
        && ((flight.airborne && !flight.landed && !(flight.way >= LANDING_FROM - 30 && flight.way < LANDING_TO + 30 && Math.abs(flight.lat) < 8))
            || ((!flight.airborne || flight.landed) && flight.speed < 0.05 && flight.leg !== 'push'));
    function toggleCabin() {
        if (!flight || !started) return;
        if (view === 'cabin') {
            view = 'cockpit';
            freeLook.yaw = 0; freeLook.pitch = 0;
            hint('🧑‍✈️ Back in your seat.', 1.5);
        } else {
            if (!use3d) { hint('🚶 The cabin needs the 3D view, and 3D is not working on this device.', 3); return; }
            if (!canLeaveSeat()) {
                hint(flight.fire || flight.dry ? '🚨 Not now – this is an emergency!' : flight.airborne ? '🛬 Not now – you are landing!' : '🚶 Stop the plane first, then you can get up.', 2.5);
                return;
            }
            if (flight.airborne && !flight.ap) {
                flight.ap = true; // der andere Pilot übernimmt mit dem Autopiloten
                atc('I have control. Autopilot on, enjoy the cabin!', rank === 'captain' ? '🧑‍✈️ Co-pilot' : '👨‍✈️ Captain');
            }
            view = 'cabin';
            cabinWalk.z = 0.7;
            freeLook.yaw = 0; freeLook.pitch = 0;
            hint('🚶 Welcome to the cabin!', 2);
        }
        closeAnnounce();
        updateView();
        updateCabinUi();
    }
    function updateCabinUi() {
        cabinBtn.hidden = !(started && flight && !flight.crashed);
        cabinBtn.textContent = view === 'cabin' ? '🧑‍✈️ Back to my seat (U)' : '🚶 Go to the cabin (U)';
        annBtn.hidden = view !== 'cabin';
    }
    function announce(text) {
        text = String(text || '').trim().slice(0, 140);
        if (!text) return;
        atc(text, rank === 'captain' ? '📢 Captain' : '📢 Co-pilot');
        announceAt = performance.now();
        if (announceAt - lastAnnounceMood > 15000) { // die Fluggäste freuen sich über Durchsagen (nicht zu oft)
            lastAnnounceMood = announceAt;
            flight.mood = Math.min(100, flight.mood + 6);
        }
        closeAnnounce();
    }
    function openAnnounce() {
        if (view !== 'cabin') return;
        annPresets.textContent = '';
        [
            `Ladies and gentlemen, welcome aboard ${airline}! We are flying to ${to}.`,
            'Please fasten your seatbelts, we expect some turbulence.',
            `We are flying at ${feet(flight.alt)} feet. Enjoy the view!`,
            `We will land in ${to} soon. Please return to your seats.`,
            'Snacks and drinks are coming now. Enjoy!'
        ].forEach(text => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = text;
            b.addEventListener('click', () => announce(text));
            annPresets.appendChild(b);
        });
        annPanel.hidden = false;
        annInput.value = '';
        annInput.focus();
    }
    function closeAnnounce() { annPanel.hidden = true; if (document.activeElement === annInput) annInput.blur(); }
    cabinBtn.addEventListener('click', event => { event.currentTarget.blur(); toggleCabin(); });
    annBtn.addEventListener('click', event => { event.currentTarget.blur(); openAnnounce(); });
    annSay.addEventListener('click', () => announce(annInput.value));
    annClose.addEventListener('click', closeAnnounce);
    annInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') announce(annInput.value);
        if (event.key === 'Escape') { event.stopPropagation(); closeAnnounce(); }
    });
    viewBtn.addEventListener('click', toggleView);
    updateView();
    onward.addEventListener('click', finish);
    retry.addEventListener('click', () => reset()); // start again at the gate, where you first started
    // after a crash on landing: fly the approach again, a little before the runway
    retryLanding.addEventListener('click', () => {
        if (!flight.crashLanding) return;
        Object.assign(flight, {
            crashed: false, crashTime: 0, crashText: '', crashLanding: false,
            way: LANDING_FROM - 40, alt: 0.35, climb: 0, speed: 1, throttle: 1, turn: 0, lat: 0, latVel: 0, roll: 0,
            airborne: true, landed: false, rolledOut: false, rest: 0, ap: false, goAround: false, orbit: null, gyaw: 0,
            fire: false, dry: false, fuel: Math.max(flight.fuel, 0.4), emergency: '',
            traffic: false, trafficPlan: false, trafficCalled: true, shake: 0, warn: false,
            mood: Math.max(flight.mood, 50)
        });
        crashBar.hidden = true;
        hint('🛬 Try the landing again: slow and gentle!', 3);
        atc(`${airline}, runway ${RWY_SAY}, cleared to land.`);
    });

    // Zufall, der bei jedem Bild gleich bleibt
    const random = n => {
        const x = Math.sin(n * 127.1) * 43758.5453;
        return x - Math.floor(x);
    };

    // --- Spielstand ---
    let level = Math.max(1, Math.min(LEVELS.length, unlocked)); // Start mit der höchsten freien Stufe
    let started = false;
    // Die Freigabe der Flugsicherung: Kurs, Höhe und Tempo, die man im Autopiloten einstellt
    const pick = list => list[Math.floor(Math.random() * list.length)];
    // the tower only gives an altitude you can really reach and come down from before landing
    function cruiseAlt() {
        const time = (LANDING_FROM - 110) / SPEED;                               // seconds in the air before the approach
        const maxFt = (time - 25) / (1 / (CLIMB * FT) + 1 / (DESC * FT));        // up and down again in that time
        const ok = [32000, 34000, 36000, 38000].filter(ft => ft <= maxFt);
        return ok.length ? pick(ok) : 32000; // always above 30000 ft (flights are at least 4 minutes long)
    }
    const clearance = { heading: DEST.hdg, alt: cruiseAlt(), speed: pick([750, 800, 850]) };
    const apEntry = { heading: '', alt: '', speed: '' };
    let apAuto = false;   // Switch the autopilot on right after takeoff
    let apSet = null;     // die eingestellten Werte

    // Funkspruch: als Text oben und, wenn der Ton an ist, mit Sprache
    function atc(text, who) {
        atcBox.hidden = false;
        atcWho.textContent = who ? who + ': ' : '🗼 Tower: ';
        atcText.textContent = text;
        box.dataset.atc = text;
        try {
            if (!window.flightMuted && window.speechSynthesis) {
                window.speechSynthesis.cancel();
                const voice = new SpeechSynthesisUtterance(text);
                voice.lang = 'en-US';
                const english = (window.speechSynthesis.getVoices() || []).filter(v => /^en/i.test(v.lang));
                if (english.length) voice.voice = english.find(v => /en-(US|GB)/i.test(v.lang)) || english[0];
                voice.rate = 1.05;
                voice.pitch = who && /Captain|Co-pilot/.test(who) ? 0.7 : 1; // the other pilot has a deeper voice
                window.speechSynthesis.speak(voice);
            }
        } catch (e) { /* ohne Sprache gibt es nur den Text */ }
    }
    // jeden Funkspruch nur einmal pro Flug
    function say(key, text) {
        if (flight.said[key]) return;
        flight.said[key] = true;
        atc(text);
    }
    const dg = n => String(n).split('').join(' '); // 270 -> "2 7 0", so spricht es auch die Sprachausgabe
    const clearanceText = () => `${airline}, cleared to ${to}, ${DEST.dir} of here. Heading ${HDG_SAY}, climb and maintain flight level ${dg(clearance.alt / 100)}, speed ${dg(clearance.speed)} kilometers per hour. Please set the autopilot.`;

    // Funkwechsel in der Luft
    function startRadio(task) {
        if (flight.radio) finishRadio(true);
        const freq = pick(task.freqs);
        const squawk = task.squawk ? String(1 + Math.floor(Math.random() * 7)) + [0, 0, 0].map(() => Math.floor(Math.random() * 8)).join('') : '';
        flight.radio = { task, freq, squawk, since: 0, nags: 0 };
        radioLabel.textContent = `📻 ${task.name}`;
        radioFreq.value = '';
        radioSquawk.value = '';
        radioSquawk.hidden = !squawk;
        radioNote.textContent = squawk ? 'Enter frequency and squawk' : 'Enter frequency';
        radio.hidden = false;
        atc(`${airline}, contact ${task.name} on ${spokenFreq(freq)}.${squawk ? ' Squawk ' + dg(squawk) + '.' : ''}`);
    }
    function finishRadio(silent) {
        if (!flight.radio) return;
        const task = flight.radio.task;
        flight.radio = null;
        flight.radioDone++;
        radio.hidden = true;
        if (!silent) atc(`${airline}, ${task.name}. ${task.say}`);
    }
    function trySetRadio() {
        if (!flight || !flight.radio) return;
        const wanted = flight.radio;
        const freqOk = Number(radioFreq.value.replace(',', '.')) === Number(wanted.freq);
        const squawkOk = !wanted.squawk || radioSquawk.value.trim() === wanted.squawk;
        if (freqOk && squawkOk) {
            finishRadio(false);
        } else {
            radioNote.textContent = freqOk ? '❌ Wrong squawk' : '❌ Wrong frequency – listen again!';
        }
    }
    radioSet.addEventListener('click', trySetRadio);
    [radioFreq, radioSquawk].forEach(input => input.addEventListener('keydown', event => { if (event.key === 'Enter') trySetRadio(); }));
    radioAgain.addEventListener('click', () => {
        if (!flight || !flight.radio) return;
        const wanted = flight.radio;
        atc(`${airline}, contact ${wanted.task.name} on ${spokenFreq(wanted.freq)}.${wanted.squawk ? ' Squawk ' + dg(wanted.squawk) + '.' : ''}`);
    });
    function updateRadio(dt) {
        if (!flight.radio) return;
        if (flight.landed || flight.crashed || flight.kicked) { radio.hidden = true; return; }
        const wanted = flight.radio;
        wanted.since += dt;
        if (wanted.nags === 0 && wanted.since > 22) {
            wanted.nags = 1;
            flight.mood -= 4;
            atc(`${airline}, say again, contact ${wanted.task.name} on ${spokenFreq(wanted.freq)}.${wanted.squawk ? ' Squawk ' + dg(wanted.squawk) + '.' : ''}`);
        } else if (wanted.nags === 1 && wanted.since > 44) {
            flight.mood -= 5;
            atc(`${airline}, I changed your frequency for you. Please listen carefully.`);
            finishRadio(true);
        }
    }

    // Die anderen Flugzeuge am Flughafen: geparkt, rollend, wartend, startend
    function makeAmbient(quick) {
        const names = ['Blue Air 3', 'Euro Wings 7', 'Sun Jet 21', 'Nord Air 5', 'Sky Jet 12', 'Alpen Air 8'];
        const kinds = ['pegasus', 'pegasus', 'standard', 'pegasus', 'gold', 'pegasus', 'pegasus', 'black']; // wie am Flughafen Sabiha Gökçen: viele rot-weiße Flugzeuge
        let n = 0;
        const make = o => ({ name: names[n % names.length], color: window.flightColors[kinds[n++ % kinds.length]], alt: 0, speed: 0, delay: 0, home: o.way < LANDING_FROM - 40, ...o });
        const list = [];
        [[-136, -1], [-112, -1], [-88, -1], [-64, -1], [GATE_IN + 48, 1], [GATE_IN + 72, 1], [GATE_IN + 96, 1], [GATE_IN + 120, 1]]
            .forEach(([way, side]) => list.push(make({ way, lat: side * GATE_LAT, mode: 'park' })));
        if (!quick) {
            list.push(make({ way: -16, lat: outLat(-16), mode: 'taxi', path: 'out', delay: 4 }));
            list.push(make({ way: -26, lat: outLat(-26), mode: 'taxi', path: 'out', delay: 6 }));
            list.push(make({ way: -64, lat: outLat(-64), mode: 'taxi', path: 'out', delay: 14 }));
        }
        // die zweite, parallele Bahn: dort starten auch Flugzeuge
        list.push(make({ way: -30, lat: 22, mode: 'wait2', delay: 12 }), make({ way: -50, lat: 22, mode: 'wait2', delay: 36 }), make({ way: LANDING_FROM - 10, lat: -22, mode: 'wait2', delay: 15, liftAt: LANDING_FROM + 30 }));
        return list;
    }
    function runwayFree(self) {
        if (ambient.some(o => o !== self && o.mode === 'roll' && o.way < 60 && Math.abs(o.lat) < 3)) return false;
        if (!flight.airborne && flight.leg === 'takeoff') return false;
        if (flight.airborne && homePos().way < 50) return false;
        // the plane behind you waits until you fly on the autopilot above 30000 ft
        if (self && (flight.airborne || flight.leg === 'takeoff') && !flight.landed && !(flight.airborne && flight.ap && feet(flight.alt) >= Math.min(30000, clearance.alt - 1000))) return false;
        return true;
    }
    function updateAmbient(dt) {
        ambient.forEach(a => {
            if (a.mode === 'park' || a.mode === 'gone') return;
            if (a.delay > 0) { a.delay -= dt; return; }
            if (a.mode === 'taxi') {
                const want = a.path === 'out' ? 3 : 2.2;
                const others = ambient.filter(o => o !== a && o.mode !== 'gone' && o.mode !== 'roll');
                if (!flight.airborne || flight.landed) others.push({ way: flight.way, lat: flight.lat });
                const blocked = others.some(o => o.way > a.way && o.way - a.way < 7 && Math.abs(o.lat - a.lat) < 2.6);
                a.speed += ((blocked ? 0 : want) - a.speed) * Math.min(1, dt * 3);
                a.way += a.speed * dt;
                a.lat = a.path === 'out' ? outLat(a.way) : inLat(a.way);
                if (a.path === 'out' && a.way >= HOLD_AT) { a.way = HOLD_AT; a.speed = 0; a.mode = 'wait'; }
                if (a.path === 'in' && a.way >= STAND_IN) { a.way = STAND_IN; a.lat = GATE_LAT; a.speed = 0; a.mode = 'park'; }
            } else if (a.mode === 'wait2') {
                a.mode = 'roll';
            } else if (a.mode === 'wait') {
                if (runwayFree(a)) {
                    a.mode = 'roll';
                    if (!flight.airborne) say('roll' + a.name, `${a.name}, runway ${RWY_HOME_SAY}, cleared for takeoff.`);
                }
            } else if (a.mode === 'roll') {
                a.speed = Math.min(18, a.speed + dt * 6);
                a.way += a.speed * dt;
                const lift = a.liftAt === undefined ? 16 : a.liftAt;
                a.alt = a.speed > 11 ? Math.max(0, Math.min(0.5, (a.way - lift) * 0.012)) : 0;
                if (a.way > lift + 100) a.mode = 'gone';
            }
        });
    }
    // Another plane coming at you: first a warning, and if it hits you the plane crashes
    let trafficWarnAt = 0;
    function checkTraffic() {
        if (flight.crashed || flight.kicked || flight.landed && flight.rolledOut) return;
        for (const a of ambient) {
            if (a.mode !== 'roll' && !(a.mode === 'taxi' && a.speed > 1.2)) continue;
            if (a.delay > 0) continue;
            if (a.home === false) continue;
            const hp = homePos();
            const dw = a.way - hp.way, dx = Math.abs(a.lat - hp.lat), dalt = Math.abs((a.alt || 0) - flight.alt);
            if (dalt > 0.2) continue;
            if (dx < 2.2 && Math.abs(dw) < 4 && dalt < 0.12) {
                crash('💥 Collision with another plane!');
                return;
            }
            const myV = flight.speed * (flight.airborne ? SPEED : GROUND_SPEED);
            const closing = dw < 0 ? (a.speed || 0) - myV : myV - (a.speed || 0); // how fast the gap is getting smaller
            if (dx < 4.5 && Math.abs(dw) < 24 && (a.mode === 'roll' || closing > 1) && performance.now() - trafficWarnAt > 5000) {
                trafficWarnAt = performance.now();
                flight.shake = 0.3;
                hint(dw < 0 ? '⚠️ TRAFFIC BEHIND YOU! Get out of the way!' : '⚠️ TRAFFIC AHEAD! Watch out!', 3);
                atc(`${airline}, traffic ${dw < 0 ? 'behind you' : 'ahead'}! Watch out!`);
            }
        }
    }
    // Hinter einem anderen Flugzeug bleibt man stehen
    function followAhead() {
        ambient.forEach(a => {
            if (a.mode === 'gone' || a.mode === 'roll') return;
            if (a.way > flight.way - 0.01 && Math.abs(a.lat - flight.lat) < 2.6 && a.way - flight.way < 6) {
                flight.way = Math.min(flight.way, a.way - 6);
                flight.speed = 0;
            }
        });
    }
    // am Boden lenken: A und D oder die Knöpfe
    function groundSteer(dt, pull) {
        const s = (RIGHT.some(key => held.has(key)) || held.has('right') ? 1 : 0) - (LEFT.some(key => held.has(key)) || held.has('left') ? 1 : 0);
        const move = Math.max(Math.min(1, flight.speed / 0.15), pull ? 0.7 : 0);
        const grip = Math.max(1, flight.speed / TAXI_CAP); // faster taxiing also steers faster
        flight.latVel += (s * 3.4 * move * grip - flight.latVel) * Math.min(1, dt * 9); // sharp, quick turns on the ground
        flight.lat = Math.max(-9, Math.min(9, flight.lat + flight.latVel * dt));
        flight.roll = 0;
    }

    // on the approach (shortly before the runway) the autopilot flies one 360° circle, then you land yourself
    const onApproach = () => flight && flight.airborne && !flight.landed && flight.way >= LANDING_FROM - 60 && flight.way < LANDING_FROM + 4 && Math.abs(flight.lat) < 8;
    const ORBIT_R = 3, ORBIT_TIME = 12;
    // The runway is blocked: YOU fly the go-around, the tower gives the instructions step by step (flight.missed)
    const wrapAng = x => Math.atan2(Math.sin(x), Math.cos(x));
    function startMissed() {
        flight.missed = { stage: 'climb', last: flight.gyaw || 0, g0: flight.gyaw || 0, text: '' };
        flight.ap = false; flight.goAround = false; flight.orbit = null;
        flight.goArounds++;
        hint('🔄 RUNWAY BLOCKED! Go around: climb to 15000 ft (W).', 5);
        atc(`${airline}, runway blocked, go around! Climb to one five thousand feet.`);
    }
    function trackMissed(dt) {
        const m = flight.missed;
        if (!m || flight.crashed || flight.landed) return;
        const ft = feet(flight.alt), g = flight.gyaw || 0;
        const rel = wrapAng(g - m.g0);
        if (m.stage === 'climb') {
            m.text = `📻 1/4: climb to 15000 ft (hold W). Now ${ft} ft`;
            if (ft >= MISSED_FT - 300) {
                m.stage = 'away';
                flight.traffic = false; // the other plane is gone
                hint('✅ 15000 ft! Now turn around 180° (A or D) and fly back, away from the airport.', 5);
                atc(`${airline}, turn around one eighty and fly back, away from the airport.`);
            }
        } else if (m.stage === 'away') {
            const turned = Math.abs(rel) > Math.PI * 0.8;
            m.text = `📻 2/4: turn 180° around (A or D) and fly away. ${turned ? '✔ turned' : '↪ turn around'} · ${Math.max(0, Math.round((LANDING_FROM - flight.way) * 3))} km away`;
            if (turned && flight.way <= LANDING_FROM - 100) {
                m.stage = 'back';
                flight.traffic = false; // the other plane has left the runway
                hint('✅ Good! Now turn 180° again, back towards the runway.', 5);
                atc(`${airline}, turn one eighty again, back to the airport. Runway ${RWY_SAY} is clear again.`);
            }
        } else if (m.stage === 'back') {
            const facing = Math.abs(rel) < Math.PI * 0.2;
            m.text = `📻 3/4: turn 180° again, back to the runway (A or D). ${facing ? '✔ facing the runway' : '↪ turn back'}`;
            if (facing && Math.abs(flight.lat) < 8) {
                m.stage = 'down';
                hint('✅ Facing the runway! Now descend to 6000 ft (S).', 5);
                atc(`${airline}, descend and maintain six thousand feet.`);
            }
        } else if (m.stage === 'down') {
            m.text = `📻 4/4: descend to 6000 ft (S). Now ${ft} ft`;
            if (ft <= APPROACH_FT + 700) {
                flight.missed = null;
                hint('🛬 6000 ft, on approach! Land it yourself.', 5);
                atc(`${airline}, you are on approach, runway ${RWY_SAY}, cleared to land.`);
            }
        }
    }
    function toggleAp() {
        if (view === 'cabin') { hint('🚶 Go back to your seat first (U).', 2); return; }
        if (started && onApproach() && !flight.orbit && !flight.crashed && !flight.kicked) {
            flight.ap = true;
            flight.goAround = false;
            flight.orbit = { a: 0, g0: flight.gyaw || 0 };
            hint('🛩️ Autopilot on: one 360° circle, then you land.', 3);
            atc(`${airline}, roger, make one three sixty, then you are cleared to land runway ${RWY_SAY}.`);
            return;
        }
        if (flight && flight.missed) { hint('🔄 Fly the go-around yourself with W S A D – follow the tower!', 2); return; }
        if (flight && flight.orbit) return; // the circle is flown to the end
        if (!started || (!apSet && !flight.goAround) || !flight.airborne || flight.landed || flight.crashed || flight.kicked || flight.auto) return;
        flight.ap = !flight.ap;
        hint(flight.ap ? '🛩️ Autopilot on' : '🛩️ Autopilot off', 1.5);
    }
    apBtn.addEventListener('click', toggleAp);
    function updateAp() {
        if (flight.landed || flight.crashed || flight.kicked) radio.hidden = true;
        updateCabinUi();
        apBtn.hidden = !(started && (apSet || flight.goAround || onApproach() || flight.orbit));
        if (apBtn.hidden) return;
        apBtn.disabled = !flight.airborne || flight.landed || flight.crashed || flight.kicked || flight.auto;
        apBtn.classList.toggle('on', !!flight.ap);
        apBtn.textContent = flight.orbit
            ? '🛩️ Autopilot ON: 360° circle'
            : flight.ap && flight.goAround
            ? `🛩️ Autopilot ON: go-around · ${GA_FT} ft (P)`
            : flight.ap
            ? `🛩️ Autopilot ON: ${apSet.heading}° · ${apSet.alt} ft · ${apSet.speed} km/h (P)`
            : '🛩️ Autopilot OFF (P)';
    }
    let unlockedNow = Math.max(1, Math.min(LEVELS.length, unlocked));
    let flight, stars, storms, tanks, fireAt;
    let ambient = [];
    let s3 = null;      // die 3D-Welt (three.js), falls sie geladen werden konnte
    let use3d = false;
    const lvl = () => LEVELS[level - 1];
    const look = () => LOOKS[lvl().look];

    // die Sterne schlängeln sich auch nach links und rechts
    const starLat = way => 2.6 * Math.sin(way / 13);

    function reset(quick) {
        pendingSay = [];
        const settings = lvl();
        flight = {
            leg: quick ? 'takeoff' : 'service', legTime: 0, radio: null, radioIdx: 0, radioDone: 0, ap: false, apTried: false, said: quick ? { gate: true, hold: true } : {}, holdTime: 0,
            rolledOut: false, arrived: false, arriveTime: 0, trafficPlan: Math.random() < settings.traffic, traffic: false, trafficCalled: false,
            way: quick ? HOLD_AT : GATE_OUT, gyaw: quick ? 0 : Math.PI / 2, alt: 0, climb: 0, speed: 0, airborne: false, landed: false, auto: false,
            throttle: 0, stars: 0, shake: 0, hint: '', hintTime: 0, goArounds: 0, rating: '', rest: 0,
            fire: false, fireTime: 0, fireDone: false, emergency: '',
            crashed: false, crashTime: 0, crashText: '',
            gear: true, gearAnim: 1, gearWarn: 0, frame: (pivot = 30, 'home'),
            fuel: 1, dry: false, lowWarned: false, tanks: 0, lat: 0, latVel: 0, roll: 0, kicked: false, kickTime: 0, warn: false, warned: 0, hit: null,
            pax: model.pax[0] + Math.floor(Math.random() * (model.pax[1] - model.pax[0] + 1)),
            mood: 100, unlockText: '', earned: 0, capped: false, time: 0
        };
        flight.lat = quick ? 0 : -GATE_LAT;
        ambient = makeAmbient(quick);
        radio.hidden = true;
        // Sterne liegen auf einer Wellenlinie, die Gewitter ein Stück daneben
        stars = [];
        const starGap = (LENGTH - 46) / 26; // immer etwa 27 Sterne, egal wie lang der Flug ist
        for (let way = 22; way <= LENGTH - 24 + 0.01; way += starGap) {
            stars.push({ way, alt: 0.55 + 0.3 * Math.sin(way / 9), lat: starLat(way), taken: false });
        }
        storms = Array.from({ length: Math.floor((LENGTH - 60) / settings.gap) }, (_, i) => 31 + i * settings.gap).map((way, i) => {
            const line = 0.55 + 0.3 * Math.sin(way / 9);
            return { way: way + 1.5, alt: line > 0.55 ? line - 0.38 - random(i) * 0.08 : line + 0.38 + random(i) * 0.08, lat: starLat(way + 1.5) + (i % 2 ? 2.4 : -2.4), hit: false };
        });
        // Tankstellen in der Luft: ⛽ einsammeln füllt den Tank
        tanks = Array.from({ length: settings.tanks }, (_, i) => {
            const way = 38 + i * ((LENGTH - 85) / Math.max(1, settings.tanks - 1));
            const line = 0.55 + 0.3 * Math.sin(way / 9) + (i % 2 ? 0.27 : -0.27);
            return { way, alt: Math.max(0.14, Math.min(0.9, line)), lat: (i % 2 ? -1 : 1) * 2.8, taken: false };
        });
        stars = []; tanks = []; storms = []; // keine Münzen, Tankstellen oder Gewitter mehr
        flight.fog = Math.random() < 0.4;      // schlechtes Wetter: man sieht die Piste nicht, nur die Instrumente
        fireAt = Infinity; // no more engine fires
        crashBar.hidden = true;
        retryLanding.hidden = true;
        if (s3) { s3.setCollectibles(stars, tanks, storms); s3.resetWorld(); s3.setWorldScale(model.scale * 1.6); }
    }
    reset();

    function hint(text, seconds = 1.5) {
        flight.hint = text;
        flight.hintTime = seconds;
    }

    function ignite(text) {
        flight.fire = true;
        flight.fireDone = true;
        flight.fireTime = 0;
        flight.shake = 0.7;
        flight.mood -= 12;
        // im Notfall fliegt man selbst: der Autopilot geht aus, A/D drehen das Flugzeug (auch ganz herum)
        flight.ap = false;
        flight.orbit = null; flight.missed = null;
        flight.goAround = false;
        hint(`${text} Autopilot off – fly by hand, turn with A/D and land! ${airportText(flight.way)}`, 5);
        atc(`${airline}, emergency! ${airportText(flight.way)} Runway is clear, cleared to land.`);
    }

    function crash(text) {
        flight.crashLanding = flight.airborne && !flight.landed && flight.way >= LANDING_FROM - 60; // crashed while landing
        flight.crashed = true;
        flight.crashText = text;
        flight.crashTime = 0;
        flight.shake = 1.2;
        flight.fire = false;
        flight.mood = 0;
        if (view !== 'outside') { view = 'outside'; updateView(); } // so sieht man die Rettung
    }

    // zu hoch geflogen: raus aus dem Luftraum, alles Gesammelte ist weg (die Punkte der App bleiben)
    function kick() {
        flight.kicked = true;
        flight.kickTime = 0;
        flight.stars = 0;
        flight.tanks = 0;
        flight.fuel = 0;
        flight.fire = false;
        flight.shake = 0.8;
        flight.mood = 0;
    }

    // bei guter Landung wird die nächste Stufe frei
    function maybeUnlock() {
        if (level === unlockedNow && level < LEVELS.length) {
            unlockedNow = level + 1;
            flight.unlockText = `🔓 Level ${unlockedNow} (${LEVELS[unlockedNow - 1].name}) unlocked!`;
            try { if (unlock) unlock(unlockedNow); } catch (e) { /* ohne Speicher einfach weiterspielen */ }
        }
    }

    // geglückte Landung: die gesammelten Sterne werden zu Punkten in der App (nicht beim Absturz)
    function payOut() {
        if (!reward || flight.stars <= 0) return;
        try {
            flight.earned = !reward ? 0 : Math.max(0, Number(reward(rank === 'captain' ? Math.min(40, Math.ceil(flight.stars * 1.25)) : flight.stars)) || 0); // captains earn a bonus
            flight.capped = !!reward && flight.earned < flight.stars;
        } catch (e) { /* ohne Speicher gibt es eben keine Punkte */ }
    }

    function touchDown(sink) {
        if (!flight.gear && !flight.auto) { crash('💥 Belly landing! You forgot the landing gear – press G.'); return; }
        const onRunway = flight.way >= LANDING_FROM && flight.way <= LANDING_TO && Math.abs(flight.lat) < 1.5;
        const trouble = flight.fire || flight.dry;
        if (onRunway) {
            if (flight.traffic) {
                crash('💥 Collision with the plane on the runway!');
                return;
            }
            if (sink >= 0.52) {
                crash('💥 Crash landing! Touched down too hard.');
                return;
            }
            flight.landed = true;
            flight.fire = false;
            flight.rating = flight.auto ? '🤖 The autopilot landed the plane.'
                : sink < 0.27 ? '🧈 Butter-smooth landing!'
                    : sink < 0.45 ? '👍 Good landing!'
                        : '😅 Bumpy landing!';
            flight.mood -= flight.auto ? 25 : sink < 0.27 ? 0 : sink < 0.45 ? 10 : 28;
            flight.shake = sink > 0.45 ? 0.6 : 0.15;
            if (!flight.auto && sink < 0.45) maybeUnlock();
            payOut();
            flight.gyaw = 0; // auf der Bahn geradeaus ausrollen
            atc(`${airline}, welcome back. Vacate the runway and taxi to the gate via taxiway Bravo.`);
            if (flight.radio) finishRadio(true);
            ambient.push({ name: 'Sun Jet 21', color: window.flightColors.gold, alt: 0, speed: 0, delay: 0, way: Math.max(flight.way + 22, LANDING_TO + 8), lat: 0, mode: 'taxi', path: 'in' });
        } else if (fieldAt() && sink < 0.52) {
            // on the runway of one of the other airports: a real landing there
            const field = fieldAt();
            flight.landed = true;
            flight.emergency = flight.fire ? 'fire' : flight.dry ? 'dry' : 'divert';
            flight.rating = flight.fire ? `🚒 Emergency landing at ${field.name} Airport! The fire brigade is here.`
                : flight.dry ? `⛽ Emergency landing at ${field.name} Airport without fuel. Well done!`
                    : `🛬 You landed at ${field.name} Airport.`;
            flight.mood -= trouble ? 8 : sink < 0.27 ? 0 : sink < 0.45 ? 10 : 28;
            flight.fire = false;
            flight.shake = 0.3;
            if (view !== 'outside' && trouble) { view = 'outside'; updateView(); }
            atc(`${airline}, welcome to ${field.name}. Stop on the runway, the ${trouble ? 'fire trucks are' : 'ground crew is'} on the way.`);
            if (flight.radio) finishRadio(true);
            if (trouble || sink < 0.45) maybeUnlock();
            payOut();
        } else if (trouble && sink < 0.35) {
            // Notlandung auf dem Feld, Feuerwehr oder Tankwagen kommen
            flight.landed = true;
            flight.emergency = flight.fire ? 'fire' : 'dry';
            flight.rating = flight.fire ? '🚒 Emergency landing made! The fire brigade is here.' : '⛽ Emergency landing without fuel made!';
            flight.fire = false;
            flight.mood -= 18;
            flight.shake = 0.4;
            if (view !== 'outside') { view = 'outside'; updateView(); } // so sieht man die Rettung
            atc('Emergency landing! The fire truck is on its way.');
            if (flight.radio) finishRadio(true);
            maybeUnlock();
            payOut();
        } else if (sink >= 0.35) {
            crash('💥 Crash landing in the field!');
        } else {
            // neben der Landebahn: wieder hoch
            flight.climb = CLIMB;
            flight.alt = 0.001;
            flight.shake = 0.5;
            hint('😬 Oops, there is no runway here!');
        }
        flight.mood = Math.max(0, Math.min(100, flight.mood));
    }

    const satisfied = () => Math.round(flight.pax * Math.max(0, Math.min(100, flight.mood)) / 100);
    const moodFace = () => (flight.mood >= 85 ? '😀' : flight.mood >= 65 ? '🙂' : flight.mood >= 40 ? '😟' : '😱');

    // ein Zeitschritt des Spiels
    // in der Kabine steuern die Tasten das Gehen, nicht das Flugzeug
    function step(dt) {
        if (view !== 'cabin') { stepPlane(dt); return; }
        const keys = [...held];
        held.clear();
        try { stepPlane(dt); } finally { keys.forEach(k => held.add(k)); }
    }
    function stepPlane(dt) {
        flight.shake = Math.max(0, flight.shake - dt);
        // landing gear: G puts it up or down; on the ground and in the autopilot landing it is always down
        if (!flight.airborne || flight.auto || flight.alt < 0.02 && flight.landed) flight.gear = true;
        flight.gearAnim += ((flight.gear ? 1 : 0) - flight.gearAnim) * Math.min(1, dt * 2.5);
        flight.gearWarn = Math.max(0, flight.gearWarn - dt);
        if (flight.airborne && !flight.gear && !flight.landed && flight.alt < 0.2 && flight.climb < -0.005 && flight.gearWarn <= 0) {
            flight.gearWarn = 3; flight.shake = Math.max(flight.shake, 0.2);
            hint('🛞 GEAR! Press G to put the landing gear down!', 2.5);
            atc(`${airline}, check gear down!`);
        }
        flight.hintTime = Math.max(0, flight.hintTime - dt);
        const pace = flight.airborne ? SPEED : GROUND_SPEED; // jedes Flugzeug braucht gleich lang, nur die Anzeige für das Tempo ist anders
        if (started && flight.airborne && !flight.landed && !flight.crashed) flight.time += dt; // die Stoppuhr läuft nur in der Luft
        if (started) {
            updateAmbient(dt);
            checkTraffic();
            say('gate', `${airline}, ground crew is loading baggage and fuel. Boarding in progress.`);
        }

        if (flight.kicked) {
            flight.kickTime += dt;
            if (flight.kickTime > 1.5) { retryLanding.hidden = true; crashBar.hidden = false; }
            return;
        }

        if (flight.crashed) {
            flight.crashTime += dt;
            flight.speed = Math.max(0, flight.speed - dt * 0.9);
            flight.way += flight.speed * pace * dt;
            flight.latVel = 0;
            flight.roll *= 0.9;
            if (flight.alt > 0) {
                flight.alt = Math.max(0, flight.alt - dt * 0.55); // das Flugzeug stürzt ab
                flight.climb = -DESC;
            } else {
                flight.climb = -DESC * 0.4;
            }
            if (flight.crashTime > 1.6) { retryLanding.hidden = !flight.crashLanding; crashBar.hidden = false; }
            return;
        }

        if (flight.landed) {
            flight.rest += dt;
            flight.latVel = 0;
            flight.roll *= 0.9;
            if (flight.emergency) {
                // Notlandung: bremsen, die Rettung kommt, alle steigen aus
                flight.speed = Math.max(0, flight.speed - dt * 0.65);
                flight.way += flight.speed * pace * dt * Math.cos(flight.gyaw || 0);
                flight.lat -= flight.speed * pace * dt * Math.sin(flight.gyaw || 0);
                if (flight.rest > 9) finish();
                return;
            }
            // erst ausrollen, dann mit Gas (Leertaste oder Finger) und Lenken zum Gate rollen
            const pull = UP.some(key => held.has(key)) || FASTER.some(key => held.has(key)) || held.has('finger');
            if (!flight.rolledOut) {
                const brakeNow = SLOWER.some(key => held.has(key)) || DOWN.some(key => held.has(key));
                flight.speed = Math.max(0, flight.speed - dt * (brakeNow ? 1.4 : 0.45));
                if (flight.speed <= 0.02) flight.rolledOut = true;
                flight.way += flight.speed * pace * dt;
            } else if (!flight.arrived) {
                const onPath = Math.abs(flight.lat - pathLat(flight.way)) < 1.4;
                const cap = onPath ? TAXI_IN_CAP : 0.15;
                flight.speed = pull ? Math.min(cap, flight.speed + dt * 1.4) : Math.max(0, flight.speed - dt * 1.4);
                if (flight.speed > cap) flight.speed = Math.max(cap, flight.speed - dt * 2);
                groundSteer(dt, pull);
                flight.way += flight.speed * pace * dt;
                followAhead();
                if (flight.way >= GATE_IN) {
                    flight.way = GATE_IN;
                    flight.speed = 0;
                    if (Math.abs(flight.lat - GATE_LAT) < 1.2) {
                        flight.arrived = true;
                        flight.lat = GATE_LAT;
                        atc(`Parking position reached. Thank you for flying with ${airline}.`);
                    }
                }
            } else {
                flight.speed = 0;
            }
            if (flight.arrived) {
                flight.arriveTime += dt;
                if (flight.arriveTime > (flight.unlockText ? 5 : 4.5)) finish();
            }
            if (flight.rest > 160) finish(); // Sicherheit: nach langer Zeit geht es weiter
            return;
        }

        // am Gate: Bodenpersonal, Pushback, dann rollen und vor der Bahn halten
        if (!flight.airborne && flight.leg !== 'takeoff') {
            const pull = UP.some(key => held.has(key)) || FASTER.some(key => held.has(key)) || held.has('finger');
            const brake = DOWN.some(key => held.has(key)) || SLOWER.some(key => held.has(key));
            if (flight.leg === 'service') {
                flight.legTime += dt;
                if (flight.legTime > 7) {
                    flight.leg = 'push';
                    flight.legTime = 0;
                    atc(`${airline}, boarding complete, doors closed. Pushback approved, face east.`);
                }
            } else if (flight.leg === 'push') {
                flight.legTime += dt;
                const t = flight.legTime;
                const back = smooth((t - 1.4) / 3.2);   // 1: bridge goes away, 2: straight back
                const turn = smooth((t - 4.8) / 3.4);   // 3: turn right onto the taxiway
                flight.lat = -GATE_LAT + (GATE_LAT - 1.6) * back + 1.6 * turn;
                flight.way = GATE_OUT - 2.2 * turn;
                flight.gyaw = Math.PI / 2 * (1 - turn);
                flight.latVel = 0;
                if (t > 8.6) {
                    flight.leg = 'out';
                    flight.legTime = 0;
                    flight.gyaw = 0;
                    flight.lat = 0;
                    atc(`${airline}, pushback complete, start engines. Taxi to runway ${RWY_HOME_SAY} via taxiway Alpha, hold short of the runway.`);
                }
            } else if (flight.leg === 'out') {
                const onPath = Math.abs(flight.lat - pathLat(flight.way)) < 1.4;
                const cap = onPath ? TAXI_CAP : 0.15;
                flight.speed = pull ? Math.min(cap, flight.speed + dt * 0.8) : Math.max(0, flight.speed - dt * (brake ? 3 : 1.4));
                if (flight.speed > cap) flight.speed = Math.max(cap, flight.speed - dt * 2);
                groundSteer(dt, pull);
                flight.way += flight.speed * pace * dt;
                followAhead();
                if (flight.way >= HOLD_AT) {
                    flight.way = HOLD_AT;
                    flight.speed = 0;
                    flight.leg = 'hold';
                    flight.holdTime = 0;
                    say('hold', `${airline}, hold position.`);
                }
            } else {
                flight.lat += (0 - flight.lat) * Math.min(1, dt * 2); // auf die Bahnmitte einschwenken
                flight.latVel = 0;
                if (runwayFree(null) && Math.abs(flight.lat) < 0.3) flight.holdTime += dt;
                if (flight.holdTime > 2.2) {
                    flight.leg = 'takeoff';
                    hint('⬆️ Push the arrow up for more speed!', 3);
                    atc(`${airline}, runway ${RWY_HOME_SAY}, wind 2 7 0 at 5 knots, cleared for takeoff! After takeoff turn to heading ${HDG_SAY}.`);
                }
            }
            return;
        }

        // mit brennendem Triebwerk oder leerem Tank geht es langsamer
        // Schub: Pfeil hoch = schneller, Pfeil runter = langsamer (mit Autopilot hält er das eingestellte Tempo)
        const faster = FASTER.some(key => held.has(key)), slower = SLOWER.some(key => held.has(key));
        if (flight.ap && flight.goAround) flight.throttle = 0.8;
        else if (flight.ap && apSet) flight.throttle = Math.max(0.6, Math.min(1.3, apSet.speed / (850 * model.speed)));
        else if (flight.auto) flight.throttle = 1;
        else if (faster !== slower) {
            flight.throttle = Math.max(0, Math.min(1.3, flight.throttle + (faster ? 1 : -1) * dt * 0.35));
            if (!flight.throttleHint) hint(faster ? '⏩ Faster' : '⏪ Slower', 1);
            flight.throttleHint = true;
        } else flight.throttleHint = false;
        const limit = (flight.dry ? 0.55 : flight.fire ? 0.8 : 1) * flight.throttle;
        flight.speed = flight.speed < limit ? Math.min(limit, flight.speed + dt * (flight.airborne ? 0.55 : 0.08)) : Math.max(limit, flight.speed - dt * 0.3); // a long takeoff roll
        // der 360°-Kreis im Anflug: der Autopilot fliegt eine Runde (Linkskurve), dann landet man selbst
        if (flight.orbit && flight.airborne) {
            const o = flight.orbit;
            flight.speed = Math.max(flight.speed, 0.7);
            const turn = Math.min(dt * Math.PI * 2 / ORBIT_TIME, Math.PI * 2 - o.a);
            o.a += turn;
            const done = o.a >= Math.PI * 2 - 1e-6;
            flight.gyaw = done ? o.g0 : norm(flight.gyaw + turn); // eine echte Linkskurve
            const v = flight.speed * pace * dt;
            flight.way += v * Math.cos(flight.gyaw);
            flight.lat -= v * Math.sin(flight.gyaw);
            flight.latVel = 0;
            flight.turn = done ? 0 : -1;
            flight.roll = done ? 0 : -0.35 * Math.min(1, Math.sin(o.a / 2) * 4);
            flight.climb = 0;
            if (done) {
                flight.orbit = null;
                flight.ap = false;
                hint('🛬 Circle done! Autopilot off. Now land it yourself.', 3.5);
                if (!flight.traffic && !(flight.trafficPlan && !flight.trafficCalled)) atc(`${airline}, runway ${RWY_SAY}, cleared to land.`);
            }
            return;
        }
        {
            const v = flight.speed * pace * dt, h = flight.gyaw || 0;
            flight.way += v * Math.cos(h);
            flight.lat -= v * Math.sin(h);
        }

        let up = UP.some(key => held.has(key)) || held.has('finger');
        let down = DOWN.some(key => held.has(key));
        const manualSteer = RIGHT.some(key => held.has(key)) || held.has('right') || LEFT.some(key => held.has(key)) || held.has('left');
        // Autopilot: hält Höhe und Kurs; die Steuerung ist gesperrt, bis man ihn mit P ausschaltet
        if (flight.ap) {
            if (up || down || manualSteer || ARROWS.some(key => held.has(key))) {
                if (!apLockedHint && view !== 'cabin') hint('🛩️ The autopilot is flying. Look around, or press P to take over.', 2);
                apLockedHint = true;
            } else apLockedHint = false;
            if (flight.way >= LANDING_FROM - 30 && flight.way < LANDING_TO && Math.abs(flight.lat) < 8 && !flight.orbit) {
                flight.ap = false;
                hint('🛩️ Autopilot off! Now land by hand.', 3);
                atc(flight.goAround ? `${airline}, disengage the autopilot. Runway ${RWY_SAY}, cleared to land. Land it yourself.` : `${airline}, disengage the autopilot and land manually.`);
                flight.goAround = false;
            }
        }
        // go-around flown by hand: on final the tower clears you to land as well
        if (flight.goAround && !flight.ap && flight.way >= LANDING_FROM - 30 && Math.abs(flight.lat) < 8) {
            flight.goAround = false;
            atc(`${airline}, runway ${RWY_SAY}, cleared to land.`);
        }
        let apSteer = 0;
        if (flight.ap && (apSet || flight.goAround)) {
            up = flight.alt + flight.climb * 0.35 < (flight.goAround ? GA_FT : apSet.alt) / FT;
            down = false;
            apSteer = Math.abs(flight.lat) < 0.15 ? 0 : flight.lat > 0 ? -1 : 1;
        }
        if (flight.auto) {
            // Autopilot: oben bleiben und kurz vor der Bahn sanft sinken
            const wanted = flight.way < LANDING_FROM - 8 ? 0.5 : -0.1;
            up = flight.alt < wanted && flight.climb < 0.2;
            down = false;
            if (flight.way >= LANDING_FROM - 8) up = flight.climb < -0.2;
        }

        if (!flight.airborne) {
            if (up && flight.speed > 0.85) {
                flight.airborne = true;
                if (flight.frame === 'home') { // from now on the destination is straight ahead: turn the home frame into the route frame
                    flight.frame = 'route';
                    pivot = flight.way;
                    if (DELTA) { const [l, w] = hToR(flight.lat, flight.way); flight.lat = l; flight.way = w; flight.gyaw = norm((flight.gyaw || 0) + DELTA); }
                }
                flight.climb = CLIMB * 0.6;
                say('depart', `${airline}, airborne. Climb and maintain flight level ${dg(clearance.alt / 100)}. Autopilot approved.`);
            } else {
                // am Ende der Startbahn wartet das Flugzeug, bis man hochzieht
                flight.way = Math.min(flight.way, RUNWAY_END);
                return;
            }
        }

        // der Autopilot, der beim Start vorgewählt wurde, geht nach dem Abheben an
        if (apAuto && !flight.apTried && flight.alt > 0.12 && !flight.auto) {
            flight.apTried = true;
            flight.ap = true;
            hint('🛩️ Autopilot on', 1.5);
        }

        // links und rechts lenken (der Autopilot fliegt zur Mitte der Bahn)
        // A und D drehen das Flugzeug wirklich, auch ganz herum (360°)
        let steer = (RIGHT.some(key => held.has(key)) || held.has('right') ? 1 : 0) - (LEFT.some(key => held.has(key)) || held.has('left') ? 1 : 0);
        if (flight.ap || flight.auto) {
            // der Autopilot fliegt zurück auf die Linie zum Ziel und dann geradeaus
            const lim = flight.way > LANDING_FROM - 130 ? 0.7 : 0.08; // far away it holds the heading, near the airport it lines up with the runway
            let want = Math.max(-lim, Math.min(lim, flight.lat * 0.06));
            // another heading in the autopilot: it turns there (a left turn makes the heading smaller, like a real compass)
            if (flight.ap && apSet && !flight.goAround && !flight.orbit && !flight.auto && apSet.heading % 360 !== DEST.hdg % 360) want = norm((DEST.hdg - apSet.heading) * Math.PI / 180);
            steer = Math.max(-1, Math.min(1, norm((flight.gyaw || 0) - want) * 2.5));
        }
        flight.turn = (flight.turn || 0) + (steer - (flight.turn || 0)) * Math.min(1, dt * 4);
        flight.gyaw = norm((flight.gyaw || 0) - flight.turn * TURN_RATE * dt);
        flight.latVel = 0;
        flight.roll = flight.turn * 0.35;

        // Sprit: Steigen kostet mehr, ein leerer Tank heißt Gleitflug
        if (false && !flight.auto && !flight.dry) { // kein Spritverbrauch mehr
            flight.fuel -= dt * lvl().use * model.fuel * (flight.ap ? 0.3 : up ? 1.8 : 1) * (160 / LENGTH) * (SPEED / 6); // der Tank reicht für die lange Strecke
            if (flight.fuel <= 0) {
                flight.fuel = 0;
                flight.dry = true;
                flight.mood -= 10;
                flight.shake = 0.5;
                flight.ap = false; flight.orbit = null; flight.goAround = false; // jetzt fliegt man selbst
                hint(`⛽ Tank empty! Autopilot off – glide, turn with A/D, land softly or collect ⛽! ${airportText(flight.way)}`, 5);
                atc(`${airline}, emergency! ${airportText(flight.way)}`);
            } else if (!flight.lowWarned && flight.fuel < 0.2) {
                flight.lowWarned = true;
                hint('⛽ Fuel is running low! Collect ⛽.', 2.5);
            }
        }

        // Feuer: von selbst oder durch einen Blitz; die Zeit läuft
        if (!flight.fire && !flight.fireDone && !flight.auto && flight.way >= fireAt && flight.way < LANDING_FROM - 25) {
            ignite('🔥 Alarm! The engine is on fire!');
        }
        if (flight.fire) {
            flight.fireTime += dt;
            if (flight.fireTime > FIRE_LIMIT) {
                crash('💥 The engine exploded!');
                return;
            }
        }

        // steigen und sinken wie ein echtes Flugzeug: W steigt, S sinkt, loslassen hält die Höhe
        const lift = Math.min(1, flight.speed / 0.7); // zu langsam: die Flügel tragen nicht mehr
        let want = up ? CLIMB * Math.min(1, model.lift) : down ? -DESC : 0;
        if (flight.ap && (apSet || flight.goAround)) {
            // shortly before the destination the autopilot already comes down to 6000 ft
            // erst so spät sinken, wie es nötig ist: aus großer Höhe früher, aus kleiner Höhe später
            const descentWay = Math.max(0, flight.alt - APPROACH_FT / FT) / DESC * Math.max(0.6, flight.speed) * SPEED + 35;
            const descend = !flight.goAround && flight.way > LANDING_FROM - 30 - descentWay && Math.abs(flight.lat) < 8;
            if (descend && !flight.said.descend) say('descend', `${airline}, descend and maintain 6 thousand feet.`);
            const target = (flight.goAround ? GA_FT : descend ? APPROACH_FT : apSet.alt) / FT;
            want = Math.max(-DESC, Math.min(CLIMB, (target - flight.alt) * 2.5)); // steigt zügig bis ganz auf die Höhe
        }
        if (flight.fire) want = Math.min(want, CLIMB * 0.5);
        if (flight.dry) want = down ? -DESC : -0.03; // ohne Sprit: Gleitflug, langsam nach unten
        want = Math.min(want, CLIMB * lift);
        // Stall: zu langsam. Erst die Warnung (Rüttler + Alarm), unter STALL reißt die Strömung ab: die Nase kippt nach unten
        if (flight.dry) flight.stalled = false; // ohne Sprit gleitet das Flugzeug absichtlich langsam
        else if (flight.speed < STALL) flight.stalled = true; else if (flight.speed > STALL_OUT) flight.stalled = false;
        if (flight.speed < STALL_WARN && !flight.dry) want -= (STALL_WARN - flight.speed) * 0.3;
        if (flight.stalled) want = -DESC * 1.15;
        // Overspeed: zu schnell. Alarm, und wer es lange so lässt, dem bricht das Flugzeug auseinander
        if (flight.speed > OVERSPEED) {
            flight.overT = (flight.overT || 0) + dt * (flight.speed - OVERSPEED) / 0.1;
            if (flight.overT > OVERSPEED_MAX_S) { crash('💥 The plane broke apart! You flew way too fast.'); return; }
        } else flight.overT = Math.max(0, (flight.overT || 0) - dt);
        flight.alarm = flight.stalled || (flight.speed < STALL_WARN && !flight.dry) ? 'stall' : flight.speed > OVERSPEED ? 'overspeed' : '';
        if (flight.alarm) flight.shake = Math.max(flight.shake, flight.alarm === 'stall' ? 0.3 : 0.2); // der Knüppelrüttler
        if (flight.stalled) flight.roll += Math.sin(flight.time * 9) * 0.01; // das Flugzeug wackelt
        flight.climb += Math.max(-0.25 * dt, Math.min(0.25 * dt, want - flight.climb)); // die Nase geht sanft hoch und runter
        // nahe am Boden bremst ein Luftpolster das Sinken (außer man drückt S oder das Flugzeug ist im Stall)
        if (flight.alt < 0.15 && !down && !flight.stalled) flight.climb = Math.max(flight.climb, -DESC * 0.7);
        // ganz knapp über dem Boden setzt das Flugzeug sanft auf, auch wenn man nichts drückt
        if (flight.alt < 0.03 && !up && !(flight.ap && !flight.orbit)) flight.climb = Math.min(flight.climb, -DESC * 0.35);
        flight.climb = Math.max(-DESC * 1.2, Math.min(CLIMB * 1.2, flight.climb));
        flight.alt += flight.climb * dt;
        // keine Höhengrenze, aber über 100000 m wirst du aus dem Luftraum geworfen
        if (flight.alt >= KICK_ALT) {
            kick();
            return;
        }
        if (flight.alt > 8 && flight.warned < 2) {
            flight.warned = 2;
            hint('🚨 Last warning! Above 328000 feet you get kicked out!', 3);
        } else if (flight.alt > 5 && flight.warned < 1) {
            flight.warned = 1;
            hint('⚠️ You are flying way too high! Go back down.', 3);
        }

        // Funkwechsel: Frequenz einstellen
        if (flight.radioIdx < RADIO.length && flight.way >= RADIO[flight.radioIdx].way && flight.way < LANDING_FROM - 10) {
            if (flight.auto) flight.radioIdx++; else startRadio(RADIO[flight.radioIdx++]);
        }
        updateRadio(dt);
        // Frequency change in the air: the controller calls, the other pilot answers, the new controller says hello
        if (flight.airborne && !flight.landed && !flight.crashed) {
            const mate = rank === 'captain' ? '🧑‍✈️ Co-pilot' : '👨‍✈️ Captain';
            HANDOFFS.forEach(h => {
                if (flight.way < h.way || flight.said['ho' + h.way]) return;
                flight.said['ho' + h.way] = true;
                const f = spokenFreq(h.freq);
                atc(`${airline}, contact ${h.who} on ${f}.`);
                pendingSay.push({ t: 3.2, text: `Contact ${h.who} on ${f}, ${airline}.`, who: mate });
                pendingSay.push({ t: 7, text: `${airline}, ${h.who}, radar contact. Good flight!`, who: '🗼 ' + h.who });
            });
        }
        pendingSay.forEach(p => { p.t -= dt; });
        pendingSay.filter(p => p.t <= 0).forEach(p => atc(p.text, p.who));
        pendingSay = pendingSay.filter(p => p.t > 0);

        // Funk beim Anflug: Landung frei, manchmal kommt Verkehr auf die Bahn
        if (flight.goArounds === 0 && !flight.auto) {
            if (flight.way >= LANDING_FROM - 36 && Math.abs(flight.lat) < 8 && !flight.traffic && !(flight.trafficPlan && !flight.trafficCalled)) say('final', `${airline}, runway ${RWY_SAY}, cleared to land.`);
            if (flight.trafficPlan && !flight.trafficCalled && flight.way >= LANDING_FROM - 24 && Math.abs(flight.lat) < 8) {
                flight.trafficCalled = true;
                flight.traffic = true;
                flight.shake = 0.3;
                hint('✈️ TRAFFIC ON THE RUNWAY! GO AROUND!', 4);
                atc(`${airline}, traffic on the runway! Go around, go around!`);
                startMissed();
            }
        }

        if (flight.missed) trackMissed(dt);
        if (flight.goArounds > 0 && !flight.missed) flight.traffic = false; // after a go-around the runway is always clear
        // Gebäude: wer hineinfliegt, stürzt ab; vorher gibt es eine Warnung
        const height = 0.35 + flight.alt * 4 + Math.max(0, flight.alt - 0.15) ** 2 * 35; // same as in 3D
        flight.warn = false;
        const pH = homePos(), pR = viewPos();
        for (const b of scenery) {
            // in the direction you fly: how far ahead, and how far to the side (buildings of the home airport are in the home frame)
            const pp = b.home ? pH : pR, hg = pp.gyaw, cg = Math.cos(hg), sg = Math.sin(hg);
            const dl = b.lateral - pp.lat, dw = b.way - pp.way;
            const ahead = -dl * sg + dw * cg, side = dl * cg + dw * sg;
            const inLane = Math.abs(side) < b.w / 2 + 0.35 && height < b.h + 0.1;
            if (!inLane) continue;
            if (Math.abs(ahead) < 0.5) {
                flight.hit = b;
                crash('💥 You flew into a building!');
                return;
            }
            if (ahead > 0 && ahead < 9) flight.warn = true;
        }
        if (flight.alt > 0.25 || Math.abs(flight.lat) > 20 || flight.way < -20) flight.leftHome = true;
        if (flight.alt <= 0) {
            const sink = -flight.climb;
            flight.alt = 0;
            flight.climb = 0;
            if (flight.way > RUNWAY_END || flight.leftHome) touchDown(sink / SINK_K); // right after takeoff you don't "land" on your own runway
            return;
        }

        stars.forEach(star => {
            if (!star.taken && Math.abs(star.way - flight.way) < 1.2 && Math.abs(star.alt - flight.alt) < 0.13 && Math.abs(star.lat - flight.lat) < 0.9) {
                star.taken = true;
                flight.stars++;
            }
        });
        tanks.forEach(tank => {
            if (!tank.taken && Math.abs(tank.way - flight.way) < 1.4 && Math.abs(tank.alt - flight.alt) < 0.15 && Math.abs(tank.lat - flight.lat) < 1.0) {
                tank.taken = true;
                flight.tanks++;
                flight.fuel = Math.min(1, flight.fuel + lvl().gain);
                if (flight.dry) {
                    flight.dry = false;
                    hint('⛽ Refueled! The engines run again.', 2.5);
                } else {
                    hint('⛽ Refueled!', 1);
                }
            }
        });
        storms.forEach(storm => {
            if (!storm.hit && Math.abs(storm.way - flight.way) < 1.4 && Math.abs(storm.alt - flight.alt) < 0.13 && Math.abs(storm.lat - flight.lat) < 1.1) {
                storm.hit = true;
                flight.shake = 0.8;
                flight.stars = Math.max(0, flight.stars - 1);
                flight.mood -= 6;
                hint('⚡ Turbulence! The passengers are scared. 😨');
                // ein Blitz kann das Triebwerk treffen
                if (!flight.fire && !flight.fireDone && !flight.auto && flight.way < LANDING_FROM - 25 && Math.random() < 0.12) {
                    ignite('⚡ Lightning strike! The engine is on fire!');
                }
            }
        });

        // vorbeigeflogen: noch eine Runde, beim dritten Mal hilft der Autopilot
        if (!flight.missed && flight.way > LANDING_TO && flight.way < LANDING_TO + 30 && Math.abs(flight.lat) < 6 && Math.cos(flight.gyaw || 0) > 0.5) {
            flight.way = LANDING_FROM - 110; // the go-around: a big circle back to a new approach
            flight.lat = 0;
            flight.gyaw = 0;
            flight.goArounds++;
            flight.goAround = true;
            flight.ap = false;
            flight.alt = Math.max(flight.alt, 0.2);
            flight.climb = Math.max(flight.climb, CLIMB * 0.8);
            flight.fuel = Math.max(flight.fuel, 0.3);
            flight.traffic = false;
            hint('🔄 Go around! Climb and press P for the autopilot.', 4);
            atc(`${airline}, go around. Climb to ${dg(GA_FT / 1000)} thousand feet and switch on the autopilot. On final you land by hand.`);
        }
    }

    // --- Zeichnen ---
    function shape(points, color) {
        g.beginPath();
        points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = color;
        g.fill();
    }

    function oval(x, y, rx, ry, color) {
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
        g.fillStyle = color;
        g.fill();
    }

    function text(value, x, y, size, color, width, align = 'center') {
        g.font = `bold ${size}px 'Segoe UI', sans-serif`;
        g.textAlign = align;
        g.textBaseline = 'middle';
        g.fillStyle = color;
        g.fillText(value, x, y, width);
    }

    // Mondsichel: Kreis, aus dem ein zweiter Kreis herausgeschnitten ist
    function moon(x, y, r, color) {
        g.save();
        g.beginPath();
        g.arc(x, y, r, 0, 2 * Math.PI);
        g.clip();
        g.beginPath();
        g.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
        g.arc(x + r * 0.42, y - r * 0.18, r * 0.88, 0, 2 * Math.PI);
        g.fillStyle = color;
        g.fill('evenodd');
        g.restore();
    }

    function terminal(x, ground, name, size) {
        g.fillStyle = '#e2e8f0';
        g.fillRect(x - size, ground - size * 0.55, size * 2, size * 0.55);
        g.fillStyle = look().lit ? '#ffe08a' : '#4299e1';
        for (let i = 0; i < 9; i++) g.fillRect(x - size * 0.92 + i * size * 0.21, ground - size * 0.38, size * 0.14, size * 0.18);
        g.fillStyle = '#a0aec0';
        g.fillRect(x + size * 0.72, ground - size * 1.05, size * 0.14, size * 0.55);
        g.fillStyle = '#2d3748';
        g.fillRect(x + size * 0.62, ground - size * 1.2, size * 0.34, size * 0.17);
        g.fillStyle = '#c53030';
        g.fillRect(x - size * 0.8, ground - size * 0.78, size * 1.35, size * 0.23);
        text('SABIHA GÖKÇEN', x - size * 0.125, ground - size * 0.665, size * 0.14, '#fff', size * 1.25);
        g.fillStyle = '#ffffff';
        g.strokeStyle = '#a0aec0';
        g.lineWidth = 2;
        [-0.5, 0.5].forEach(off => { g.beginPath(); g.ellipse(x + size * off, ground - size * 0.55, size * 0.5, size * 0.2, 0, Math.PI, 0); g.fill(); g.stroke(); });
    }

    // Rauchwolken hinter dem Flugzeug
    function smoke(x, y, size, time) {
        for (let i = 0; i < 10; i++) {
            const age = (time / 500 + i / 10) % 1;
            g.globalAlpha = (1 - age) * 0.75;
            oval(x - (50 + age * 300) * size, y + (24 + age * 14) * size, (9 + age * 26) * size, (8 + age * 20) * size, '#2d3748');
        }
        g.globalAlpha = 1;
    }

    // die Explosion nach einem Absturz
    function explosion(x, y, size, age) {
        if (age > 1.6) return;
        const fade = 1 - age / 1.6;
        g.globalAlpha = Math.max(0, 1 - age * 4);
        oval(x, y, (60 + age * 260) * size, (60 + age * 260) * size, '#fffbeb');
        for (let i = 0; i < 18; i++) {
            const angle = i * 2.4 + random(i) * 2;
            const reach = (30 + random(i + 3) * 170) * age * 2.2 * size;
            g.globalAlpha = fade;
            oval(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.8,
                (22 - age * 8) * size, (22 - age * 8) * size, ['#e53e3e', '#ed8936', '#faf089', '#4a5568'][i % 4]);
        }
        g.globalAlpha = 1;
    }

    // --- Gebäude rund um die beiden Flughäfen (für den Blick aus dem Cockpit) ---
    const scenery = (() => {
        const list = [];
        const nearAirport = way => Math.min(Math.abs(way - (GATE_OUT + 20)), Math.abs(way - (GATE_IN - 20))) < 60;
        // entlang der ganzen Strecke: Stadt, Häuser und Bäume, in zwei Reihen auf jeder Seite
        for (let d = -130; d < LENGTH + 130; d += 4) {
            [-1, 1].forEach(side => {
                [0, 1].forEach(row => {
                    const n = d * 3 + side * 7 + row * 211;
                    const city = nearAirport(d) || random(Math.floor(d / 40) + 77) > 0.55; // manche Abschnitte sind Stadt
                    const roll = random(n + 9);
                    const kind = nearAirport(d) && roll > 0.9 ? 'hangar' : city ? (roll > 0.28 ? 'block' : 'house') : (roll > 0.8 ? 'block' : roll > 0.4 ? 'house' : 'tree');
                    const tall = nearAirport(d) ? 5.5 : city ? 4 : 2;
                    const small = kind === 'house' || kind === 'tree';
                    list.push({
                        way: d + random(n + 11) * 4,
                        lateral: 0,
                        w: kind === 'hangar' ? 3.4 + random(n + 2) * 2 : small ? 0.8 + random(n + 2) * 0.5 : 1.4 + random(n + 5) * 2.2,
                        h: kind === 'hangar' ? 0.9 + random(n + 3) * 0.5 : kind === 'house' ? 0.6 + random(n + 3) * 0.4 : kind === 'tree' ? 0.7 + random(n + 3) * 0.6 : 0.8 + random(n + 3) * tall,
                        kind, n, strip: true
                    });
                    const item = list[list.length - 1];
                    // immer neben der Bahn, nie darauf
                    item.lateral = side * (Math.max(4.4, 3.9 + item.w / 2) + row * 6 + random(n) * 5); // Sterne und Sprit liegen bis 2,8 neben der Bahn
                    if (item.way < 6 || item.way > LANDING_TO + 8) item.lateral = side * Math.max(Math.abs(item.lateral), 46 + item.w / 2); // room for the gates, the big terminal, the car park and the second runway
                });
            });
        }
        // Kontrollturm und Flughafengebäude
        FIELDS.forEach((f, i) => {
            const out = Math.sign(f.lat) || 1;
            list.push({ way: f.from + 10, lateral: f.lat + out * 9, w: 5, h: 1.3, kind: 'hangar', n: 870 + i });
            list.push({ way: f.from + 20, lateral: f.lat + out * 9.5, w: 6, h: 1.1, kind: 'hangar', n: 880 + i });
        });
        [[GATE_OUT + 12, 17], [LANDING_FROM - 4, 6.8], [GATE_IN + 12, -17]].concat(FIELDS.map(f => [f.from + 4, f.lat - (Math.sign(f.lat) || 1) * 7.5])).forEach(([way, lateral], i) => {
            list.push({ way, lateral, w: 0.9, h: 5.2, kind: 'tower', n: 900 + i });
        });
        // Terminals mit Fluggastbrücken an jedem Gate
        GATES.forEach((gate, i) => {
            list.push({ way: gate.way, lateral: gate.side * 11, w: 22, h: 2.2, kind: 'terminal', n: 950 + i });
            list.push({ way: gate.way - 1.2, lateral: gate.side * 7.3, w: 3, h: 0.9, kind: 'bridge', n: 980 + i });
        });
        // no city, houses or trees around the airports (only the airport's own buildings)
        for (let i = list.length - 1; i >= 0; i--) {
            const b = list[i];
            if (b.strip && (b.way < 200 || b.way > LANDING_FROM - 100)) list.splice(i, 1);
        }
        // the home airport is turned against the route: its buildings stay in the home frame, the city strip makes room for it
        list.forEach(b => { b.home = b.way > -160 && b.way < 100 && Math.abs(b.lateral) < 90; });
        if (!DELTA) return list;
        return list.filter(b => b.home || (() => { const [l, w] = rToH(b.lateral, b.way); return !(w > -160 && w < 100 && Math.abs(l) < 90); })());
    })();

    // Ein Gebäude von vorne zeichnen: Mitte x, Boden y, Breite und Höhe in Bildpunkten
    function building(b, x, base, w, h, lit, fade) {
        g.globalAlpha = fade;
        if (b.kind === 'tower') {
            g.fillStyle = '#cbd5e0';
            g.fillRect(x - w * 0.18, base - h, w * 0.36, h);
            g.fillStyle = '#2d3748';
            g.fillRect(x - w * 0.5, base - h - h * 0.12, w, h * 0.14);
            g.fillStyle = lit ? '#ffe08a' : '#63b3ed';
            g.fillRect(x - w * 0.42, base - h - h * 0.1, w * 0.84, h * 0.08);
        } else if (b.kind === 'terminal') {
            // lange Terminalhalle mit Glasband und geschwungenem weißem Dach
            g.fillStyle = '#e2e8f0';
            g.fillRect(x - w / 2, base - h * 0.72, w, h * 0.72);
            g.fillStyle = lit ? '#ffe08a' : '#7fd3f7';
            g.fillRect(x - w / 2, base - h * 0.62, w, h * 0.3);
            g.fillStyle = '#a0aec0';
            for (let i = 1; i < 8; i++) g.fillRect(x - w / 2 + w * i / 8 - 1, base - h * 0.62, 2, h * 0.3);
            [-0.25, 0.25].forEach(off => {
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.ellipse(x + w * off, base - h * 0.72, w * 0.25, h * 0.32, 0, Math.PI, 0);
                g.fill();
                g.strokeStyle = '#a0aec0';
                g.lineWidth = Math.max(1, w * 0.004);
                g.stroke();
            });
            g.fillStyle = '#e30613';
            g.fillRect(x - w / 2, base - h * 0.76, w, h * 0.05);
        } else if (b.kind === 'bridge') {
            g.fillStyle = '#cbd5e0';
            g.fillRect(x - w / 2, base - h, w, h);
            g.fillStyle = '#718096';
            g.fillRect(x - w / 2, base - h, w, h * 0.18);
            g.fillStyle = lit ? '#ffe08a' : '#63b3ed';
            for (let i = 0; i < 4; i++) g.fillRect(x - w / 2 + (i + 0.25) * w / 4, base - h * 0.7, w / 4 * 0.5, h * 0.3);
        } else if (b.kind === 'house') {
            g.fillStyle = ['#e8d5b0', '#d9a5a0', '#b8c9d9', '#f0e0a0'][b.n % 4 < 0 ? 0 : Math.abs(Math.floor(b.n)) % 4];
            g.fillRect(x - w / 2, base - h * 0.62, w, h * 0.62);
            shape([[x - w * 0.6, base - h * 0.62], [x, base - h], [x + w * 0.6, base - h * 0.62]], random(b.n + 3) > 0.5 ? '#a0522d' : '#7a3b2e');
            g.fillStyle = lit ? '#ffe08a' : '#4299e1';
            g.fillRect(x - w * 0.28, base - h * 0.5, w * 0.2, h * 0.2);
            g.fillRect(x + w * 0.08, base - h * 0.5, w * 0.2, h * 0.2);
        } else if (b.kind === 'tree') {
            g.fillStyle = '#6b4423';
            g.fillRect(x - w * 0.08, base - h * 0.4, w * 0.16, h * 0.4);
            oval(x, base - h * 0.65, w * 0.38, h * 0.35, lit ? '#1f5a35' : '#2f8a4c');
        } else if (b.kind === 'hangar') {
            g.fillStyle = '#8a97a8';
            g.fillRect(x - w / 2, base - h, w, h);
            g.fillStyle = '#5f6b7c';
            g.fillRect(x - w / 2, base - h, w, h * 0.16);
            g.fillStyle = '#3a4352';
            g.fillRect(x - w * 0.3, base - h * 0.65, w * 0.6, h * 0.65);
        } else {
            const shade = random(b.n + 7) > 0.5 ? '#8896ab' : '#9aa7bb';
            g.fillStyle = b.kind === 'terminal' ? '#e2e8f0' : (lit ? '#1f2740' : shade);
            g.fillRect(x - w / 2, base - h, w, h);
            const rows = Math.max(1, Math.floor(h / (w * 0.22 + 6)));
            const cols = Math.max(2, Math.floor(w / 14));
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    g.fillStyle = lit ? (random(b.n * 13 + r * 7 + c) > 0.4 ? '#ffe08a' : '#2a3350') : '#4299e1';
                    g.fillRect(x - w / 2 + (c + 0.2) * w / cols, base - h + (r + 0.25) * h / rows, w / cols * 0.6, h / rows * 0.5);
                }
            }
            if (b.kind === 'terminal') {
                g.fillStyle = '#c53030';
                g.fillRect(x - w / 2, base - h - h * 0.12, w, h * 0.12);
            }
        }
        g.globalAlpha = 1;
    }

    // --- Radar: von oben sieht man, wo Sterne, Sprit, Gewitter und die Landebahn liegen ---
    function drawRadar(W, H) {
        const w = 124, h = 150, x0 = W - w - 12, y0 = 108;
        const px = x0 + w / 2, py = y0 + h - 18, k = 0.55;
        const vp = viewPos(), hg = vp.gyaw, cg = Math.cos(hg), sg = Math.sin(hg);
        const P = (lat, way) => { const dl = lat - vp.lat, dw = way - vp.way; return [px + (dl * cg + dw * sg) * k, py - (-dl * sg + dw * cg) * k]; };
        g.fillStyle = 'rgba(8, 24, 22, 0.78)';
        g.fillRect(x0, y0, w, h);
        g.strokeStyle = '#38a169';
        g.lineWidth = 2;
        g.strokeRect(x0, y0, w, h);
        g.save();
        g.beginPath();
        g.rect(x0, y0, w, h);
        g.clip();
        // die Bahnen
        RUNWAYS.forEach(([a, b, lat = 0], i) => {
            const A = i === 0 ? hToR(lat, a) : [lat, a], B = i === 0 ? hToR(lat, b) : [lat, b]; // the home runway is turned
            const [x1, y1] = P(A[0], A[1]), [x2, y2] = P(B[0], B[1]);
            g.strokeStyle = '#8a96a6'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        });
        const dot = (item, color, size) => {
            const [x, y] = P(item.lat, item.way);
            if (y < y0 || y > y0 + h) return;
            g.fillStyle = color;
            g.beginPath();
            g.arc(x, y, size, 0, 2 * Math.PI);
            g.fill();
        };
        const planeHeight = 0.35 + flight.alt * 4;
        scenery.forEach(b => {
            const bp = b.home ? hToR(b.lateral, b.way) : [b.lateral, b.way];
            const [x, y] = P(bp[0], bp[1]);
            if (b.h + 0.1 <= planeHeight || y < y0 - 8 || y > y0 + h + 8) return;
            g.fillStyle = 'rgba(229, 62, 62, 0.75)';
            g.fillRect(x - 1.5, y - 1.5, 3, 3);
        });
        radarAirports().forEach(a => {
            let [x, y] = P(a.lat, a.way);
            x = Math.max(x0 + 30, Math.min(x0 + w - 30, x)); y = Math.max(y0 + 10, Math.min(y0 + h - 4, y));
            g.fillStyle = a.main ? '#ffd43b' : '#9ae6b4'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center';
            g.fillText(a.name + ' ' + a.hdg, x, y);
        });
        stars.forEach(item => { if (!item.taken) dot(item, '#ffd43b', 3); });
        tanks.forEach(item => { if (!item.taken) dot(item, '#4aa8ff', 4.5); });
        storms.forEach(item => dot(item, '#b794f4', 6));
        if (flight.traffic) dot({ way: LANDING_FROM + 10, lat: 0 }, '#ff4d4d', 7);
        g.restore();
        // das eigene Flugzeug in der Mitte
        g.fillStyle = '#fff';
        g.beginPath();
        g.moveTo(px, py - 8);
        g.lineTo(px + 6, py + 6);
        g.lineTo(px, py + 3);
        g.lineTo(px - 6, py + 6);
        g.closePath();
        g.fill();
        text('RADAR', x0 + w / 2, y0 + h - 5, 10, '#9ae6b4', 90);
    }

    // --- Der Blick aus dem Cockpit: Fenster mit Landschaft, Armaturenbrett mit Anzeigen und Lampen ---
    function drawCockpit(time, W, H, L, night, dark, size, unit, stormSee, shakeNow) {
        const { way, alt } = flight;
        const horizon = H * 0.3 + flight.climb / SINK_K * H * 0.22;
        const P = H * 0.55;                 // wie stark die Perspektive wirkt
        const camH = 0.35 + alt * 4;        // Augenhöhe über dem Boden
        const yAt = (z, height) => horizon + (camH - height) * P / z;
        const xAt = (lateral, z) => W / 2 + (lateral - flight.lat) * P / z;
        const lit = L.lit;

        if (!use3d) {
        g.save();
        g.translate(Math.sin(time / 23) * shakeNow, Math.cos(time / 17) * shakeNow);
        // in der Kurve neigt sich die Welt
        g.translate(W / 2, H * 0.4);
        g.rotate(-flight.roll);
        g.translate(-W / 2, -H * 0.4);

        // Himmel
        const sky = g.createLinearGradient(0, 0, 0, Math.max(10, horizon));
        sky.addColorStop(0, L.sky[0]);
        sky.addColorStop(1, L.sky[1]);
        g.fillStyle = sky;
        g.fillRect(-W, -H, 3 * W, Math.max(10, horizon) + H + 2);
        const space = Math.max(0, Math.min(1, (alt - 1) / 5));
        if (space > 0) {
            g.fillStyle = `rgba(2, 4, 15, ${space * 0.9})`;
            g.fillRect(-W, -H, 3 * W, Math.max(10, horizon) + H + 2);
            g.fillStyle = '#fff';
            for (let i = 0; i < 70; i++) { g.globalAlpha = space * (0.4 + 0.6 * Math.abs(Math.sin(time / 500 + i))); g.fillRect(random(i + 7) * W, random(i + 120) * Math.max(10, horizon), 2, 2); }
            g.globalAlpha = 1;
        }
        if (night) {
            for (let i = 0; i < 60; i++) {
                g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time / 600 + i));
                g.fillStyle = '#fff';
                g.fillRect(random(i) * W, random(i + 90) * Math.max(10, horizon), 2, 2);
            }
            g.globalAlpha = 1;
        }
        const sunTop = Math.max(30, horizon * L.sunY * 1.6);
        if (night) moon(W * 0.72, sunTop, 34 * size, L.sun);
        else oval(W * 0.72, sunTop, 34 * size, 34 * size, L.sun);
        // Wolken
        for (let i = 0; i < 7; i++) {
            const x = (((random(i + 20) * (W + 300) - way * unit * 0.05 - flight.lat * 20 - time * 0.01) % (W + 300)) + (W + 300)) % (W + 300) - 150;
            const y = Math.max(20, horizon * (0.25 + random(i + 40) * 0.6));
            const c = (22 + random(i + 60) * 20) * size;
            g.globalAlpha = L.cloudAlpha;
            oval(x, y, c * 1.6, c * 0.6, L.cloud);
            oval(x - c * 0.5, y - c * 0.3, c * 0.8, c * 0.55, L.cloud);
            g.globalAlpha = 1;
        }
        // ferne Berge
        for (let i = -1; i < 7; i++) {
            const shift = (way * unit * 0.03 + flight.lat * 25);
            const x = i * W / 5 - shift % (W / 5);
            const n = i + Math.floor(shift / (W / 5));
            shape([[x - W * 0.17, horizon + 2], [x, horizon - (30 + random(n) * 50) * size], [x + W * 0.17, horizon + 2]], L.hill);
        }
        // eine ferne Stadt am Horizont
        for (let i = -2; i < 40; i++) {
            const n = i + Math.floor(flight.lat * 0.4);
            const x = i * W / 28 - (flight.lat * 14) % (W / 28);
            const tall = (8 + random(n + 300) * 34) * size;
            g.fillStyle = L.houses[i % 2 ? 0 : 1];
            g.fillRect(x, horizon - tall + 2, W / 36, tall);
        }

        // Boden mit Feldern
        g.fillStyle = L.ground;
        g.fillRect(-W, horizon, 3 * W, 2 * H);
        const step = 4;
        for (let k = 0; k < 40; k++) {
            const d = Math.floor(way / step) * step + k * step;
            if (Math.round(d / step) % 2) continue;
            const z1 = Math.max(0.35, d - way), z2 = d + step - way;
            if (z2 <= 0.35) continue;
            const y1 = yAt(z1, 0), y2 = yAt(z2, 0);
            g.fillStyle = dark ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 255, 255, 0.09)';
            g.fillRect(-W, y2, 3 * W, y1 - y2);
        }
        const haze = g.createLinearGradient(0, horizon, 0, horizon + 70);
        haze.addColorStop(0, L.sky[1]);
        haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.globalAlpha = 0.55;
        g.fillStyle = haze;
        g.fillRect(-W, horizon, 3 * W, 70);
        g.globalAlpha = 1;

        // Start- und Landebahn
        RUNWAYS.forEach(([a, b, lat = 0]) => {
            const z1 = Math.max(0.35, a - way), z2 = Math.min(70, b - way);
            if (z2 <= z1) return;
            const y1 = yAt(z1, 0), y2 = yAt(z2, 0), w1 = 1.5 * P / z1, w2 = 1.5 * P / z2;
            const c1 = xAt(lat, z1), c2 = xAt(lat, z2);
            shape([[c1 - w1, y1], [c1 + w1, y1], [c2 + w2, y2], [c2 - w2, y2]], '#4a5568');
            for (let d = Math.ceil(Math.max(a, way) / 3) * 3; d < b && d - way < 70; d += 3) {
                const za = Math.max(0.35, d - way), zb = d + 1.4 - way;
                if (zb <= 0.35) continue;
                const ya = yAt(za, 0), yb = yAt(zb, 0), wa = 0.07 * P / za, wb = 0.07 * P / zb;
                const ca = xAt(lat, za), cb = xAt(lat, zb);
                shape([[ca - wa, ya], [ca + wa, ya], [cb + wb, yb], [cb - wb, yb]], '#fff');
            }
            if (dark) {
                for (let d = Math.ceil(Math.max(a, way) / 4) * 4; d < b && d - way < 70; d += 4) {
                    const z = d - way;
                    if (z <= 0.4) continue;
                    const on = night ? Math.sin(time / 300 - d) > -0.5 : true;
                    const r = Math.max(1.2, 0.16 * P / z);
                    [-1.6, 1.6].forEach(side => oval(xAt(side, z), yAt(z, 0.05), r, r, on ? '#ffe08a' : '#7a6a30'));
                }
            }
        });

        // Vorfeld an jedem Gate, Rollwege mit gelber Linie
        const lane = (d1, d2, half, color, latF) => {
            const z1 = Math.max(0.35, d1 - way), z2 = d2 - way;
            if (z2 <= 0.35 || z1 > 70) return;
            const y1 = yAt(z1, 0), y2 = yAt(z2, 0), w1 = half * P / z1, w2 = half * P / z2;
            const c1 = xAt(latF(d1), z1), c2 = xAt(latF(d2), z2);
            shape([[c1 - w1, y1], [c1 + w1, y1], [c2 + w2, y2], [c2 - w2, y2]], color);
        };
        GATES.forEach(gate => {
            if (gate.way - way > 75 || gate.way + 6 - way < 0.4) return;
            const lat = gate.side * GATE_LAT;
            lane(gate.way - 6, gate.way + 5, 2.7, '#6b7686', () => lat);
            lane(gate.way - 0.1, gate.way + 0.1, 0.1, '#ecc94b', () => lat);
        });
        // die zweite, parallele Bahn (links und rechts neben dem Flughafen)
        [[-130, 140, 22], [LANDING_FROM - 70, LANDING_TO + 70, -22]].forEach(([a, b, lat]) => {
            for (let d = Math.max(a, Math.floor(way)); d < b && d - way < 70; d += 1) {
                lane(d, d + 1, 1.6, '#4a5568', () => lat);
                if (d % 4 === 0) lane(d, d + 2, 0.08, '#ffffff', () => lat);
            }
        });
        TAXIWAYS.forEach(([a, b]) => {
            for (let d = Math.max(a, Math.floor(way)); d < b && d - way < 70; d += 1) {
                lane(d, d + 1, 0.8, '#5b6572', pathLat);
                if (d % 2 === 0) lane(d, d + 0.8, 0.05, '#ecc94b', pathLat);
            }
        });
        // andere Flugzeuge (von hinten) und das Flugzeug auf der Bahn
        const rearPlane = (x, y, k, color) => {
            const parts = String(color).split('|');
            shape([[x - 0.15 * k, y - 1.3 * k], [x, y - 2.3 * k], [x + 0.15 * k, y - 1.3 * k]], parts[2] || '#c53030');
            oval(x, y - 0.9 * k, 0.45 * k, 0.9 * k, parts[0] || '#f7fafc');
            g.fillStyle = parts[0] || '#f7fafc';
            g.fillRect(x - 2.6 * k, y - 0.95 * k, 5.2 * k, 0.32 * k);
            [-1.5, 1.5].forEach(side => oval(x + side * k, y - 0.55 * k, 0.28 * k, 0.28 * k, '#4a5568'));
        };
        const others = ambient.filter(a => a.mode !== 'gone').map(a => ({ way: a.way, lat: a.lat, alt: a.alt, color: a.color }));
        if (flight.traffic) others.push({ way: LANDING_FROM + 10, lat: 0, alt: 0, color: window.flightColors.camo });
        others.sort((a, b) => b.way - a.way).forEach(o => {
            const z = o.way - way;
            if (z < 0.8 || z > 80) return;
            const k = P / z;
            rearPlane(xAt(o.lat, z), yAt(z, 0) - o.alt * 4 * k, k, o.color);
        });
        // Bodenpersonal und Fahrzeuge am Gate
        const crew = [];
        const crewAt = (w, lat, icon) => crew.push({ way: w, lat, icon });
        if (!flight.airborne && (flight.leg === 'service' || flight.leg === 'push')) {
            crewAt(GATE_OUT + 4, -GATE_LAT - 2.6, '🚚'); crewAt(GATE_OUT + 7, -GATE_LAT + 2.6, '🧳'); crewAt(GATE_OUT + 10, -GATE_LAT - 2.6, '🚐');
            crewAt(GATE_OUT + 12, -GATE_LAT + 1, '🧑‍🏭');
            if (flight.leg === 'push') crewAt(flight.way + 3 * Math.cos(flight.gyaw || 0), flight.lat - 3 * Math.sin(flight.gyaw || 0), '🚜');
        }
        if (flight.arrived) { crewAt(GATE_IN + 3, GATE_LAT - 2.6, '🚚'); crewAt(GATE_IN + 6, GATE_LAT + 2.6, '🧳'); crewAt(GATE_IN + 9, GATE_LAT - 2.6, '🚐'); }
        ambient.forEach(a => { if (a.mode === 'park') crewAt(a.way + 2.5, a.lat - Math.sign(a.lat) * 3.4, a.way % 16 === 0 ? '🧳' : '🚚'); });
        crew.sort((a, b) => b.way - a.way).forEach(c => {
            const z = c.way - way;
            if (z < 1.2 || z > 45) return;
            const k = P / z;
            text(c.icon, xAt(c.lat, z), yAt(z, 0) - 0.6 * k, Math.min(150, 1.5 * k), '#fff');
        });

        // Gebäude rund um die Flughäfen (von weit nach nah)
        scenery.filter(b => b.way - way > 0.8 && b.way - way < 85)
            .sort((a, b) => b.way - a.way)
            .forEach(b => {
                const z = b.way - way;
                const scale = P / z;
                building(b, xAt(b.lateral, z), yAt(z, 0), b.w * scale, b.h * scale, lit, Math.min(1, (85 - z) / 25));
            });

        // Sterne, Sprit und Gewitter kommen auf einen zu
        const things = [];
        stars.forEach(item => { if (!item.taken) things.push({ item, icon: '⭐', k: 1 }); });
        tanks.forEach(item => { if (!item.taken) things.push({ item, icon: '⛽', k: 1.1 }); });
        storms.forEach(item => things.push({ item, icon: '⛈️', k: 2, storm: true }));
        things.filter(t => t.item.way - way > 0.5 && t.item.way - way < 46)
            .sort((a, b) => b.item.way - a.item.way)
            .forEach(({ item, icon, k, storm }) => {
                const z = item.way - way;
                const see = storm ? stormSee(item) : 1;
                if (see <= 0.02) return;
                g.globalAlpha = see * Math.min(1, (46 - z) / 10);
                text(icon, xAt(item.lat, z), horizon + (alt - item.alt) * 4 * P / z, Math.min(170, 640 * k / (z + 5)) * Math.max(0.6, size), '#fff');
                g.globalAlpha = 1;
            });

        // Rauch auf der Scheibe bei Feuer
        if (flight.fire || flight.crashed) {
            for (let i = 0; i < 8; i++) {
                const age = (time / 700 + i / 8) % 1;
                g.globalAlpha = (1 - age) * 0.45;
                oval(W * (0.2 + random(i) * 0.6), H * (0.5 - age * 0.35), (30 + age * 70) * size, (24 + age * 50) * size, '#2d3748');
            }
            g.globalAlpha = 1;
        }
        g.restore();
        }
        if (use3d) return; // im 3D-Cockpit sind Armaturenbrett und Anzeigen echte 3D-Teile

        // --- Rahmen und Armaturenbrett ---
        const frame = '#141a24';
        shape([[0, 0], [W, 0], [W, H * 0.045], [0, H * 0.045]], frame);
        shape([[0, 0], [W * 0.1, 0], [W * 0.03, H * 0.66], [0, H * 0.66]], frame);
        shape([[W, 0], [W * 0.9, 0], [W * 0.97, H * 0.66], [W, H * 0.66]], frame);
        const dash = g.createLinearGradient(0, H * 0.58, 0, H);
        dash.addColorStop(0, '#2a3547');
        dash.addColorStop(1, '#0d1118');
        shape([[0, H * 0.67], [W * 0.16, H * 0.6], [W * 0.84, H * 0.6], [W, H * 0.67], [W, H], [0, H]], dash);
        shape([[W * 0.1, H * 0.6], [W * 0.9, H * 0.6], [W * 0.94, H * 0.575], [W * 0.06, H * 0.575]], '#0b0f17');
        g.strokeStyle = '#3a4a63';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, H * 0.67);
        g.lineTo(W * 0.16, H * 0.6);
        g.lineTo(W * 0.84, H * 0.6);
        g.lineTo(W, H * 0.67);
        g.stroke();

        // runde Anzeigen
        const R = Math.min(H * 0.085, W * 0.075), cy = H * 0.72;
        const xs = [-1.5, -0.5, 0.5, 1.5].map(n => W / 2 + n * R * 2.35);
        const dial = (cx, title, value, ticks, readout) => {
            oval(cx, cy, R + 5, R + 5, '#4a5568');
            oval(cx, cy, R, R, '#0b0f17');
            for (let t = 0; t <= ticks; t++) {
                const a = (135 + 270 * t / ticks) * Math.PI / 180;
                g.strokeStyle = '#cbd5e0';
                g.lineWidth = t % 5 === 0 ? 2.2 : 1.2;
                g.beginPath();
                g.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78);
                g.lineTo(cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93);
                g.stroke();
            }
            const a = (135 + 270 * Math.max(0, Math.min(1, value))) * Math.PI / 180;
            g.strokeStyle = '#ed8936';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(cx, cy);
            g.lineTo(cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82);
            g.stroke();
            oval(cx, cy, 4, 4, '#e2e8f0');
            text(title, cx, cy + R * 0.42, Math.max(9, R * 0.19), '#9ae6b4', R * 1.5);
            text(readout, cx, cy - R * 0.38, Math.max(10, R * 0.21), '#fff', R * 1.5);
        };
        dial(xs[0], 'SPEED', flight.speed * model.speed / 1.25, 10, `${Math.round(flight.speed * 850 * model.speed)}`);
        // künstlicher Horizont: zeigt, ob die Nase hoch oder runter zeigt und wie schräg man liegt
        oval(xs[1], cy, R + 5, R + 5, '#4a5568');
        g.save();
        g.beginPath();
        g.arc(xs[1], cy, R, 0, 2 * Math.PI);
        g.clip();
        g.translate(xs[1], cy);
        g.rotate(-flight.roll * 1.6);
        const tilt = flight.climb / SINK_K * R * 1.8;
        g.fillStyle = '#3b82c4';
        g.fillRect(-2 * R, -3 * R + tilt, 4 * R, 3 * R);
        g.fillStyle = '#8a5a2b';
        g.fillRect(-2 * R, tilt, 4 * R, 3 * R);
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-2 * R, tilt);
        g.lineTo(2 * R, tilt);
        g.stroke();
        g.restore();
        g.strokeStyle = '#ffd43b';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(xs[1] - R * 0.6, cy);
        g.lineTo(xs[1] - R * 0.2, cy);
        g.lineTo(xs[1], cy + R * 0.14);
        g.lineTo(xs[1] + R * 0.2, cy);
        g.lineTo(xs[1] + R * 0.6, cy);
        g.stroke();
        text('LAGE', xs[1], cy + R * 0.72, Math.max(9, R * 0.19), '#9ae6b4', R * 1.5);
        dial(xs[2], 'ALT', alt % 1, 10, `${feet(alt)} ft`);
        dial(xs[3], 'FUEL', flight.fuel, 4, `${Math.round(flight.fuel * 100)} %`);
        text('E', xs[3] - R * 0.6, cy + R * 0.7, Math.max(9, R * 0.2), '#fc8181', 20);
        text('F', xs[3] + R * 0.6, cy + R * 0.7, Math.max(9, R * 0.2), '#9ae6b4', 20);

        // Warnlampen
        const lamp = (x, y, name, color, on) => {
            oval(x, y, R * 0.2, R * 0.2, on ? color : '#2d3748');
            if (on) { g.globalAlpha = 0.35; oval(x, y, R * 0.34, R * 0.34, color); g.globalAlpha = 1; }
            text(name, x, y + R * 0.38, Math.max(8, R * 0.16), on ? '#fff' : '#718096', R * 1.1);
        };
        const lampY = cy + R * 1.5;
        const blink = Math.sin(time / 140) > 0;
        const lamps = [
            ['FIRE', '#ff3b3b', flight.fire && blink],
            ['FUEL', '#ffb020', (flight.fuel < 0.2 || flight.dry) && blink],
            ['GEAR', '#3bff6b', alt < 0.25],
            ['AUTOPILOT', '#4aa8ff', flight.auto],
            ['WARNING', '#ffb020', flight.fire || flight.dry || flight.hintTime > 0 && flight.shake > 0.3]
        ];
        lamps.forEach(([name, color, on], i) => lamp(W / 2 + (i - 2) * R * 1.3, lampY, name, color, on));

        // Schalter links und Gashebel rechts (wenn Platz ist)
        if (W > 700) {
            const panelX = W / 2 - 4.6 * R, panelW = Math.max(60, W / 2 - 3.6 * R - 30);
            const left = Math.max(26, panelX - panelW * 0.5);
            const switches = [['PUMP', true], ['LIGHT', dark], ['ENGINE 1', !flight.dry], ['ENGINE 2', !flight.dry && model.engines.length > 1], ['AUTO', flight.auto], ['FIRE', flight.fire]];
            switches.forEach(([name, on], i) => {
                const col = i % 3, row = Math.floor(i / 3);
                const x = left + col * Math.min(54, panelW / 3 + 6), y = cy - R * 0.5 + row * R * 1.1;
                g.fillStyle = '#0b0f17';
                g.fillRect(x - 9, y - 12, 18, 26);
                g.strokeStyle = on ? '#e2e8f0' : '#718096';
                g.lineWidth = 4;
                g.beginPath();
                g.moveTo(x, y + 1);
                g.lineTo(x, on ? y - 10 : y + 12);
                g.stroke();
                oval(x, on ? y - 10 : y + 12, 4, 4, on ? '#ed8936' : '#a0aec0');
                text(name, x, y + 26, 9, '#9ae6b4', 52);
            });
            const rightX = W / 2 + 5.4 * R;
            if (rightX + 60 < W) [0, 1].forEach(n => {
                const x = rightX + n * 34, top = cy - R * 0.9, len = R * 1.7;
                g.fillStyle = '#0b0f17';
                g.fillRect(x - 5, top, 10, len);
                const power = flight.dry ? 0 : flight.speed;
                const knobY = top + len * (1 - Math.max(0.05, power));
                g.fillStyle = '#e53e3e';
                g.fillRect(x - 13, knobY - 8, 26, 16);
                g.fillStyle = '#fff';
                g.fillRect(x - 13, knobY - 1, 26, 2);
            });
            if (rightX + 60 < W) text('THRUST', rightX + 17, cy + R * 1.15, 10, '#9ae6b4', 80);
        }

        // Sterne und Fahrgäste
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(10, 52, 190, 56);
        text(`👥 ${flight.pax}  ${moodFace()} ${Math.max(0, Math.round(flight.mood))} %`, 20, 94, 15, '#fff', 170, 'left');

        // Explosion beim Absturz: Blitz über das ganze Fenster
        if (flight.crashed && flight.crashTime < 1.6) {
            g.fillStyle = `rgba(255, 190, 80, ${Math.max(0, 0.9 - flight.crashTime * 0.6)})`;
            g.fillRect(0, 0, W, H);
        } else if (flight.crashed) {
            g.fillStyle = 'rgba(20, 8, 8, 0.7)';
            g.fillRect(0, 0, W, H);
        }
    }

    function draw(time) {
        const W = window.innerWidth, H = window.innerHeight;
        const ratio = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
            canvas.width = Math.round(W * ratio);
            canvas.height = Math.round(H * ratio);
        }
        g.setTransform(ratio, 0, 0, ratio, 0, 0);

        const L = look();
        const night = lvl().look === 'night';
        const dark = lvl().look !== 'day';
        const size = Math.max(0.5, Math.min(W / 560, H / 480, 1.2));
        const unit = Math.max(34, W * 0.08); // Bildpunkte pro Streckeneinheit
        const way = flight.way, realAlt = flight.alt;
        const alt = realAlt < 1 ? realAlt : 1 + (realAlt - 1) * 0.04; // ganz oben bleibt das Flugzeug im Bild
        const moved = way * unit;
        const base = H * 0.76;
        const ground = base + alt * H * 0.15; // die Erde sinkt beim Steigen
        const planeX = W * 0.34;
        const planeSize = size * model.scale;
        const heightOf = value => base - 56 * planeSize - value * H * 0.4;
        const planeY = heightOf(alt);
        const screen = point => planeX + (point - way) * unit;

        const flash = night ? Math.max(0, Math.sin(time / 700) * Math.sin(time / 1300) - 0.75) * 4 : 1;
        // wie gut man ein Gewitter sieht (nachts erst kurz vorher, außer bei einem Blitz)
        const stormSee = storm => {
            if (!lvl().hidden) return 1;
            const ahead = storm.way - way;
            return Math.max(Math.min(1, flash), ahead < 0 ? Math.max(0, 1 + ahead / 4) : Math.max(0, Math.min(1, 1 - (ahead - 9) / 4)));
        };
        const shakeNow = calm ? 0 : flight.shake * 9;
        if (use3d) {
            g.clearRect(0, 0, W, H);
            try {
                s3.frame({ pivot, vpos: viewPos(), hToR, fog: !!flight.fog, ils: ilsInfo(), flight, view, time, W, H, stars, tanks, storms, ambient, model, plane, paint, L, lookName: lvl().look, shake: calm ? 0 : flight.shake, stormSee, ramp: night ? Math.max(0, flash) : 0, atcText: atcText.textContent, apSet, rank, glance: glance ? 1 : 0, look: freeLook, levelName: lvl().name, route: myHeading(), alarm: flight.alarm || '', airports: radarAirports(), cabin: { z: cabinWalk.z, rows: cabinRows(), moving: cabinWalk.moving }, announceAt });
            } catch (e) {
                use3d = false; // geht 3D nicht, zeichnet das Spiel wieder in 2D
                if (s3) { s3.dispose(); s3 = null; }
            }
        }
        if (view === 'cockpit') {
            drawCockpit(time, W, H, L, night, dark, size, unit, stormSee, shakeNow);
        } else if (!use3d) {
            const sky = g.createLinearGradient(0, 0, 0, H);
            sky.addColorStop(0, alt > 0.5 ? L.sky[2] : L.sky[0]);
            sky.addColorStop(1, L.sky[1]);
            g.fillStyle = sky;
            g.fillRect(0, 0, W, H);
            // ganz oben wird es schwarz wie im Weltraum
            const space = Math.max(0, Math.min(1, (realAlt - 1) / 5));
            if (space > 0) {
                g.fillStyle = `rgba(2, 4, 15, ${space * 0.95})`;
                g.fillRect(0, 0, W, H);
                g.fillStyle = '#fff';
                for (let i = 0; i < 80; i++) { g.globalAlpha = space * (0.4 + 0.6 * Math.abs(Math.sin(time / 500 + i))); g.fillRect(random(i + 7) * W, random(i + 120) * H * 0.7, 2, 2); }
                g.globalAlpha = 1;
            }

            // Sterne am Nachthimmel
            if (night) {
                for (let i = 0; i < 70; i++) {
                    g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time / 600 + i));
                    g.fillStyle = '#fff';
                    g.fillRect(random(i) * W, random(i + 90) * H * 0.62, 2, 2);
                }
                g.globalAlpha = 1;
            }
            const sunY = H * L.sunY + alt * H * 0.1;
            if (night) moon(W * 0.83, sunY, 38 * size, L.sun); else oval(W * 0.83, sunY, 38 * size, 38 * size, L.sun);

            // Wolken (hinter Bergen, Häusern und Flugzeug)
            for (let i = 0; i < 12; i++) {
                const far = 0.15 + random(i) * 0.4;
                const span = W + 400;
                const x = (((random(i + 20) * span - moved * far - time * 0.02) % span) + span) % span - 200;
                const y = H * (0.08 + random(i + 40) * 0.5) + alt * H * 0.1;
                const c = (18 + random(i + 60) * 22) * size;
                g.globalAlpha = L.cloudAlpha;
                oval(x, y, c * 1.6, c * 0.7, L.cloud);
                oval(x - c * 0.4, y - c * 0.4, c * 0.8, c * 0.7, L.cloud);
                oval(x + c * 0.6, y - c * 0.2, c * 0.7, c * 0.55, L.cloud);
                g.globalAlpha = 1;
            }

            // Berge und Häuser ziehen langsamer vorbei als der Boden
            const hill = 260 * size;
            for (let i = -1; i < W / hill + 2; i++) {
                const n = i + Math.floor(moved * 0.15 / hill);
                const x = i * hill - (moved * 0.15) % hill;
                shape([[x - 190 * size, ground], [x, ground - (110 + random(n) * 90) * size], [x + 190 * size, ground]], L.hill);
            }
            const gap = 90 * size;
            for (let i = -1; i < W / gap + 1; i++) {
                const n = i + Math.floor(moved * 0.4 / gap);
                const tall = (30 + random(n) * 70) * size;
                const left = i * gap - (moved * 0.4) % gap;
                g.fillStyle = random(n + 7) > 0.5 ? L.houses[0] : L.houses[1];
                g.fillRect(left, ground - tall, gap * 0.6, tall);
                if (L.lit) {
                    // erleuchtete Fenster
                    for (let row = 0; row < Math.floor(tall / (14 * size)); row++) {
                        for (let col = 0; col < 3; col++) {
                            if (random(n * 17 + row * 5 + col) > 0.45) {
                                g.fillStyle = '#ffe08a';
                                g.fillRect(left + (6 + col * 16) * size, ground - tall + (6 + row * 14) * size, 8 * size, 7 * size);
                            }
                        }
                    }
                }
            }

            // eine weitere Reihe Hochhäuser in der Ferne und nahe Häuser mit Bäumen
            for (let i = -1; i < W / (62 * size) + 2; i++) {
                const par = 0.25, g2 = 62 * size;
                const n = i + Math.floor(moved * par / g2) + 500;
                const x = i * g2 - (moved * par) % g2 + g2 * 0.5;
                g.globalAlpha = 0.75;
                building({ kind: 'block', n }, x, ground, g2 * 0.7, (60 + random(n) * 150) * size, L.lit, 1);
                g.globalAlpha = 1;
            }
            for (let i = -1; i < W / (48 * size) + 2; i++) {
                const par = 0.7, g3 = 48 * size;
                const n = i + Math.floor(moved * par / g3) + 900;
                const x = i * g3 - (moved * par) % g3 + g3 * 0.5;
                const r = random(n);
                const kind = r > 0.55 ? 'tree' : r > 0.2 ? 'house' : 'block';
                const wide = kind === 'block' ? 0.9 : kind === 'house' ? 0.85 : 0.6;
                const tall = kind === 'block' ? 80 + random(n + 1) * 90 : kind === 'house' ? 36 : 40 + random(n + 2) * 26;
                building({ kind, n }, x, ground, g3 * wide, tall * size, L.lit, 1);
            }

            g.fillStyle = L.ground;
            g.fillRect(0, ground, W, H - ground);
            // viele Gebäude rund um die Flughäfen
            [GATE_OUT + 4, GATE_IN - 4].forEach(center => {
                for (let k = -8; k <= 8; k++) {
                    const n = k * 5 + center;
                    const x = screen(center + k * 1.2 + 0.6);
                    if (x < -160 || x > W + 160) continue;
                    const kind = k === 3 ? 'tower' : random(n + 4) > 0.8 ? 'hangar' : 'block';
                    const w = (kind === 'hangar' ? 1.6 : kind === 'tower' ? 0.7 : 0.8 + random(n + 2) * 0.3) * unit;
                    const h = (kind === 'hangar' ? 55 : kind === 'tower' ? 230 : 70 + random(n + 3) * 190) * size;
                    building({ kind, n }, x, ground, w, h, L.lit, 1);
                }
            });
            [-88, -64, -40, -16].forEach(w => { const x = screen(w + 4) + 40 * size; if (x > -200 && x < W + 200) terminal(x, ground, from, 100 * size); });
            [GATE_IN, GATE_IN + 24, GATE_IN + 48].forEach(w => { const x = screen(w + 4) + 40 * size; if (x > -200 && x < W + 200) terminal(x, ground, to, 100 * size); });

            // Startbahn und Landebahn (am Abend und nachts mit Lichtern)
            // Rollwege zu den Gates
            TAXIWAYS.forEach(([a, b]) => {
                const left = screen(a), width = (b - a) * unit;
                if (left > W || left + width < 0) return;
                g.fillStyle = '#5b6572';
                g.fillRect(left, ground + 16 * size, width, 30 * size);
                g.fillStyle = '#ecc94b';
                for (let d = 0; d < width - 24; d += 48) g.fillRect(left + d, ground + 30 * size, 24, 3 * size);
            });
            RUNWAYS.forEach(([a, b]) => {
                const left = screen(a), width = (b - a) * unit;
                if (left > W || left + width < 0) return;
                g.fillStyle = '#4a5568';
                g.fillRect(left, ground + 8, width, 46 * size);
                g.fillStyle = '#fff';
                for (let d = 0; d < width - 40; d += 80) g.fillRect(left + d, ground + 8 + 21 * size, 40, 4 * size);
                if (dark) {
                    for (let d = 0; d < width; d += 40) {
                        const on = night ? Math.sin(time / 300 - d / 90) > -0.5 : true;
                        oval(left + d, ground + 8, 3.5 * size, 3.5 * size, on ? '#ffe08a' : '#7a6a30');
                        oval(left + d, ground + 54 * size, 3.5 * size, 3.5 * size, on ? '#ffe08a' : '#7a6a30');
                    }
                }
            });

            // was in deiner Spur liegt, leuchtet; was seitlich liegt, ist blass (siehe auch das Radar)
            const lane = item => (Math.abs(item.lat - flight.lat) < 1.1 ? 1 : 0.3);
            stars.forEach(star => {
                if (star.taken) return;
                g.globalAlpha = lane(star);
                text('⭐', screen(star.way), heightOf(star.alt), 34 * size, '#ffd43b');
                g.globalAlpha = 1;
            });
            tanks.forEach(tank => {
                if (tank.taken) return;
                g.globalAlpha = lane(tank);
                text('⛽', screen(tank.way), heightOf(tank.alt), 38 * size, '#fff');
                g.globalAlpha = 1;
            });
            storms.forEach(storm => {
                const see = stormSee(storm);
                if (see <= 0.02) return;
                g.globalAlpha = see * (Math.abs(storm.lat - flight.lat) < 1.3 ? 1 : 0.3);
                text('⛈️', screen(storm.way), heightOf(storm.alt), 62 * size, '#4a5568');
                g.globalAlpha = 1;
            });
            if (night && flash > 0.3) {
                g.fillStyle = `rgba(255, 255, 255, ${Math.min(0.18, flash * 0.1)})`;
                g.fillRect(0, 0, W, H);
            }

            // Staub beim Rollen
            if (alt < 0.03 && flight.speed > 0.25 && !flight.crashed) {
                for (let i = 0; i < 9; i++) {
                    const age = (time / 350 + i / 9) % 1;
                    g.globalAlpha = (1 - age) * (flight.landed ? 0.8 : 0.35);
                    oval(planeX - (30 + age * 170) * planeSize, planeY + 52 * planeSize - age * 25 * planeSize, (6 + age * 20) * planeSize, (5 + age * 13) * planeSize, '#edf2f7');
                }
                g.globalAlpha = 1;
            }

            // andere Flugzeuge: geparkt, rollend, startend
            ambient.forEach(a => {
                if (a.mode === 'gone') return;
                const x = screen(a.way);
                if (x < -260 || x > W + 260) return;
                const back = Math.abs(a.lat) > 2;
                const zoom = size * (back ? 0.62 : 0.8);
                g.save();
                g.translate(x, base - 56 * zoom - a.alt * H * 0.4 - (back ? 16 * size : 0));
                g.rotate(a.alt > 0 ? -0.25 : 0);
                window.drawFlightPlane(g, { model: 'jet', color: a.color, letter: '', airline: a.name.split(' ')[0], zoom, time, gear: a.alt > 0.02 ? 0 : 1 });
                g.restore();
            });

            // Fluggastbrücke mit Passagieren am Start- und am Zielgate
            const bridgeAt = (gateWay, length, dir) => {
                const doorX = screen(gateWay) + 96 * planeSize, doorY = base - 56 * planeSize + 4 * planeSize;
                const len = 190 * size * length;
                if (len < 8) return;
                g.fillStyle = '#cbd5e0';
                g.fillRect(doorX, doorY - 14 * size, len, 28 * size);
                g.fillStyle = '#718096';
                g.fillRect(doorX, doorY - 14 * size, len, 5 * size);
                g.fillStyle = '#63b3ed';
                for (let i = 0; i < len - 20; i += 26 * size) g.fillRect(doorX + 8 + i, doorY - 4 * size, 14 * size, 9 * size);
                if (length > 0.95) for (let i = 0; i < 3; i++) {
                    const t = (time / 1500 + i / 3) % 1;
                    text('🚶', doorX + len * (dir > 0 ? 1 - t : t), doorY + 6 * size, 22 * size, '#fff');
                }
            };
            if (!flight.airborne && !flight.landed && (flight.leg === 'service' || flight.leg === 'push')) bridgeAt(GATE_OUT, flight.leg === 'service' ? 1 : Math.max(0, 1 - flight.legTime / 1.2), 1);
            if (flight.arrived) bridgeAt(GATE_IN, Math.min(1, flight.arriveTime / 0.8), -1);

            // Verkehr auf der Bahn
            if (flight.traffic) {
                g.save();
                g.translate(screen(LANDING_FROM + 10), ground + 30 * size - 45 * size);
                window.drawFlightPlane(g, { model: 'jet', color: window.flightColors.camo, letter: 'X', airline: 'Verkehr', zoom: size * 0.8, time, gear: 1 });
                g.restore();
                if (Math.sin(time / 130) > 0) text('⚠️', screen(LANDING_FROM + 10), ground - 90 * size, 34 * size, '#fff');
            }

            // das Gebäude, in das man geflogen ist
            if (flight.hit) {
                const hb = flight.hit;
                building(hb, planeX + 40 * planeSize, ground, Math.max(80, hb.w * H * 0.1), Math.max(90, hb.h * H * 0.1 + 40), L.lit, 1);
            }

            const burning = flight.fire || flight.crashed || (flight.landed && flight.emergency === 'fire' && flight.rest < 4);
            if (burning) smoke(planeX, planeY, planeSize, time);

            // das Flugzeug (beim Absturz mit der Nase nach unten)
            const shake = calm ? 0 : flight.shake * 9;
            g.save();
            g.translate(planeX + Math.sin(time / 23) * shake, planeY + Math.cos(time / 17) * shake);
            g.rotate(flight.crashed ? 0.5 : -flight.climb / SINK_K * 0.42);
            window.drawFlightPlane(g, {
                model: plane, color: paint, letter, airline, zoom: size, time, burning, night: dark,
                gear: flight.gearAnim
            });
            g.restore();

            if (flight.crashed) explosion(planeX + 20 * planeSize, planeY, planeSize, flight.crashTime);

            // Bodenpersonal: Tankwagen, Gepäck, Catering und der Pushback-Schlepper
            const servicing = !flight.airborne && !flight.landed && (flight.leg === 'service' || flight.leg === 'push');
            if (servicing || flight.arrived) {
                const gateWay = servicing ? GATE_OUT : GATE_IN;
                text('🚚', screen(gateWay + 0.2), ground + 36 * size, 54 * size, '#fff');
                text('🧳', screen(gateWay - 0.9), ground + 36 * size, 40 * size, '#fff');
                text('🚐', screen(gateWay + 1.0), ground + 36 * size, 52 * size, '#fff');
                if (servicing && flight.leg === 'push') {
                    text('🚜', planeX + 150 * planeSize, ground + 34 * size, 58 * size, '#fff');
                    g.strokeStyle = '#2d3748';
                    g.lineWidth = 4 * size;
                    g.beginPath(); g.moveTo(planeX + 106 * planeSize, planeY + 50 * planeSize); g.lineTo(planeX + 132 * planeSize, ground + 24 * size); g.stroke();
                }
            }

            // Notlandung: Feuerwehr und Krankenwagen kommen, die Notrutschen gehen auf, alle rutschen raus
            const crashRescue = flight.crashed && flight.crashTime > 1.2;
            if ((flight.landed && flight.emergency && flight.emergency !== 'divert') || crashRescue) {
                const t = crashRescue ? flight.crashTime - 1.2 : flight.rest;
                const drive = (delay, stopAt) => W + 60 - (W + 60 - stopAt) * Math.max(0, Math.min(1, (t - delay) / 1.6));
                const truckX = drive(0, planeX + 200 * planeSize), ambulanceX = drive(0.5, planeX + 285 * planeSize);
                const flashing = Math.sin(time / 120) > 0;
                text('🚒', truckX, ground + 34 * size, 62 * size, '#fff');
                text('🚑', ambulanceX, ground + 34 * size, 60 * size, '#fff');
                if (t < 2.1) {
                    g.fillStyle = flashing ? 'rgba(229, 62, 62, 0.9)' : 'rgba(66, 153, 225, 0.9)';
                    g.fillRect(truckX - 8 * size, ground - 4 * size, 16 * size, 6 * size);
                }
                // die Feuerwehr spritzt Wasser auf das Triebwerk
                if ((flight.emergency === 'fire' || crashRescue) && t > 1.7 && (crashRescue || t < 5)) {
                    for (let i = 0; i < 14; i++) {
                        const age = (time / 380 + i / 14) % 1;
                        const x0 = truckX - 24 * size, y0 = ground - 18 * size;
                        const x1 = planeX + 30 * planeSize, y1 = planeY + 40 * planeSize;
                        g.globalAlpha = 0.8;
                        oval(x0 + (x1 - x0) * age, y0 + (y1 - y0) * age - Math.sin(age * Math.PI) * 55 * size, 4 * size, 4 * size, '#90cdf4');
                    }
                    g.globalAlpha = 1;
                }
                // Notrutschen: vorne und hinten
                const doors = [{ x: 96, dir: 1 }, { x: -98, dir: -1 }];
                const open = Math.max(0, Math.min(1, (t - 1.9) / 0.6));
                if (open > 0 && !crashRescue) {
                    doors.forEach(({ x, dir }) => {
                        const top = [planeX + x * planeSize, planeY + 4 * planeSize];
                        const bottom = [top[0] + dir * 62 * planeSize * open, top[1] + 52 * planeSize * open];
                        g.lineCap = 'round';
                        g.strokeStyle = '#dd6b20';
                        g.lineWidth = 17 * planeSize;
                        g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(bottom[0], bottom[1]); g.stroke();
                        g.strokeStyle = '#f6e05e';
                        g.lineWidth = 11 * planeSize;
                        g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(bottom[0], bottom[1]); g.stroke();
                        g.lineCap = 'butt';
                    });
                }
                // die Fahrgäste: erst rutschen, dann weglaufen
                const people = crashRescue ? 0 : Math.min(16, flight.pax);
                const faces = ['🧑', '👩', '👨', '🧒', '🧓', '👧', '👦'];
                for (let i = 0; i < people; i++) {
                    const since = t - (2.7 + i * 0.4);
                    if (since < 0) continue;
                    const { x, dir } = doors[i % 2];
                    const top = [planeX + x * planeSize, planeY + 4 * planeSize];
                    const bottom = [top[0] + dir * 62 * planeSize, top[1] + 52 * planeSize];
                    const slide = Math.min(1, since / 0.8);
                    let px = top[0] + (bottom[0] - top[0]) * slide;
                    const py = top[1] + (bottom[1] - top[1]) * slide - 8 * planeSize;
                    if (since > 0.8) px += dir * Math.min(260 * size, (since - 0.8) * 55 * size);
                    text(faces[i % faces.length], px, py, 24 * planeSize, '#fff');
                }
            }

            // rotes Blinken bei Feuer
            if (flight.fire && !flight.crashed) {
                g.fillStyle = `rgba(229, 62, 62, ${0.08 + 0.12 * Math.abs(Math.sin(time / 160))})`;
                g.fillRect(0, 0, W, H);
            }

        }

        if (!(use3d && (view === 'cockpit' || view === 'cabin'))) drawRadar(W, H);

        // Master-Warnung: rot blinkend bei Stall oder Overspeed
        if (flight.alarm && flight.airborne && !flight.landed && !flight.crashed && !flight.kicked) {
            const on = Math.sin(time / 130) > 0;
            if (on) { g.fillStyle = 'rgba(229, 62, 62, 0.16)'; g.fillRect(0, 0, W, H); }
            g.save();
            g.textAlign = 'center';
            g.font = `bold ${Math.round(Math.min(W, 900) * 0.07)}px sans-serif`;
            g.fillStyle = on ? '#ff3b3b' : '#ffd0d0';
            g.strokeStyle = 'rgba(0, 0, 0, 0.7)';
            g.lineWidth = 6;
            const msg = flight.alarm === 'stall' ? '⚠️ STALL – SPEED UP! ⬆️' : '⚠️ OVERSPEED – SLOW DOWN! ⬇️';
            g.strokeText(msg, W / 2, H * 0.3);
            g.fillText(msg, W / 2, H * 0.3);
            g.restore();
        }

        // Rauswurf aus dem Luftraum: Bild wird dunkel
        if (flight.kicked) {
            g.fillStyle = `rgba(10, 0, 0, ${Math.min(0.85, flight.kickTime * 0.8)})`;
            g.fillRect(0, 0, W, H);
        }

        // rotes Blinken bei Feuer auch im Cockpit
        if (view === 'cockpit' && flight.fire && !flight.crashed) {
            g.fillStyle = `rgba(229, 62, 62, ${0.08 + 0.12 * Math.abs(Math.sin(time / 160))})`;
            g.fillRect(0, 0, W, H);
        }

        // Anzeigen in der Außenansicht (im Cockpit sind es die Instrumente)
        if (view !== 'cockpit') {
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(10, 10, 190, 134);
        text(`ALT  ${feet(realAlt)} ft`, 20, 28, 16, '#9ae6b4', 170, 'left');
        text(`SPEED ${Math.round(flight.speed * 850 * model.speed)} km/h`, 20, 52, 16, '#9ae6b4', 170, 'left');
        if (flight.fog) text('🌫️ Fog – use ILS', 20, 76, 15, '#fff', 170, 'left');
        text(`👥 ${flight.pax}  ${moodFace()} ${Math.max(0, Math.round(flight.mood))} %`, 20, 124, 15, '#fff', 170, 'left');
        }

        const barLeft = 24, barWidth = W - 48, barY = H - 26;
        const share = Math.max(0, Math.min(1, way / LENGTH));
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(0, H - 66, W, 66);
        g.fillStyle = '#718096';
        g.fillRect(barLeft, barY - 3, barWidth, 6);
        g.fillStyle = '#ffd43b';
        g.fillRect(barLeft, barY - 3, barWidth * share, 6);
        text('✈️', barLeft + barWidth * share, barY, 20, '#fff');
        text(from, barLeft, H - 50, 13, '#fff', W / 2 - 40, 'left');
        text(to, W - barLeft, H - 50, 13, '#fff', W / 2 - 40, 'right');
        const seconds = Math.floor(flight.time);
        text(`⏱️ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, W / 2, H - 50, 14, '#fff', 120);

        let message, help;
        const secondsLeft = Math.max(0, Math.ceil(FIRE_LIMIT - flight.fireTime));
        if (view === 'cabin') {
            message = flight.hintTime ? flight.hint : `🚶 In the cabin · ${flight.pax} passengers`;
            help = 'W/S walk · A/D turn · drag to look · M announce · U back to your seat';
        } else if (flight.kicked) {
            message = '🚫 You left the airspace!';
            help = flight.kickTime > 1 ? 'All collected ⭐ and ⛽ are gone – your points stay.' : '';
        } else if (flight.crashed) {
            message = flight.crashText;
            help = flight.crashTime > 3.5 ? 'You can try again.' : flight.crashTime > 1.2 ? '🚒 The fire brigade and 🚑 the ambulance are coming!' : '';
        } else if (flight.landed && flight.emergency) {
            message = flight.rating;
            const money = flight.earned > 0 ? `⭐ +${flight.earned} points${flight.capped ? ' (daily limit)' : ''}` : `⭐ ${flight.stars} of ${stars.length}`;
            help = flight.rest < 2 ? '🛑 The plane has stopped.' : flight.rest < 5.5 ? '🛝 The emergency slides are open! Everyone slides out.' : `✅ All ${flight.pax} passengers are safe · ${money}${flight.unlockText ? ` · ${flight.unlockText}` : ""}`;
        } else if (flight.landed) {
            message = flight.rating;
            const money = flight.earned > 0 ? `⭐ +${flight.earned} points${flight.capped ? ' (daily limit)' : ''}` : flight.stars > 0 && flight.capped ? '⭐ No more flight points today' : `⭐ ${flight.stars} of ${stars.length}`;
            help = !flight.arrived ? (flight.way >= GATE_IN - 0.1 ? '↔️ Steer ◀ ▶ right into the gate!' : '🛬 Taxi to the gate: hold ⬆️ or W for gas · A D or ◀ ▶ steer · follow the yellow line')
                : flight.unlockText ? `${flight.unlockText} · ${money}` : `👥 ${satisfied()} of ${flight.pax} satisfied · ${money}`;
        } else if (!flight.airborne && flight.leg === 'service') {
            message = `🧑‍✈️ Welcome to ${airline}!`;
            help = '🧳 Baggage, ⛽ fuel and food are being loaded, the passengers are boarding …';
        } else if (!flight.airborne && flight.leg === 'push') {
            message = '🚜 Pushback';
            help = flight.legTime < 1.4 ? 'The gate bridge moves away from the plane …' : flight.legTime < 4.8 ? 'The tug pushes the plane straight back …' : 'The tug turns the plane right onto the taxiway …';
        } else if (!flight.airborne && flight.leg === 'out') {
            message = Math.abs(flight.lat - pathLat(flight.way)) > 1.4 ? '⚠️ Stay on the yellow line!' : `🛞 Taxi to runway ${RWY_HOME}`;
            help = 'Hold ⬆️, W, Space or finger = roll · A D or ◀ ▶ steer · ⬇️ or let go = brake';
        } else if (!flight.airborne && flight.leg === 'hold') {
            message = '🛑 Hold short of the runway';
            help = 'Wait for takeoff clearance …';
        } else if (!flight.airborne) {
            message = '🛫 Cleared for takeoff!';
            help = flight.speed > 0.85 ? 'Hold W now and take off!' : flight.throttle < 0.9 ? 'Hold ⬆️ for more speed!' : 'Accelerating … hold W in a moment!';
        } else if (flight.missed) {
            message = flight.hintTime ? flight.hint : flight.missed.text;
            help = 'W up · S down · A D turn · ⬆️⬇️ speed';
        } else if (flight.fire) {
            message = flight.hintTime ? flight.hint : '🔥 The engine is on fire! Emergency landing!';
            help = `Press S to go down and touch down softly, even in a field! ${secondsLeft} s left`;
        } else if (flight.dry) {
            message = flight.hintTime ? flight.hint : '⛽ Tank empty! Gliding!';
            help = 'Gliding down: touch down softly, even in a field – or reach ⛽!';
        } else if (way < LANDING_FROM - 14) {
            message = flight.hintTime ? flight.hint : flight.fog ? '🌫️ Bad weather! You cannot see the runway – trust your instruments (ILS bar)!' : '✈️ Have a good flight!';
            help = `W up · S down · A D turn · G gear · heading ${pad3(myHeading())}`;
        } else {
            message = flight.hintTime ? flight.hint : '🛬 Now land on the runway!';
            help = Math.abs(flight.lat) >= 1.5 ? `↔️ The runway is ${flight.lat > 0 ? 'left' : 'right'} of you!` : 'S to go down · let go of S just before the runway for a soft landing';
        }
        g.shadowColor = 'rgba(10, 25, 50, 0.9)';
        g.shadowBlur = 8;
        text(message, W / 2, 122, Math.min(26, W / 17), '#fff', W - 20);
        text(help, W / 2, 154, Math.min(17, W / 25), '#fff', W - 20);
        g.shadowBlur = 0;
        if (flight.warn && !flight.crashed && !flight.kicked && Math.sin(time / 120) > -0.3) {
            text('⚠️ BUILDING AHEAD!', W / 2, 186, Math.min(24, W / 18), '#feb2b2', W - 20);
        }

        // für Tests: was gerade passiert
        const phase = flight.kicked ? 'rausgeworfen' : flight.crashed ? 'abgestürzt' : flight.landed ? 'gelandet' : flight.airborne ? 'fliegt' : flight.leg === 'service' ? 'service' : flight.leg === 'push' ? 'push' : flight.leg === 'out' ? 'taxi' : flight.leg === 'hold' ? 'halt' : 'rollt';
        box.dataset.state = `${way.toFixed(1)} ${alt.toFixed(2)} ${flight.climb.toFixed(2)} ${flight.stars} ${phase}${flight.fire ? ' feuer' : ''}${flight.dry ? ' leer' : ''}`;
        box.dataset.rating = flight.crashed ? flight.crashText : flight.rating;
        box.dataset.fuel = flight.fuel.toFixed(2);
        box.dataset.pax = `${flight.pax} ${satisfied()}`;
        box.dataset.level = `${level} ${unlockedNow}`;
        box.dataset.unlock = flight.unlockText;
        box.dataset.tanks = flight.tanks;
        box.dataset.earned = flight.earned;
        box.dataset.time = flight.time.toFixed(1);
        box.dataset.lat = flight.lat.toFixed(2);
        box.dataset.clear = `${clearance.heading} ${clearance.alt} ${clearance.speed}`;
        box.dataset.ap = flight.ap ? '1' : '0';
        box.dataset.radio = flight.radio ? `${flight.radio.task.name} ${flight.radio.freq} ${flight.radio.squawk}` : '';
        box.dataset.radiodone = String(flight.radioDone);
        box.dataset.amb = ambient.filter(a => a.mode === 'roll').length + '/' + ambient.filter(a => a.mode === 'taxi' || a.mode === 'wait').length;
        box.dataset.traffic = flight.traffic ? '1' : '0';
        box.dataset.arrived = flight.arrived ? '1' : '0';
        updateAp();
    }

    // --- Der Flugplan vor dem Start ---
    function renderPlan() {
        plan.textContent = '';
        const add = (tag, content, className) => {
            const node = document.createElement(tag);
            node.textContent = content;
            if (className) node.className = className;
            plan.appendChild(node);
            return node;
        };
        add('h2', '🧑‍✈️ Flight plan');
        add('p', `${airline} · ${model.name}`, 'plan-line');
        add('p', `👥 ${flight.pax} passengers waiting`, 'plan-line');
        const row = document.createElement('div');
        row.className = 'plan-levels';
        LEVELS.forEach((entry, i) => {
            const number = i + 1;
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = number <= unlockedNow ? `${entry.icon} ${entry.name}` : `🔒 Level ${number}`;
            button.disabled = number > unlockedNow;
            button.dataset.level = number;
            if (number === level) button.classList.add('on');
            button.title = number > unlockedNow ? 'Land well in the level before, then it unlocks.' : entry.text;
            button.addEventListener('click', () => {
                level = number;
                reset();
                renderPlan();
            });
            row.appendChild(button);
        });
        plan.appendChild(row);
        add('p', `Level ${level}: ${lvl().text}`, 'plan-text');
        // Freigabe der Flugsicherung: diese Werte stellst du im Autopiloten ein
        add('p', `🗼 Clearance: take off from runway ${RWY_HOME} (heading 270°), then turn ${DEST.dir} to ${to}, heading ${String(clearance.heading).padStart(3, '0')}°, altitude ${clearance.alt} ft, speed ${clearance.speed} km/h`, 'plan-clear');
        const fields = document.createElement('div');
        fields.className = 'plan-ap';
        const inputs = {};
        [['heading', 'Heading (°)', 'Autopilot heading'], ['alt', 'Altitude (ft)', 'Autopilot altitude'], ['speed', 'Speed (km/h)', 'Autopilot speed']].forEach(([key, label, aria]) => {
            const wrap = document.createElement('label');
            wrap.textContent = label;
            const input = document.createElement('input');
            input.type = 'number';
            input.inputMode = 'numeric';
            input.setAttribute('aria-label', aria);
            input.dataset.ap = key;
            input.value = apEntry[key];
            inputs[key] = input;
            wrap.appendChild(input);
            fields.appendChild(wrap);
        });
        plan.appendChild(fields);
        const auto = document.createElement('label');
        auto.className = 'plan-auto';
        const autoBox = document.createElement('input');
        autoBox.type = 'checkbox';
        autoBox.checked = apAuto;
        autoBox.addEventListener('change', () => { apAuto = autoBox.checked; });
        auto.append(autoBox, ' Switch the autopilot on right after takeoff');
        plan.appendChild(auto);
        const repeat = add('button', '📻 Repeat radio call', 'plan-repeat');
        repeat.type = 'button';
        repeat.addEventListener('click', () => atc(clearanceText()));
        const note = add('p', '', 'plan-note');
        const go0 = [];
        const check = () => {
            Object.keys(inputs).forEach(key => { apEntry[key] = inputs[key].value; });
            const wrong = [];
            const hdgNum = Number(apEntry.heading);
            if (apEntry.heading === '' || !(hdgNum >= 0 && hdgNum <= 360)) wrong.push('Heading'); // any heading is allowed: the autopilot flies it
            if (Number(apEntry.alt) !== clearance.alt) wrong.push('Altitude');
            if (Number(apEntry.speed) !== clearance.speed) wrong.push('Speed');
            const filled = Object.values(apEntry).every(value => value !== '');
            note.textContent = wrong.length === 0 ? (hdgNum % 360 === clearance.heading % 360 ? '✅ Autopilot matches the clearance.' : `⚠️ Heading ${String(hdgNum).padStart(3, '0')}° is not the clearance (${String(clearance.heading).padStart(3, '0')}°): the autopilot will turn there!`) : filled ? `❌ Not right yet: ${wrong.join(', ')}. Listen again! 📻` : 'Set the autopilot the way air traffic control says.';
            if (go0[0]) go0[0].disabled = wrong.length > 0;
        };
        Object.values(inputs).forEach(input => input.addEventListener('input', check));
        add('p', 'W S altitude · A D left and right (on a phone the ◀ ▶ buttons) · ⬆️⬇️ faster and slower.', 'plan-tip');
        add('p', 'Watch out for stalls (too slow) and overspeed (too fast). In fog trust your instruments! Land well on the runway to unlock the next level!', 'plan-tip');
        const go = add('button', 'Let’s go! 🛫', 'plan-start');
        go.type = 'button';
        go0[0] = go;
        check();
        go.addEventListener('click', () => {
            if (go.disabled) return;
            apSet = { heading: Number(apEntry.heading) % 360 || 360, alt: clearance.alt, speed: clearance.speed };
            started = true;
            plan.hidden = true;
        });
    }
    // Echtes 3D: three.js und flight3d.js werden erst jetzt geladen; klappt das nicht, bleibt das 2D-Spiel
    (function load3d() {
        const first = document.querySelector('script[src^="flight.js"]');
        const version = first && first.src.includes('?') ? '?' + first.src.split('?')[1] : '';
        const load = src => new Promise((ok, fail) => {
            const tag = document.createElement('script');
            tag.src = src + version;
            tag.onload = ok;
            tag.onerror = fail;
            document.head.appendChild(tag);
        });
        (async () => {
            try {
                if (!window.THREE) await load('three.min.js');
                if (!window.createFlight3D) await load('flight3d.js?v=sim15');
                if (finished || !box.isConnected) return;
                s3 = window.createFlight3D({
                    host: box, gates: GATES, taxiways: TAXIWAYS, runways: RUNWAYS, pathLat, GATE_LAT, LANDING_FROM, LANDING_TO, GATE_IN, GATE_OUT, LENGTH, scenery, random, DELTA, RUNWAY_END
                });
                s3.setCollectibles(stars, tanks, storms);
                s3.setWorldScale(model.scale * 1.6);
                use3d = true;
            } catch (e) {
                use3d = false;
                if (s3) { s3.dispose(); s3 = null; }
            }
        })();
    })();

    renderPlan();
    atc(clearanceText());

    let last = performance.now();
    function frame(now) {
        if (finished || !box.isConnected) return;
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // nach Pausen nicht springen
        {
            if (view === 'cabin') {
                const go = (UP.some(k => held.has(k)) || held.has('ArrowUp') ? 1 : 0) - (DOWN.some(k => held.has(k)) || held.has('ArrowDown') ? 1 : 0);
                const turn = (RIGHT.some(k => held.has(k)) || held.has('ArrowRight') || held.has('right') ? 1 : 0) - (LEFT.some(k => held.has(k)) || held.has('ArrowLeft') || held.has('left') ? 1 : 0);
                freeLook.yaw = Math.atan2(Math.sin(freeLook.yaw + turn * 2.2 * dt), Math.cos(freeLook.yaw + turn * 2.2 * dt));
                cabinWalk.z = Math.max(0.5, Math.min(cabinLen() - 0.7, cabinWalk.z + go * Math.cos(freeLook.yaw) * 2.2 * dt));
                cabinWalk.moving = go !== 0;
                if (!canLeaveSeat()) {
                    view = 'cockpit'; freeLook.yaw = 0; freeLook.pitch = 0;
                    closeAnnounce(); updateView();
                    hint('🚨 Back to the cockpit, you are needed!', 3);
                }
            }
            // mit Autopilot schauen auch die Pfeiltasten (und ◀ ▶) umher
            const apLook = !!(flight && flight.ap) && view !== 'cabin';
            const has = keys => apLook && keys.some(key => held.has(key));
            const ky = (lookKeys.has('KeyE') || has([...RIGHT, 'ArrowRight']) || (apLook && held.has('right')) ? 1 : 0) - (lookKeys.has('KeyQ') || has([...LEFT, 'ArrowLeft']) || (apLook && held.has('left')) ? 1 : 0);
            const kp = (lookKeys.has('KeyZ') || has([...UP, 'ArrowUp']) ? 1 : 0) - (lookKeys.has('KeyX') || has([...DOWN, 'ArrowDown']) ? 1 : 0);
            freeLook.yaw = Math.max(-3.1, Math.min(3.1, freeLook.yaw + ky * 2 * dt));
            freeLook.pitch = Math.max(-0.6, Math.min(0.7, freeLook.pitch + kp * 1.2 * dt));
            if (view === 'cabin') { /* in der Kabine dreht man sich mit A/D und der Maus (ziehen) */ } else if (!lookDrag && !ky && !kp && mouseAim.on && view === 'cockpit') {
                const k = Math.min(1, dt * 6);
                freeLook.yaw += (mouseAim.yaw - freeLook.yaw) * k;
                freeLook.pitch += (mouseAim.pitch - freeLook.pitch) * k;
            } else if (!lookDrag && !ky && !kp && !apLook) { freeLook.yaw *= Math.exp(-dt * 2.5); freeLook.pitch *= Math.exp(-dt * 2.5); }
        }
        last = now;
        if (started) for (let i = 0; i < Math.max(1, Math.min(20, window.flightTimeScale || 1)); i++) step(dt);
        updateAlarm(started && flight.airborne && !flight.landed && !flight.crashed && !flight.kicked ? flight.alarm || '' : '', dt);
        draw(now);
        requestAnimationFrame(frame);
    }
    draw(0);
    requestAnimationFrame(frame);
};
