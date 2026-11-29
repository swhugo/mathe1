// Dino-Sprung – kostet 50 Punkte pro Runde, höchstens 3 Runden pro Tag.
// Steuerung: Leertaste, Pfeil hoch, Klick oder Tippen = springen.
(function () {
    const COST = 50;
    const LIMIT_MSG = 'Du hast heute schon 3 Mal gespielt. Komm morgen wieder!';
    const canvas = document.getElementById('dinoCanvas');
    const playBtn = document.getElementById('dinoPlayBtn');
    const info = document.getElementById('dinoInfo');
    const card = document.getElementById('dinoCard');
    const modal = document.getElementById('dinoModal');
    const closeBtn = document.getElementById('dinoCloseBtn');
    const msg = document.getElementById('arcadeMsg');
    if (!canvas || !playBtn || !card || !modal) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const GROUND = H - 30, DINO_X = 50, DINO_W = 44, DINO_H = 44;
    const GRAVITY = 0.6, JUMP = -11, START_SPEED = 6, MAX_SPEED = 12;
    const STEP_MS = 1000 / 60; // gleich schnell auf jedem Bildschirm

    let height, velocity, cacti, distance, speed, nextGap, running = false, started = false;
    let rafId = 0, lastTime = 0, waiting = 0;
    let background = 'standard'; // im Shop änderbar

    const dinoImage = new Image();
    dinoImage.onload = () => { if (!running) draw(); };
    dinoImage.src = 'dino.svg';

    function reset() {
        height = 0; // Höhe über dem Boden
        velocity = 0;
        cacti = [];
        distance = 0;
        speed = START_SPEED;
        nextGap = 0;
        started = false;
    }

    function score() { return Math.floor(distance / 60); }

    function end() {
        running = false;
        window.matheGames.reportScore('dino', score());
        const left = window.matheGames.getPlaysLeft('dino');
        playBtn.style.display = left > 0 ? '' : 'none';
        info.textContent = `Game Over! Score: ${score()} (Rekord: ${window.matheGames.getBest('dino')}). ` + (left > 0
            ? `Nochmal spielen kostet ${COST} Punkte (heute noch ${left} Mal).`
            : LIMIT_MSG);
    }

    function update() {
        if (!started) return; // wartet auf den ersten Sprung
        distance += speed;
        speed = Math.min(MAX_SPEED, START_SPEED + distance / 1500);

        velocity += GRAVITY;
        height = Math.max(0, height - velocity);
        if (height === 0) velocity = 0;

        nextGap -= speed;
        if (nextGap <= 0) {
            cacti.push({ x: W, w: 14 + Math.random() * 18, h: 25 + Math.random() * 20 });
            // Abstand so groß, dass man dazwischen landen kann
            nextGap = speed * 45 + Math.random() * 180;
        }
        cacti.forEach(c => { c.x -= speed; });
        cacti = cacti.filter(c => c.x + c.w > 0);

        // Trefferfläche etwas kleiner als das Bild, damit es fair ist
        const hit = cacti.some(c => c.x < DINO_X + DINO_W - 10 && c.x + c.w > DINO_X + 10 && height < c.h - 6);
        if (hit) end();
    }

    function draw() {
        const own = window.drawGameBackground(ctx, W, H, background);
        if (!own) {
            ctx.fillStyle = '#f7f7f7';
            ctx.fillRect(0, 0, W, H);
        }
        const ink = own ? '#ffffff' : '#535353'; // Boden und Schrift
        ctx.fillStyle = ink;
        ctx.fillRect(0, GROUND, W, 2);
        for (let x = -(distance % 40); x < W; x += 40) ctx.fillRect(x, GROUND + 8, 8, 2);
        ctx.fillStyle = own ? '#6ee86e' : '#2f8f3a';
        cacti.forEach(c => {
            const trunk = c.w / 2;
            ctx.fillRect(c.x + trunk / 2, GROUND - c.h, trunk, c.h);
            ctx.fillRect(c.x, GROUND - c.h * 0.7, c.w, 5);
            ctx.fillRect(c.x, GROUND - c.h * 0.9, 4, c.h * 0.22);
            ctx.fillRect(c.x + c.w - 4, GROUND - c.h * 0.9, 4, c.h * 0.22);
        });
        ctx.imageSmoothingEnabled = false;
        ctx.save();
        if (own) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; } // damit man den Dino gut sieht
        if (dinoImage.complete) ctx.drawImage(dinoImage, DINO_X, GROUND - DINO_H - height, DINO_W, DINO_H);
        ctx.restore();
        ctx.fillStyle = ink;
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(String(score()), W - 12, 28);
        if (running && !started) {
            ctx.textAlign = 'center';
            ctx.fillText('Drücken zum Springen', W / 2, 70);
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
        if (!api || api.getPlaysLeft('dino') <= 0 || !api.spendPoints(COST)) return false;
        api.usePlay('dino');
        const skin = api.getSkin('dino'); // Dinofarbe aus dem Shop
        if (dinoImage.getAttribute('src') !== skin) dinoImage.src = skin;
        background = api.getSkin('gamebg');
        cancelAnimationFrame(rafId);
        reset();
        running = true;
        playBtn.style.display = 'none';
        info.textContent = 'Leertaste / Klick = springen';
        waiting = 0;
        lastTime = performance.now();
        draw();
        rafId = requestAnimationFrame(loop);
        return true;
    }

    function jump() {
        if (!running) return;
        started = true;
        if (height === 0) velocity = JUMP;
    }

    // Klick auf die Spielkarte: bezahlen, Spiel öffnen
    card.addEventListener('click', () => {
        card.blur(); // sonst startet die Leertaste nach Game Over aus Versehen eine neue Runde
        const api = window.matheGames;
        if (api && api.getPlaysLeft('dino') <= 0) {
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
            info.textContent = window.matheGames.getPlaysLeft('dino') <= 0
                ? LIMIT_MSG
                : `Du brauchst ${COST} Punkte für eine neue Runde.`;
        }
    });

    closeBtn.addEventListener('click', () => {
        running = false;
        modal.style.display = 'none';
    });

    canvas.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
    document.addEventListener('keydown', e => {
        if ((e.code === 'Space' || e.code === 'ArrowUp') && running) { e.preventDefault(); jump(); }
    });

    reset();
    draw();
})();
