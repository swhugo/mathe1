// Flappy Bird – kostet 20 Punkte pro Runde. Steuerung: Leertaste, Klick oder Tippen.
(function () {
    const COST = 20;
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

    let bird, pipes, score, frame, running = false, best = 0;

    function reset() {
        bird = { x: 70, y: H / 2, v: 0, r: 12 };
        pipes = [];
        score = 0;
        frame = 0;
    }

    function flap() { if (running) bird.v = FLAP; }

    function end() {
        running = false;
        best = Math.max(best, score);
        playBtn.style.display = '';
        info.textContent = `Game Over! Score: ${score} (Bestwert: ${best}). Nochmal spielen kostet ${COST} Punkte.`;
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

    function draw() {
        ctx.fillStyle = '#70c5ce';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#2ecc40';
        pipes.forEach(p => {
            ctx.fillRect(p.x, 0, PIPE_W, p.top);
            ctx.fillRect(p.x, p.top + GAP, PIPE_W, H - p.top - GAP);
        });
        ctx.fillStyle = '#ffdc00';
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.fillRect(bird.x + 4, bird.y - 5, 3, 3);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(score), W / 2, 40);
    }

    function loop() {
        if (!running) return;
        update();
        if (running) { draw(); requestAnimationFrame(loop); }
    }

    function startRound() {
        const api = window.matheGames;
        if (!api || !api.spendPoints(COST)) return false;
        reset();
        running = true;
        playBtn.style.display = 'none';
        info.textContent = 'Leertaste / Klick = flattern';
        loop();
        return true;
    }

    // Klick auf die Spielkarte: 20 Punkte bezahlen, Spiel öffnen
    card.addEventListener('click', () => {
        const api = window.matheGames;
        if (!api || api.getPoints() < COST) {
            msg.textContent = `Du brauchst ${COST} Punkte (du hast ${api ? api.getPoints() : 0}). Verbessere deinen Highscore, um Punkte zu sammeln!`;
            return;
        }
        msg.textContent = '';
        modal.style.display = 'flex';
        startRound();
    });

    playBtn.addEventListener('click', () => {
        if (running) return;
        if (!startRound()) info.textContent = `Du brauchst ${COST} Punkte für eine neue Runde.`;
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
