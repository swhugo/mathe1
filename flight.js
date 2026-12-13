// Zeichnet die Flugzeuge (z. B. die Vorschau im Shop). Der Flugsimulator selbst ist ein eigenes Projekt (flightsim).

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
