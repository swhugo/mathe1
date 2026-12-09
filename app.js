// Zwei Apps aus denselben Dateien: "Übung macht den Meister" und mit ?app=flugzeug die "Flugzeug-App".
// Punkte, Shop, Profilbild, Adventskalender und Spiele gehören zu beiden.
(function () {
    const planes = new URLSearchParams(window.location.search).get('app') === 'flugzeug';
    window.planeApp = planes;
    window.appTitle = planes ? '✈️ Plane App' : '📚 Practice makes perfect';
    window.inThisApp = subject => ['flugzeuge', 'fluglinien'].includes(subject) === planes;

    document.querySelectorAll('[data-subject]').forEach(button => {
        button.hidden = !window.inThisApp(button.dataset.subject);
    });
    document.title = planes ? 'Plane App' : 'Practice makes perfect';
    document.getElementById('pageTitle').textContent = window.appTitle;
    document.getElementById('planeGuideLink').hidden = !planes;
    const link = document.getElementById('appSwitch');
    link.textContent = planes ? '📚 To the Learn App' : '✈️ To the Plane App';
    link.href = planes ? 'index.html' : 'index.html?app=flugzeug';

    // Beim Wechseln fliegt man mit der eigenen Airline zur anderen App (flight.js).
    // Es ist ein Spiel, das man selbst startet, also läuft es auch bei "Bewegung reduzieren"
    // (dann ohne Wackeln). Geht etwas schief, wechselt die Seite trotzdem.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        if (document.querySelector('.flight')) return; // fliegt schon
        link.blur();
        const go = () => { window.location.href = link.href; };
        const games = window.matheGames; // Shop-Flugzeug, Stufen und Punkte
        // Ohne Flug übrig: kein Spiel, aber man kommt trotzdem in die andere App
        if (games && games.useFlight && !games.useFlight()) {
            const info = games.getFlightInfo();
            const overlay = document.createElement('div');
            overlay.className = 'flight-locked';
            const boxEl = document.createElement('div');
            boxEl.className = 'flight-locked-box';
            const title = document.createElement('h2');
            title.textContent = '✈️ No more flights today';
            const text = document.createElement('p');
            text.textContent = 'You have used your free flights for today. Answer ' + info.toNext + ' more questions correctly to get a new flight. Every day there are 2 free flights.';
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'To the other app without the game ➡️';
                        button.addEventListener('click', () => {
                go();
            });
            const stay = document.createElement('button');
            stay.type = 'button';
            stay.className = 'secondary';
            stay.textContent = 'Stay here';
            stay.addEventListener('click', () => overlay.remove());
            boxEl.append(title, text, button, stay);
            overlay.appendChild(boxEl);
            document.body.appendChild(overlay);
            return;
        }
        try {
            window.playFlight({
                pilot: document.getElementById('profileName').value.trim(),
                from: planes ? 'Plane App' : 'Learn App',
                to: planes ? 'Learn App' : 'Plane App',
                calm,
                plane: games ? games.getSkin('plane') : 'jet',
                color: games ? games.getSkin('planecolor') : 'standard',
                rank: games ? games.getSkin('rank') : 'copilot',
                unlocked: games && games.getFlightLevel ? games.getFlightLevel() : 1,
                unlock: level => games && games.unlockFlightLevel(level),
                reward: stars => (games && games.flightReward ? games.flightReward(stars) : 0),
                done: go
            });
        } catch (error) {
            document.querySelectorAll('.flight').forEach(box => box.remove());
            go();
        }
    });

    // nach "Zurück" im Browser neu laden, sonst zeigt die alte Seite alte Punkte und überschreibt die neuen
    window.addEventListener('pageshow', event => {
        if (event.persisted) window.location.reload();
    });
})();
