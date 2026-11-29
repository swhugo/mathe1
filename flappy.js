// Flappy Bird – kostet 50 Punkte pro Runde, höchstens 3 Runden pro Tag.
// Steuerung: Leertaste, Klick oder Tippen.
(function () {
    const COST = 50;
    const LIMIT_MSG = 'Du hast heute schon 3 Mal gespielt. Komm morgen wieder!';
    const canvas = document.getElementById('flappyCanvas');
    const playBtn = document.getElementById('flappyPlayBtn');
    const info = document.getElementById('flappyInfo');
    const card = document.getElementById('flappyCard');
    const modal = document.getElementById('flappyModal');
    const closeBtn = document.getElementById('flappyCloseBtn');
    const msg = document.getElementById('arcadeMsg');
    if (!canvas || !playBtn || !card || !modal) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const GAP = 140, PIPE_W = 52, SPEED = 2.2, GRAVITY = 0.4, FLAP = -6.5;

    let bird, pipes, score, frame, running = false;
    let background = 'standard'; // im Shop änderbar

    const birdImage = new Image();
    birdImage.onload = () => { if (!running) draw(); };
    birdImage.src = 'flappybird.svg';

    function reset() {
        bird = { x: 70, y: H / 2, v: 0, r: 12 };
        pipes = [];
        score = 0;
        frame = 0;
    }

    function flap() { if (running) bird.v = FLAP; }

    function end() {
        running = false;
        window.matheGames.reportScore('flappy', score);
        const left = window.matheGames.getPlaysLeft('flappy');
        playBtn.style.display = left > 0 ? '' : 'none';
        info.textContent = `Game Over! Score: ${score} (Rekord: ${window.matheGames.getBest('flappy')}). ` + (left > 0
            ? `Nochmal spielen kostet ${COST} Punkte (heute noch ${left} Mal).`
            : LIMIT_MSG);
        draw();
    }

    function update() {
        frame++;
        bird.v += GRAVITY;
        bird.y += bird.v;
        if (frame % 90 === 1) {
            const top = 40 + Math.random() * (H - GAP - 80);
            pipes.push({ x: W, top, passed: false });
        }
        pipes.forEach(p => {
            p.x -= SPEED;
            if (!p.passed && p.x + PIPE_W < bird.x) { p.passed = true; score++; }
            const inX = bird.x + bird.r > p.x && bird.x - bird.r < p.x + PIPE_W;
            if (inX && (bird.y - bird.r < p.top || bird.y + bird.r > p.top + GAP)) end();
        });
        pipes = pipes.filter(p => p.x + PIPE_W > 0);
        if (bird.y + bird.r > H || bird.y - bird.r < 0) end();
    }

    // Ein Rohrstück im klassischen Look: grün mit Glanzstreifen und dunklem Rand
    function drawPipePart(x, y, w, h) {
        ctx.fillStyle = '#74bf2e';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#9ce659';
        ctx.fillRect(x + 6, y, 8, h);
        ctx.fillStyle = '#558022';
        ctx.fillRect(x + w - 12, y, 8, h);
        ctx.strokeStyle = '#533846';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    }

    function draw() {
        const own = window.drawGameBackground(ctx, W, H, background);
        if (!own) {
            ctx.fillStyle = '#70c5ce';
            ctx.fillRect(0, 0, W, H);
        }
        pipes.forEach(p => {
            const bottom = p.top + GAP;
            drawPipePart(p.x, -2, PIPE_W, p.top - 18);
            drawPipePart(p.x - 3, p.top - 20, PIPE_W + 6, 20);
            drawPipePart(p.x, bottom + 20, PIPE_W, H - bottom - 18);
            drawPipePart(p.x - 3, bottom, PIPE_W + 6, 20);
        });
        // Vogel: neigt sich beim Steigen nach oben und beim Fallen nach unten
        ctx.save();
        ctx.translate(bird.x, bird.y);
        ctx.rotate(Math.max(-0.4, Math.min(bird.v * 0.08, 1)));
        ctx.imageSmoothingEnabled = false;
        if (own) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; } // damit man den Vogel gut sieht
        if (birdImage.complete) ctx.drawImage(birdImage, -17, -12, 34, 24);
        ctx.restore();
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000';
        ctx.strokeText(String(score), W / 2, 45);
        ctx.fillStyle = '#fff';
        ctx.fillText(String(score), W / 2, 45);
    }

    function loop() {
        if (!running) return;
        update();
        if (running) { draw(); requestAnimationFrame(loop); }
    }

    function startRound() {
        const api = window.matheGames;
        if (!api || api.getPlaysLeft('flappy') <= 0 || !api.spendPoints(COST)) return false;
        api.usePlay('flappy');
        const skin = api.getSkin('bird'); // Vogelfarbe aus dem Shop
        if (birdImage.getAttribute('src') !== skin) birdImage.src = skin;
        background = api.getSkin('gamebg');
        reset();
        running = true;
        playBtn.style.display = 'none';
        info.textContent = 'Leertaste / Klick = flattern';
        loop();
        return true;
    }

    // Klick auf die Spielkarte: 50 Punkte bezahlen, Spiel öffnen
    card.addEventListener('click', () => {
        card.blur(); // sonst startet die Leertaste nach Game Over aus Versehen eine neue Runde
        const api = window.matheGames;
        if (api && api.getPlaysLeft('flappy') <= 0) {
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
            info.textContent = window.matheGames.getPlaysLeft('flappy') <= 0
                ? LIMIT_MSG
                : `Du brauchst ${COST} Punkte für eine neue Runde.`;
        }
    });

    closeBtn.addEventListener('click', () => {
        running = false;
        modal.style.display = 'none';
    });

    canvas.addEventListener('pointerdown', flap);
    document.addEventListener('keydown', e => {
        if (e.code === 'Space' && running) { e.preventDefault(); flap(); }
    });

    reset();
    draw();
})();
