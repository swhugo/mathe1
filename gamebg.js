// Hintergründe für die Spiele, im Shop kaufbar. Alle sind eher dunkel, damit weiße Schrift gut lesbar ist.
(function () {
    // sky: Farben von oben nach unten, dots: kleine Punkte (Sterne, Blasen …), icon: Bild links oben
    const SCENES = {
        night: { sky: ['#0b1030', '#2c3e70'], dots: '#ffffff', icon: '🌙' },
        space: { sky: ['#000000', '#2a0a4a'], dots: '#ffe9a8', icon: '🪐' },
        sunset: { sky: ['#2d1b5e', '#c2410c'], icon: '🌇' },
        water: { sky: ['#0b6b93', '#04253f'], dots: '#9fe8ff', icon: '🐠' },
        forest: { sky: ['#06231a', '#1d6b3a'], dots: '#e8ff7a', icon: '🌲' },
        volcano: { sky: ['#1a0505', '#8b1e0f'], dots: '#ff9f45', icon: '🌋' }
    };

    // Malt den Hintergrund. false = kein gekaufter Hintergrund, das Spiel malt seinen eigenen.
    window.drawGameBackground = function (ctx, width, height, name) {
        const scene = SCENES[name];
        if (!scene) return false;
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, scene.sky[0]);
        sky.addColorStop(1, scene.sky[1]);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        if (scene.dots) {
            ctx.fillStyle = scene.dots;
            // feste Plätze, damit nichts flackert
            for (let i = 0; i < 30; i++) {
                const size = 1 + i % 3;
                ctx.fillRect((i * 137) % width, (i * 89) % height, size, size);
            }
        }
        ctx.save();
        ctx.font = `${Math.round(Math.min(width, height) * 0.18) + 6}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(scene.icon, width * 0.15, height * 0.35);
        ctx.restore();
        return true;
    };
})();
