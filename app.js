// Two apps from the same files: "Practice makes perfect" and with ?app=flugzeug the "Plane App".
// Points, shop, profile picture, advent calendar and games belong to both.
// The Flight Simulator is a separate page (simulator.html) and is not part of these apps.
(function () {
    const mode = new URLSearchParams(window.location.search).get('app');
    const planes = mode === 'flugzeug';
    window.planeApp = planes;
    window.appTitle = planes ? '✈️ Plane App' : '📚 Practice makes perfect';
    window.inThisApp = subject => ['flugzeuge', 'fluglinien'].includes(subject) === planes;

    document.querySelectorAll('[data-subject]').forEach(button => {
        button.hidden = !window.inThisApp(button.dataset.subject);
    });
    document.title = planes ? 'Plane App' : 'Practice makes perfect';
    document.getElementById('pageTitle').textContent = window.appTitle;
    document.getElementById('planeGuideLink').hidden = !planes;

    // Switching between the learn app and the Plane App: the old short flight that you only watch
    const link = document.getElementById('appSwitch');
    link.textContent = planes ? '📚 To the Learn App' : '✈️ To the Plane App';
    link.href = planes ? 'index.html' : 'index.html?app=flugzeug';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    link.addEventListener('click', event => {
        if (calm || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!window.playFlightIntro) return;
        event.preventDefault();
        if (document.querySelector('.flight')) return; // already flying
        link.blur();
        try {
            window.playFlightIntro({
                pilot: document.getElementById('profileName').value.trim(),
                from: planes ? 'Plane App' : 'Learn App',
                to: planes ? 'Learn App' : 'Plane App',
                done: () => { window.location.href = link.href; }
            });
        } catch (error) {
            window.location.href = link.href;
        }
    });

    // after "Back" in the browser reload, otherwise the old page shows old points and overwrites the new ones
    window.addEventListener('pageshow', event => {
        if (event.persisted) window.location.reload();
    });
})();
