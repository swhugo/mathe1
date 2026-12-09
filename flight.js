// Der Flug zwischen den beiden Apps ist ein kleines Spiel: selbst starten, Sterne sammeln,
// Gewitterwolken ausweichen und landen. Gedrückt halten = steigen, loslassen = sinken.
// Manchmal brennt ein Triebwerk: dann sofort notlanden, sonst gibt es einen Absturz.
// Die Fluglinie heißt so wie der Name im Profil.
window.playFlight = function ({ pilot, from, to, calm, done }) {

    const LENGTH = 160;       // Strecke von Flughafen zu Flughafen (etwa 30 Sekunden)
    const SPEED = 6;          // Strecke pro Sekunde bei vollem Tempo
    const RUNWAY_END = 14;    // so weit reicht die Startbahn
    const LANDING_FROM = LENGTH - 14, LANDING_TO = LENGTH + 8; // die Landebahn
    const FIRE_LIMIT = 16;    // so viele Sekunden hält das brennende Triebwerk

    const airline = pilot ? `${pilot} Airlines` : 'Meine Airlines';
    const letter = (pilot || 'M').charAt(0).toUpperCase();

    const box = document.createElement('div');
    box.className = 'flight';
    const canvas = document.createElement('canvas');
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Überspringen ⏩';
    // nach einem Absturz: nochmal versuchen oder einfach weiter
    const crashBar = document.createElement('div');
    crashBar.className = 'crash-buttons';
    crashBar.hidden = true;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '🔄 Nochmal fliegen';
    const onward = document.createElement('button');
    onward.type = 'button';
    onward.textContent = 'Weiter ⏩';
    crashBar.append(retry, onward);
    box.append(canvas, skip, crashBar);
    document.body.appendChild(box);
    const g = canvas.getContext('2d');

    // --- Steuerung: Taste, Maus oder Finger ---
    const held = new Set();
    const UP = ['ArrowUp', 'KeyW', 'Space'], DOWN = ['ArrowDown', 'KeyS'];

    function keyDown(event) {
        if (event.code === 'Escape') finish();
        if (!UP.includes(event.code) && !DOWN.includes(event.code)) return;
        event.preventDefault(); // die Seite dahinter soll nicht scrollen
        held.add(event.code);
    }
    const keyUp = event => held.delete(event.code);
    const release = () => held.delete('finger');
    const releaseAll = () => held.clear();
    const listeners = [['keydown', keyDown], ['keyup', keyUp], ['pointerup', release], ['pointercancel', release], ['blur', releaseAll]];
    listeners.forEach(([type, handler]) => window.addEventListener(type, handler));
    canvas.addEventListener('pointerdown', event => {
        event.preventDefault();
        held.add('finger');
    });
    canvas.addEventListener('contextmenu', event => event.preventDefault());

    let finished = false;
    function finish() {
        if (finished) return;
        finished = true;
        listeners.forEach(([type, handler]) => window.removeEventListener(type, handler));
        done();
    }
    skip.addEventListener('click', finish);
    onward.addEventListener('click', finish);
    retry.addEventListener('click', () => reset());

    // Zufall, der bei jedem Bild gleich bleibt
    const random = n => {
        const x = Math.sin(n * 127.1) * 43758.5453;
        return x - Math.floor(x);
    };

    // --- Spielstand ---
    let flight, stars, storms, fireAt;

    function reset() {
        flight = {
            way: 0, alt: 0, climb: 0, speed: 0, airborne: false, landed: false, auto: false,
            stars: 0, shake: 0, hint: '', hintTime: 0, goArounds: 0, rating: '', rest: 0,
            fire: false, fireTime: 0, fireDone: false, emergency: false,
            crashed: false, crashTime: 0, crashText: ''
        };
        // Sterne liegen auf einer Wellenlinie, die Gewitter ein Stück daneben
        stars = [];
        for (let way = 22; way <= LENGTH - 24; way += 6) {
            stars.push({ way, alt: 0.55 + 0.3 * Math.sin(way / 9), taken: false });
        }
        storms = Array.from({ length: Math.floor((LENGTH - 60) / 17) }, (_, i) => 31 + i * 17).map((way, i) => {
            const line = 0.55 + 0.3 * Math.sin(way / 9);
            return { way: way + 1.5, alt: line > 0.55 ? line - 0.38 - random(i) * 0.08 : line + 0.38 + random(i) * 0.08, hit: false };
        });
        // in etwa der Hälfte der Flüge fängt ein Triebwerk von selbst Feuer
        fireAt = Math.random() < 0.5 ? 50 + Math.random() * 50 : Infinity;
        crashBar.hidden = true;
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
        hint(`${text} Sofort notlanden!`, 3.5);
    }

    function crash(text) {
        flight.crashed = true;
        flight.crashText = text;
        flight.crashTime = 0;
        flight.shake = 1.2;
        flight.fire = false;
    }

    function touchDown(sink) {
        const onRunway = flight.way >= LANDING_FROM && flight.way <= LANDING_TO;
        if (onRunway) {
            if (sink >= 0.52) {
                crash('💥 Bruchlandung! Zu hart aufgesetzt.');
                return;
            }
            flight.landed = true;
            flight.fire = false;
            flight.rating = flight.auto ? '🤖 Der Autopilot hat gelandet.'
                : sink < 0.27 ? '🧈 Butterweiche Landung!'
                    : sink < 0.45 ? '👍 Gute Landung!'
                        : '😅 Rumpelige Landung!';
            flight.shake = sink > 0.45 ? 0.6 : 0.15;
        } else if (flight.fire && sink < 0.35) {
            // Notlandung auf dem Feld, die Feuerwehr kommt
            flight.landed = true;
            flight.emergency = true;
            flight.fire = false;
            flight.rating = '🚒 Notlandung geschafft! Die Feuerwehr ist da.';
            flight.shake = 0.4;
        } else if (sink >= 0.35) {
            crash('💥 Bruchlandung auf dem Feld!');
        } else {
            // neben der Landebahn: wieder hoch
            flight.climb = 0.4;
            flight.alt = 0.001;
            flight.shake = 0.5;
            hint('😬 Hoppla, hier ist keine Landebahn!');
        }
    }

    // ein Zeitschritt des Spiels
    function step(dt) {
        flight.shake = Math.max(0, flight.shake - dt);
        flight.hintTime = Math.max(0, flight.hintTime - dt);

        if (flight.crashed) {
            flight.crashTime += dt;
            flight.speed = Math.max(0, flight.speed - dt * 0.9);
            flight.way += flight.speed * SPEED * dt;
            if (flight.alt > 0) {
                flight.alt = Math.max(0, flight.alt - dt * 0.55); // das Flugzeug stürzt ab
                flight.climb = -0.6;
            } else {
                flight.climb = -0.25;
            }
            if (flight.crashTime > 1.6) crashBar.hidden = false;
            return;
        }

        if (flight.landed) {
            flight.speed = Math.max(0, flight.speed - dt * 0.65);
            flight.way += flight.speed * SPEED * dt;
            flight.rest += dt;
            if (flight.rest > 2.8) finish();
            return;
        }

        // mit brennendem Triebwerk geht es nur noch mit 80 % Tempo
        const limit = flight.fire ? 0.8 : 1;
        flight.speed = flight.speed < limit ? Math.min(limit, flight.speed + dt * 0.55) : Math.max(limit, flight.speed - dt * 0.3);
        flight.way += flight.speed * SPEED * dt;

        let up = UP.some(key => held.has(key)) || held.has('finger');
        let down = DOWN.some(key => held.has(key));
        if (flight.auto) {
            // Autopilot: oben bleiben und kurz vor der Bahn sanft sinken
            const wanted = flight.way < LANDING_FROM - 8 ? 0.5 : -0.1;
            up = flight.alt < wanted && flight.climb < 0.2;
            down = false;
            if (flight.way >= LANDING_FROM - 8) up = flight.climb < -0.2;
        }

        if (!flight.airborne) {
            if (up && flight.speed > 0.6) {
                flight.airborne = true;
                flight.climb = 0.25;
            } else {
                // am Ende der Startbahn wartet das Flugzeug, bis man hochzieht
                flight.way = Math.min(flight.way, RUNWAY_END);
                return;
            }
        }

        // Feuer: von selbst oder durch einen Blitz; die Zeit läuft
        if (!flight.fire && !flight.fireDone && !flight.auto && flight.way >= fireAt && flight.way < LANDING_FROM - 25) {
            ignite('🔥 Alarm! Das Triebwerk brennt!');
        }
        if (flight.fire) {
            flight.fireTime += dt;
            if (flight.fireTime > FIRE_LIMIT) {
                crash('💥 Das Triebwerk ist explodiert!');
                return;
            }
        }

        flight.climb += (up ? (flight.fire ? 1.2 : 1.7) : -1.1) * dt;
        if (down) flight.climb -= 1.6 * dt;
        // nahe am Boden bremst ein Luftpolster das Sinken ein wenig
        const lowest = flight.alt < 0.15 && !down ? -0.42 : -0.6;
        flight.climb = Math.max(lowest, Math.min(0.55, flight.climb));
        flight.alt += flight.climb * dt;
        if (flight.alt >= 1) {
            flight.alt = 1;
            flight.climb = Math.min(0, flight.climb);
        }
        if (flight.alt <= 0) {
            const sink = -flight.climb;
            flight.alt = 0;
            flight.climb = 0;
            if (flight.way > RUNWAY_END) touchDown(sink);
            return;
        }

        stars.forEach(star => {
            if (!star.taken && Math.abs(star.way - flight.way) < 1.2 && Math.abs(star.alt - flight.alt) < 0.13) {
                star.taken = true;
                flight.stars++;
            }
        });
        storms.forEach(storm => {
            if (!storm.hit && Math.abs(storm.way - flight.way) < 1.4 && Math.abs(storm.alt - flight.alt) < 0.13) {
                storm.hit = true;
                flight.shake = 0.8;
                flight.stars = Math.max(0, flight.stars - 1);
                hint('⚡ Turbulenzen! Ein Stern weg.');
                // ein Blitz kann das Triebwerk treffen
                if (!flight.fire && !flight.fireDone && !flight.auto && flight.way < LANDING_FROM - 25 && Math.random() < 0.35) {
                    ignite('⚡ Blitzschlag! Das Triebwerk brennt!');
                }
            }
        });

        // vorbeigeflogen: noch eine Runde, beim dritten Mal hilft der Autopilot
        if (flight.way > LANDING_TO) {
            flight.way = LANDING_FROM - 16;
            flight.goArounds++;
            flight.auto = flight.goArounds >= 3;
            if (flight.auto) flight.fire = false;
            hint(flight.auto ? '🤖 Der Autopilot hilft dir.' : '🔄 Durchstarten! Probier die Landung nochmal.', 2.5);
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

    // das eigene Flugzeug von der Seite, 300 Einheiten lang, Nase nach rechts
    function plane(gear, time, burning) {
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
        oval(24, 42, 28, 13, burning ? '#1a202c' : '#2d3748'); // Triebwerk
        oval(50, 42, 5, 12, '#718096');
        oval(50, 42, 2, 9 * Math.abs(Math.sin(time / 20)), '#e2e8f0');
        if (burning) {
            // Flammen schlagen nach hinten aus dem Triebwerk
            const flicker = Math.sin(time / 45) * 10 + Math.sin(time / 31) * 6;
            shape([[40, 34], [-50 - flicker, 38], [-110 - flicker * 1.5, 44], [-48 - flicker, 52], [40, 52]], '#e53e3e');
            shape([[34, 38], [-30 - flicker, 42], [-72 - flicker, 45], [-28 - flicker, 49], [34, 49]], '#ed8936');
            shape([[28, 41], [-10 - flicker * 0.5, 43], [-36 - flicker, 45], [-8 - flicker * 0.5, 47], [28, 47]], '#faf089');
        }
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

    function draw(time) {
        const W = window.innerWidth, H = window.innerHeight;
        const ratio = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
            canvas.width = Math.round(W * ratio);
            canvas.height = Math.round(H * ratio);
        }
        g.setTransform(ratio, 0, 0, ratio, 0, 0);

        const size = Math.max(0.5, Math.min(W / 560, H / 480, 1.2));
        const unit = Math.max(34, W * 0.08); // Bildpunkte pro Streckeneinheit
        const { way, alt } = flight;
        const moved = way * unit;
        const base = H * 0.76;
        const ground = base + alt * H * 0.15; // die Erde sinkt beim Steigen
        const planeX = W * 0.34;
        const heightOf = value => base - 56 * size - value * H * 0.4;
        const planeY = heightOf(alt);
        const screen = point => planeX + (point - way) * unit;

        const sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, alt > 0.5 ? '#1e63b0' : '#2f8fd8');
        sky.addColorStop(1, '#bfe9ff');
        g.fillStyle = sky;
        g.fillRect(0, 0, W, H);
        oval(W * 0.83, H * 0.24, 38 * size, 38 * size, '#ffe066');

        // Wolken (hinter Bergen, Häusern und Flugzeug)
        for (let i = 0; i < 12; i++) {
            const far = 0.15 + random(i) * 0.4;
            const span = W + 400;
            const x = (((random(i + 20) * span - moved * far - time * 0.02) % span) + span) % span - 200;
            const y = H * (0.08 + random(i + 40) * 0.5) + alt * H * 0.1;
            const c = (18 + random(i + 60) * 22) * size;
            g.globalAlpha = 0.55;
            oval(x, y, c * 1.6, c * 0.7, '#fff');
            oval(x - c * 0.4, y - c * 0.4, c * 0.8, c * 0.7, '#fff');
            oval(x + c * 0.6, y - c * 0.2, c * 0.7, c * 0.55, '#fff');
            g.globalAlpha = 1;
        }

        // Berge und Häuser ziehen langsamer vorbei als der Boden
        const hill = 260 * size;
        for (let i = -1; i < W / hill + 2; i++) {
            const n = i + Math.floor(moved * 0.15 / hill);
            const x = i * hill - (moved * 0.15) % hill;
            shape([[x - 190 * size, ground], [x, ground - (110 + random(n) * 90) * size], [x + 190 * size, ground]], '#7fa7c9');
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
        terminal(screen(0) + 40 * size, ground, from, 130 * size);
        terminal(screen(LENGTH) + 40 * size, ground, to, 130 * size);

        // Startbahn und Landebahn
        [[-30, RUNWAY_END], [LANDING_FROM, LANDING_TO + 20]].forEach(([a, b]) => {
            const left = screen(a), width = (b - a) * unit;
            if (left > W || left + width < 0) return;
            g.fillStyle = '#4a5568';
            g.fillRect(left, ground + 8, width, 46 * size);
            g.fillStyle = '#fff';
            for (let d = 0; d < width - 40; d += 80) g.fillRect(left + d, ground + 8 + 21 * size, 40, 4 * size);
        });

        stars.forEach(star => {
            if (!star.taken) text('⭐', screen(star.way), heightOf(star.alt), 34 * size, '#ffd43b');
        });
        storms.forEach(storm => text('⛈️', screen(storm.way), heightOf(storm.alt), 62 * size, '#4a5568'));

        // Staub beim Rollen
        if (alt < 0.03 && flight.speed > 0.25 && !flight.crashed) {
            for (let i = 0; i < 9; i++) {
                const age = (time / 350 + i / 9) % 1;
                g.globalAlpha = (1 - age) * (flight.landed ? 0.8 : 0.35);
                oval(planeX - (30 + age * 170) * size, planeY + 52 * size - age * 25 * size, (6 + age * 20) * size, (5 + age * 13) * size, '#edf2f7');
            }
            g.globalAlpha = 1;
        }

        const burning = flight.fire || flight.crashed;
        if (burning) smoke(planeX, planeY, size, time);

        // das Flugzeug (beim Absturz mit der Nase nach unten)
        const shake = calm ? 0 : flight.shake * 9;
        g.save();
        g.translate(planeX + Math.sin(time / 23) * shake, planeY + Math.cos(time / 17) * shake);
        g.rotate(flight.crashed ? 0.5 : -flight.climb * 0.42);
        g.scale(size, size);
        plane(Math.max(0, Math.min(1, (0.25 - alt) * 8)), time, burning);
        g.restore();

        if (flight.crashed) explosion(planeX + 20 * size, planeY, size, flight.crashTime);

        // Feuerwehr nach der Notlandung
        if (flight.landed && flight.emergency) {
            const arrive = Math.min(1, flight.rest / 1.4);
            text('🚒', W - (W - planeX - 180 * size) * arrive, ground + 30 * size, 60 * size, '#fff');
        }

        // rotes Blinken bei Feuer
        if (flight.fire && !flight.crashed) {
            g.fillStyle = `rgba(229, 62, 62, ${0.08 + 0.12 * Math.abs(Math.sin(time / 160))})`;
            g.fillRect(0, 0, W, H);
        }

        // Anzeigen wie im Cockpit
        g.fillStyle = 'rgba(10, 25, 50, 0.6)';
        g.fillRect(10, 10, 168, 86);
        text(`HÖHE  ${Math.round(alt * 10000)} m`, 20, 28, 16, '#9ae6b4', 150, 'left');
        text(`TEMPO ${Math.round(flight.speed * 850)} km/h`, 20, 52, 16, '#9ae6b4', 150, 'left');
        text(`⭐ ${flight.stars} von ${stars.length}`, 20, 76, 16, '#ffd43b', 150, 'left');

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

        let message, help;
        const secondsLeft = Math.max(0, Math.ceil(FIRE_LIMIT - flight.fireTime));
        if (flight.crashed) {
            message = flight.crashText;
            help = flight.crashTime > 1.6 ? 'Du kannst es nochmal versuchen.' : '';
        } else if (flight.landed) {
            message = flight.rating;
            help = `Willkommen in der ${to}! ⭐ ${flight.stars} von ${stars.length}`;
        } else if (!flight.airborne) {
            message = `🧑‍✈️ Willkommen bei ${airline}!`;
            help = flight.speed > 0.6 ? '🛫 Jetzt gedrückt halten und abheben!' : 'Gleich geht es los …';
        } else if (flight.fire) {
            message = flight.hintTime ? flight.hint : '🔥 Das Triebwerk brennt! Notlandung!';
            help = `Sinken lassen und sanft aufsetzen, auch auf dem Feld! Noch ${secondsLeft} s`;
        } else if (way < LANDING_FROM - 14) {
            message = flight.hintTime ? flight.hint : '⭐ Sammle die Sterne!';
            help = 'Gedrückt halten = hoch · Loslassen = runter';
        } else {
            message = flight.hintTime ? flight.hint : '🛬 Jetzt auf der Bahn landen!';
            help = 'Sinken lassen und kurz antippen, dann wird es weich';
        }
        g.shadowColor = 'rgba(10, 25, 50, 0.9)';
        g.shadowBlur = 8;
        text(message, W / 2, 122, Math.min(26, W / 17), '#fff', W - 20);
        text(help, W / 2, 154, Math.min(17, W / 25), '#fff', W - 20);
        g.shadowBlur = 0;

        // für Tests: was gerade passiert
        const phase = flight.crashed ? 'abgestürzt' : flight.landed ? 'gelandet' : flight.airborne ? 'fliegt' : 'rollt';
        box.dataset.state = `${way.toFixed(1)} ${alt.toFixed(2)} ${flight.climb.toFixed(2)} ${flight.stars} ${phase}${flight.fire ? ' feuer' : ''}`;
        box.dataset.rating = flight.crashed ? flight.crashText : flight.rating;
    }

    let last = performance.now();
    function frame(now) {
        if (finished || !box.isConnected) return;
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // nach Pausen nicht springen
        last = now;
        step(dt);
        draw(now);
        requestAnimationFrame(frame);
    }
    draw(0);
    requestAnimationFrame(frame);
};
