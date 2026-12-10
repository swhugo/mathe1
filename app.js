// Three apps from the same files:
//   index.html                 "Practice makes perfect" (the learn app)
//   index.html?app=flugzeug    the "Plane App"
//   index.html?app=simulator   the "Flight Simulator" with the flight game
// Points, shop, profile picture, advent calendar and games belong to all of them.
(function () {
    const mode = new URLSearchParams(window.location.search).get('app');
    const sim = mode === 'simulator';
    const planes = mode === 'flugzeug';
    window.planeApp = planes || sim;   // the hangar with your own plane is in the shop
    window.simApp = sim;
    window.appTitle = sim ? '🛫 Flight Simulator' : planes ? '✈️ Plane App' : '📚 Practice makes perfect';
    window.inThisApp = subject => !sim && ['flugzeuge', 'fluglinien'].includes(subject) === planes;

    document.querySelectorAll('[data-subject]').forEach(button => {
        button.hidden = !window.inThisApp(button.dataset.subject);
    });
    document.title = sim ? 'Flight Simulator' : planes ? 'Plane App' : 'Practice makes perfect';
    document.getElementById('pageTitle').textContent = window.appTitle;
    document.getElementById('planeGuideLink').hidden = !planes;
    document.body.classList.toggle('sim-app', sim);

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
                from: sim ? 'Flight Simulator' : planes ? 'Plane App' : 'Learn App',
                to: planes ? 'Learn App' : 'Plane App',
                done: () => { window.location.href = link.href; }
            });
        } catch (error) {
            window.location.href = link.href;
        }
    });

    // No app links to the Flight Simulator: you only get there with the address index.html?app=simulator

    // The Flight Simulator: a start page with one big button for the flight game
    if (sim) {
        const subtitle = document.getElementById('pageSubtitle');
        if (subtitle) subtitle.textContent = 'Fly your own plane: pushback, taxi, takeoff, radio and landing!';
        const panel = document.createElement('section');
        panel.className = 'sim-panel';
        const startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'sim-start';
        startBtn.textContent = '🛫 Start a flight';
        const tips = document.createElement('p');
        tips.className = 'sim-tips';
        tips.textContent = 'Buy planes, colours and the captain seat in the shop. You get new flights by answering questions in the Learn App or the Plane App.';
        panel.append(startBtn, tips);
        const chooser = document.getElementById('subjectChooser');
        chooser.parentNode.insertBefore(panel, chooser);

        startBtn.addEventListener('click', () => {
            if (document.querySelector('.flight')) return;
            startBtn.blur();
            const games = window.matheGames; // shop plane, levels and points
            const again = () => { window.location.reload(); };
            if (games && games.useFlight && !games.useFlight()) {
                const info = games.getFlightInfo();
                const overlay = document.createElement('div');
                overlay.className = 'flight-locked';
                const boxEl = document.createElement('div');
                boxEl.className = 'flight-locked-box';
                const title = document.createElement('h2');
                title.textContent = '✈️ No more flights today';
                const text = document.createElement('p');
                text.textContent = 'You have used your free flights for today. Answer ' + info.toNext + ' more questions correctly in the Learn App or the Plane App to get a new flight. Every day there are 2 free flights.';
                const ok = document.createElement('button');
                ok.type = 'button';
                ok.textContent = 'OK';
                ok.addEventListener('click', () => overlay.remove());
                boxEl.append(title, text, ok);
                overlay.appendChild(boxEl);
                document.body.appendChild(overlay);
                return;
            }
            try {
                window.playFlight({
                    pilot: document.getElementById('profileName').value.trim(),
                    from: 'Istanbul',
                    to: 'Antalya',
                    calm,
                    plane: games ? games.getSkin('plane') : 'jet',
                    color: games ? games.getSkin('planecolor') : 'standard',
                    rank: games ? games.getSkin('rank') : 'copilot',
                    unlocked: games && games.getFlightLevel ? games.getFlightLevel() : 1,
                    unlock: level => games && games.unlockFlightLevel(level),
                    reward: stars => (games && games.flightReward ? games.flightReward(stars) : 0),
                    done: again
                });
            } catch (error) {
                document.querySelectorAll('.flight').forEach(box => box.remove());
            }
        });
    }

    // after "Back" in the browser reload, otherwise the old page shows old points and overwrites the new ones
    window.addEventListener('pageshow', event => {
        if (event.persisted) window.location.reload();
    });
})();
