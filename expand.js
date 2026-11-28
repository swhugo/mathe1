// Vollbild: Knopf drücken, damit die Seite den ganzen Bildschirm füllt. Nochmal drücken oder Esc = zurück.
(function () {
    const button = document.getElementById('expandBtn');
    if (!button) return;

    function show(expanded) {
        document.body.classList.toggle('expanded', expanded);
        button.textContent = expanded ? '✕ Verkleinern' : '⛶ Vollbild';
    }

    // Wie stark vergrößert wird, hängt von der Bildschirmgröße ab
    function updateScale() {
        const limit = value => Math.max(1, Math.min(1.25, value)); // höchstens 25 % größer
        const style = document.body.style;
        style.setProperty('--scale', limit(window.innerWidth / 1200));
        // Spielfenster nur so groß, dass sie ganz auf den Bildschirm passen
        style.setProperty('--window-scale', limit(Math.min(window.innerWidth / 700, window.innerHeight / 700)));
    }
    window.addEventListener('resize', updateScale);
    updateScale();

    button.addEventListener('click', () => {
        const expand = !document.body.classList.contains('expanded');
        show(expand);
        // zusätzlich die Leisten des Browsers ausblenden, wenn er das erlaubt
        const root = document.documentElement;
        if (expand && root.requestFullscreen) root.requestFullscreen().catch(() => {});
        if (!expand && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });

    // Vollbild wurde mit Esc verlassen
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) show(false);
    });
})();
