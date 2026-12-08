// Zwei Apps aus denselben Dateien: "Übung macht den Meister" und mit ?app=flugzeug die "Flugzeug-App".
// Punkte, Shop, Profilbild, Adventskalender und Spiele gehören zu beiden.
(function () {
    const planes = new URLSearchParams(window.location.search).get('app') === 'flugzeug';
    window.planeApp = planes;
    window.appTitle = planes ? '✈️ Flugzeug-App' : '📚 Übung macht den Meister';
    window.inThisApp = subject => ['flugzeuge', 'fluglinien'].includes(subject) === planes;

    document.querySelectorAll('[data-subject]').forEach(button => {
        button.hidden = !window.inThisApp(button.dataset.subject);
    });
    document.title = planes ? 'Flugzeug-App' : 'Übung macht den Meister';
    document.getElementById('pageTitle').textContent = window.appTitle;
    document.getElementById('planeGuideLink').hidden = !planes;
    const link = document.getElementById('appSwitch');
    link.textContent = planes ? '📚 Zur Lern-App' : '✈️ Zur Flugzeug-App';
    link.href = planes ? 'index.html' : 'index.html?app=flugzeug';

    // Beim Wechseln fliegt man mit der eigenen Airline zur anderen App (flight.js).
    // Wer im Gerät Bewegungen ausgeschaltet hat, wechselt ohne Animation.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    link.addEventListener('click', event => {
        if (calm || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        if (document.querySelector('.flight')) return; // fliegt schon
        link.blur();
        window.playFlight({
            pilot: document.getElementById('profileName').value.trim(),
            from: planes ? 'Flugzeug-App' : 'Lern-App',
            to: planes ? 'Lern-App' : 'Flugzeug-App',
            done: () => { window.location.href = link.href; }
        });
    });

    // nach "Zurück" im Browser neu laden, sonst zeigt die alte Seite alte Punkte und überschreibt die neuen
    window.addEventListener('pageshow', event => {
        if (event.persisted) window.location.reload();
    });
})();
