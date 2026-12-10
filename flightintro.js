// The short flight between the two apps: take off, fly, land. You only watch, you do not fly yourself.
// The airline has the name from the profile.
window.playFlightIntro = function ({ pilot, from, to, done }) {

    const DURATION = 5500;
    const airline = pilot ? `${pilot} Airlines` : 'My Airlines';
    const letter = (pilot || 'M').charAt(0).toUpperCase();

    const box = document.createElement('div');
    box.className = 'flight flight-intro';
    const canvas = document.createElement('canvas');
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Skip ⏩';
    box.append(canvas, skip);
    document.body.appendChild(box);
    const g = canvas.getContext('2d');

    let finished = false;
    function finish() {
        if (finished) return;
        finished = true;
        done();
    }
    skip.addEventListener('click', finish);
    setTimeout(finish, DURATION + 600); // auch wenn der Browser nicht mehr zeichnet

    // von 0 bis 1 weich zwischen den Zeitpunkten a und b
    const ramp = (t, a, b) => {
        const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
    };
    const height = t => ramp(t, 0.24, 0.48) - ramp(t, 0.64, 0.86);
    const speed = t => ramp(t, 0, 0.3) * (1 - ramp(t, 0.74, 1));

    // zurückgelegter Weg bis zum Zeitpunkt t
    const way = [0];
    for (let i = 1; i <= 200; i++) way[i] = way[i - 1] + speed((i - 0.5) / 200) / 200;
    const travelled = t => way[Math.round(t * 200)] / way[200];

    // Zufall, der bei jedem Bild gleich bleibt
    const random = n => {
        const x = Math.sin(n * 127.1) * 43758.5453;
        return x - Math.floor(x);
    };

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

    // das eigene Flugzeug von der Seite, 300 Einheiten lang, Nase nach rechts
    function plane(gear, time) {
        shape([[-135, -8], [-150, -88], [-112, -88], [-72, -14]], '#c53030'); // Leitwerk
        text(letter, -116, -55, 30, '#fff');
        shape([[-20, -6], [-62, -46], [-40, -46], [28, -6]], '#a0aec0'); // hinterer Flügel
        if (gear > 0) {
            [[-18, 40], [92, 34]].forEach(([x, y]) => {
                g.fillStyle = '#4a5568';
                g.fillRect(x - 3, 16, 6, (y - 16) * gear);
                oval(x, 16 + (y - 16) * gear + 6, 10, 10, '#1a202c');
                oval(x, 16 + (y - 16) * gear + 6, 4, 4, '#a0aec0');
            });
        }
        g.beginPath(); // Rumpf
        g.moveTo(-148, -14);
        g.quadraticCurveTo(-40, -30, 100, -26);
        g.quadraticCurveTo(152, -20, 152, 2);
        g.quadraticCurveTo(146, 22, 100, 24);
        g.lineTo(-60, 24);
        g.quadraticCurveTo(-120, 14, -148, -14);
        g.fillStyle = '#ffffff';
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#a0aec0';
        g.stroke();
        shape([[-122, 6], [148, 8], [140, 16], [-100, 15]], '#2b6cb0'); // Streifen
        shape([[116, -20], [134, -15], [142, -7], [118, -8]], '#2d3748'); // Cockpit
        for (let x = -72; x <= 100; x += 13) oval(x, -14, 3.2, 4.5, '#4a5568');
        text(airline, 20, -2, 17, '#1a365d', 165);
        shape([[-72, -6], [-118, -18], [-134, -16], [-100, 0]], '#cbd5e0'); // Höhenleitwerk
        shape([[34, 8], [-52, 62], [-26, 64], [70, 14]], '#cbd5e0'); // Flügel
        oval(24, 42, 28, 13, '#2d3748'); // Triebwerk
        oval(50, 42, 5, 12, '#718096');
        oval(50, 42, 2, 9 * Math.abs(Math.sin(time / 20)), '#e2e8f0');
    }

    function terminal(x, ground, name, size) {
        g.fillStyle = '#e2e8f0';
        g.fillRect(x - size, ground - size * 0.55, size * 2, size * 0.55);
        g.fillStyle = '#4299e1';
        for (let i = 0; i < 9; i++) g.fillRect(x - size * 0.92 + i * size * 0.21, ground - size * 0.38, size * 0.14, size * 0.18);
        g.fillStyle = '#a0aec0';
        g.fillRect(x + size * 0.72, ground - size * 1.05, size * 0.14, size * 0.55);
        g.fillStyle = '#2d3748';
        g.fillRect(x + size * 0.62, ground - size * 1.2, size * 0.34, size * 0.17);
        g.fillStyle = '#c53030';
        g.fillRect(x - size * 0.8, ground - size * 0.78, size * 1.35, size * 0.23);
        text(name, x - size * 0.125, ground - size * 0.665, size * 0.14, '#fff', size * 1.25);
    }

    function draw(t, time) {
        const W = window.innerWidth, H = window.innerHeight;
        const ratio = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
            canvas.width = Math.round(W * ratio);
            canvas.height = Math.round(H * ratio);
        }
        g.setTransform(ratio, 0, 0, ratio, 0, 0);

        const size = Math.min(W / 430, H / 420, 1.5);
        const up = height(t);
        const road = W * 5;
        const moved = travelled(t) * road;
        const ground = H * 0.76 + up * H * 0.17; // die Erde sinkt beim Steigen
        const planeX = W * 0.42;
        const planeY = H * 0.76 - 56 * size - up * H * 0.34 + (up > 0.9 ? Math.sin(time / 240) * 5 : 0);

        const sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, up > 0.5 ? '#1e63b0' : '#2f8fd8');
        sky.addColorStop(1, '#bfe9ff');
        g.fillStyle = sky;
        g.fillRect(0, 0, W, H);
        oval(W * 0.83, H * 0.24, 38 * size, 38 * size, '#ffe066');

        // Wolken (hinter Bergen, Häusern und Flugzeug)
        for (let i = 0; i < 16; i++) {
            const far = 0.3 + random(i) * 1.1;
            const span = W + 400;
            const x = (((random(i + 20) * span - moved * far - time * 0.02) % span) + span) % span - 200;
            const y = H * (0.08 + random(i + 40) * 0.5) + up * H * 0.12;
            const c = (22 + random(i + 60) * 26) * size;
            g.globalAlpha = 0.55 + up * 0.4;
            oval(x, y, c * 1.6, c * 0.7, '#fff');
            oval(x - c * 0.4, y - c * 0.4, c * 0.8, c * 0.7, '#fff');
            oval(x + c * 0.6, y - c * 0.2, c * 0.7, c * 0.55, '#fff');
            g.globalAlpha = 1;
        }

        // Berge und Häuser ziehen langsamer vorbei als der Boden
        for (let i = -1; i < 14; i++) {
            const x = i * 260 * size - (moved * 0.15) % (260 * size);
            shape([[x - 190 * size, ground], [x, ground - (110 + random(i + Math.floor(moved * 0.15 / (260 * size))) * 90) * size], [x + 190 * size, ground]], '#7fa7c9');
        }
        const gap = 90 * size;
        for (let i = -1; i < W / gap + 1; i++) {
            const n = i + Math.floor(moved * 0.4 / gap);
            const tall = (30 + random(n) * 70) * size;
            g.fillStyle = random(n + 7) > 0.5 ? '#8896ab' : '#9aa7bb';
            g.fillRect(i * gap - (moved * 0.4) % gap, ground - tall, gap * 0.6, tall);
        }

        g.fillStyle = '#48a860';
        g.fillRect(0, ground, W, H - ground);
        const startX = planeX - moved, endX = planeX + road - moved;
        terminal(startX + 40 * size, ground, from, 130 * size);
        terminal(endX + 40 * size, ground, to, 130 * size);

        // Startbahn und Landebahn
        [startX, endX].forEach((x, i) => {
            const left = i ? x - W * 1.2 : x - W;
            const width = W * 2.2;
            g.fillStyle = '#4a5568';
            g.fillRect(left, ground + 8, width, 46 * size);
            g.fillStyle = '#fff';
            for (let d = 0; d < width; d += 80) g.fillRect(left + d, ground + 8 + 21 * size, 40, 4 * size);
        });

        // Streifen hinter dem Flugzeug, Staub beim Rollen und Rauch beim Aufsetzen
        if (up > 0.6) {
            g.globalAlpha = (up - 0.6) * 1.6;
            g.fillStyle = '#fff';
            g.fillRect(0, planeY + 40 * size, planeX - 40 * size, 5 * size);
            g.globalAlpha = 1;
        } else if (up < 0.08 && speed(t) > 0.25) {
            const touch = t > 0.8;
            for (let i = 0; i < 9; i++) {
                const age = (time / 350 + i / 9) % 1;
                g.globalAlpha = (1 - age) * (touch ? 0.8 : 0.35);
                oval(planeX - (30 + age * 170) * size, planeY + 52 * size - age * 25 * size, (6 + age * 20) * size, (5 + age * 13) * size, '#edf2f7');
            }
            g.globalAlpha = 1;
        }

        // Neigung: beim Steigen Nase hoch, beim Sinken leicht nach unten
        const climb = height(Math.min(1, t + 0.02)) - height(Math.max(0, t - 0.02));
        const flare = ramp(t, 0.78, 0.83) * (1 - ramp(t, 0.86, 0.93)) * 0.12;
        g.save();
        g.translate(planeX, planeY);
        g.rotate(-Math.max(-0.1, climb * 1.3) - flare);
        g.scale(size, size);
        plane(1 - ramp(t, 0.34, 0.44) + ramp(t, 0.66, 0.74), time);
        g.restore();

        // Anzeigen wie im Cockpit
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(10, 10, 168, 62);
        text(`ALT   ${Math.round(up * 10000)} m`, 20, 28, 16, '#9ae6b4', 150, 'left');
        text(`SPEED ${Math.round(speed(t) * 850)} km/h`, 20, 52, 16, '#9ae6b4', 150, 'left');
        const barLeft = 24, barWidth = W - 48, barY = H - 26;
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(0, H - 66, W, 66);
        g.fillStyle = '#718096';
        g.fillRect(barLeft, barY - 3, barWidth, 6);
        g.fillStyle = '#ffd43b';
        g.fillRect(barLeft, barY - 3, barWidth * travelled(t), 6);
        text('✈️', barLeft + barWidth * travelled(t), barY, 20, '#fff');
        text(from, barLeft, H - 50, 13, '#fff', W / 2 - 40, 'left');
        text(to, W - barLeft, H - 50, 13, '#fff', W / 2 - 40, 'right');

        const message = t < 0.24 ? `🧑‍✈️ Welcome to ${airline}!`
            : t < 0.5 ? '🛫 We are taking off!'
            : t < 0.68 ? `☁️ Next stop: ${to}`
            : t < 0.88 ? '🛬 Fasten your seat belts, we are landing.'
            : `🎉 Welcome to the ${to}!`;
        g.shadowColor = 'rgba(10, 25, 50, 0.9)';
        g.shadowBlur = 8;
        text(message, W / 2, 104, Math.min(26, W / 17), '#fff', W - 20);
        g.shadowBlur = 0;
    }

    const start = performance.now();
    function frame(now) {
        if (!box.isConnected) return;
        const t = Math.max(0, Math.min(1, (now - start) / DURATION));
        draw(t, now - start);
        if (t < 1 && !finished) requestAnimationFrame(frame);
        else setTimeout(finish, 250);
    }
    draw(0, 0);
    requestAnimationFrame(frame);
};
