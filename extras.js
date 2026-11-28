// Extras: Konfetti und Töne, Tage in Folge, Abzeichen, Shop und ein Punkt pro richtiger Antwort.
// script.js ruft createExtras auf und gibt die Funktionen mit, die dafür gebraucht werden.
window.createExtras = function (core) {
    'use strict';

    const KEY = 'mathe_extras';

    const SHOP = {
        bird: {
            title: 'Flappy Bird Farbe',
            items: [
                { id: 'bird-yellow', name: 'Gelber Vogel', price: 0, value: 'flappybird.svg' },
                { id: 'bird-red', name: 'Roter Vogel', price: 20, value: 'flappybird-red.svg' },
                { id: 'bird-blue', name: 'Blauer Vogel', price: 20, value: 'flappybird-blue.svg' }
            ]
        },
        wave: {
            title: 'Wave Spur',
            items: [
                { id: 'wave-cyan', name: 'Türkise Spur', price: 0, value: '#00f0ff' },
                { id: 'wave-pink', name: 'Pinke Spur', price: 20, value: '#ff4fd8' },
                { id: 'wave-gold', name: 'Goldene Spur', price: 30, value: '#ffd700' }
            ]
        },
        background: {
            title: 'Hintergrund',
            items: [
                { id: 'bg-planes', name: 'Flugzeuge', price: 0, value: 'planes' },
                { id: 'bg-space', name: 'Weltall', price: 30, value: 'space' },
                { id: 'bg-water', name: 'Unter Wasser', price: 30, value: 'water' }
            ]
        }
    };

    const subjectCount = (d, subject) => d.subjects[subject] || 0;

    const BADGES = [
        { id: 'first', icon: '🌱', name: 'Erster Treffer', text: '1 richtige Antwort', done: d => d.total >= 1 },
        { id: 'ten', icon: '🐝', name: 'Fleißig', text: '10 richtige Antworten', done: d => d.total >= 10 },
        { id: 'hundred', icon: '💯', name: 'Hundert', text: '100 richtige Antworten', done: d => d.total >= 100 },
        { id: 'math', icon: '🧮', name: 'Mathe-Meister', text: '50 richtige in Mathe', done: d => subjectCount(d, 'mathe') >= 50 },
        { id: 'french', icon: '🥐', name: 'Französisch-Meister', text: '50 richtige in Französisch', done: d => subjectCount(d, 'franzoesisch') >= 50 },
        { id: 'english', icon: '☕', name: 'Englisch-Meister', text: '50 richtige in Englisch', done: d => subjectCount(d, 'englisch') >= 50 },
        { id: 'german', icon: '📖', name: 'Deutsch-Meister', text: '50 richtige in Deutsch', done: d => subjectCount(d, 'deutsch') >= 50 },
        { id: 'streak3', icon: '🔥', name: 'Dranbleiber', text: '3 Tage in Folge geübt', done: d => d.streak >= 3 },
        { id: 'streak7', icon: '🚀', name: 'Eine ganze Woche', text: '7 Tage in Folge geübt', done: d => d.streak >= 7 },
        { id: 'perfect', icon: '💎', name: 'Fehlerfrei', text: 'Eine Liste mit mindestens 5 Wörtern ohne Fehler', done: d => d.perfect },
        { id: 'shopper', icon: '🛍️', name: 'Erster Einkauf', text: 'Etwas im Shop gekauft', done: d => d.owned.length > 0 },
        { id: 'flappy', icon: '🐤', name: 'Flappy-Profi', text: '10 Punkte in Flappy Bird', done: d => d.flappyBest >= 10 },
        { id: 'wave', icon: '🌊', name: 'Wave-Profi', text: '50 Punkte in Wave', done: d => d.waveBest >= 50 }
    ];

    const $ = id => document.getElementById(id);

    function defaults() {
        return {
            total: 0, subjects: {}, streak: 0, lastDay: '', sound: true, perfect: false,
            flappyBest: 0, waveBest: 0, owned: [], badges: [],
            skins: { bird: 'bird-yellow', wave: 'wave-cyan', background: 'bg-planes' }
        };
    }

    // Ein veränderter Eintrag ist ungültig, dann wird neu angefangen
    function load() {
        try {
            const value = core.unsign(localStorage.getItem(KEY));
            if (value !== null) return Object.assign(defaults(), JSON.parse(value));
        } catch (e) {}
        return defaults();
    }

    const data = load();

    function save() {
        try { localStorage.setItem(KEY, core.sign(JSON.stringify(data))); } catch (e) {}
    }

    // --- Töne ---
    let audio = null;

    function tone(frequency, delay, duration, type) {
        const start = audio.currentTime + delay;
        const oscillator = audio.createOscillator();
        const volume = audio.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.12, start);
        volume.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(volume).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
    }

    function playSound(correct) {
        if (!data.sound) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            audio.resume();
            if (correct) {
                tone(880, 0, 0.15, 'sine');
                tone(1320, 0.1, 0.25, 'sine');
            } else {
                tone(200, 0, 0.25, 'triangle');
            }
        } catch (e) {}
    }

    // --- Konfetti ---
    function confetti(amount) {
        const box = document.createElement('div');
        box.className = 'confetti';
        const colors = ['#e53e3e', '#3182ce', '#38a169', '#ecc94b', '#ed64a6'];
        for (let i = 0; i < amount; i++) {
            const piece = document.createElement('span');
            piece.style.left = Math.random() * 100 + '%';
            piece.style.background = colors[i % colors.length];
            piece.style.animationDelay = Math.random() * 0.3 + 's';
            box.appendChild(piece);
        }
        document.body.appendChild(box);
        setTimeout(() => box.remove(), 1800);
    }

    // --- Abzeichen ---
    let toastTimer = 0;

    function checkBadges() {
        const fresh = BADGES.filter(b => !data.badges.includes(b.id) && b.done(data));
        if (fresh.length === 0) return;
        fresh.forEach(b => data.badges.push(b.id));
        const toast = $('toast');
        toast.textContent = 'Neues Abzeichen: ' + fresh.map(b => b.icon + ' ' + b.name).join(', ');
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
    }

    function renderBadges() {
        $('badgeTitle').textContent = `🏅 Abzeichen (${data.badges.length} von ${BADGES.length})`;
        const list = $('badgeList');
        list.textContent = '';
        BADGES.forEach(b => {
            const have = data.badges.includes(b.id);
            const item = document.createElement('li');
            item.className = have ? 'have' : '';
            const name = document.createElement('strong');
            name.textContent = (have ? b.icon : '🔒') + ' ' + b.name;
            const text = document.createElement('span');
            text.textContent = b.text;
            item.append(name, text);
            list.appendChild(item);
        });
    }

    // --- Tage in Folge ---
    function yesterday() {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        return core.today(date);
    }

    function currentStreak() {
        return data.lastDay === core.today() || data.lastDay === yesterday() ? data.streak : 0;
    }

    function countDay() {
        if (data.lastDay === core.today()) return;
        data.streak = data.lastDay === yesterday() ? data.streak + 1 : 1;
        data.lastDay = core.today();
    }

    // --- Shop ---
    function selectedItem(type) {
        const items = SHOP[type].items;
        return items.find(item => item.id === data.skins[type]) || items[0];
    }

    function applySkins() {
        document.body.dataset.bg = selectedItem('background').value;
        document.querySelectorAll('[data-skin="bird"]').forEach(img => {
            const src = selectedItem('bird').value;
            if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        });
    }

    function chooseItem(type, item) {
        $('shopMsg').textContent = '';
        if (item.price > 0 && !data.owned.includes(item.id)) {
            if (core.getPoints() < item.price) {
                $('shopMsg').textContent = `Du brauchst ${item.price} Punkte (du hast ${core.getPoints()}).`;
                return;
            }
            if (!confirm(`${item.name} für ${item.price} Punkte kaufen?`)) return;
            if (!core.spendPoints(item.price)) return;
            data.owned.push(item.id);
        }
        data.skins[type] = item.id;
        checkBadges();
        save();
        render();
    }

    function renderShop() {
        const shop = $('shopItems');
        shop.textContent = '';
        Object.entries(SHOP).forEach(([type, group]) => {
            const heading = document.createElement('h3');
            heading.textContent = group.title;
            shop.appendChild(heading);
            group.items.forEach(item => {
                const row = document.createElement('div');
                row.className = 'shop-row';
                const name = document.createElement('span');
                name.textContent = item.name;
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.item = item.id;
                const active = selectedItem(type) === item;
                const owned = item.price === 0 || data.owned.includes(item.id);
                button.textContent = active ? '✓ Aktiv' : owned ? 'Benutzen' : `Kaufen (${item.price} ⭐)`;
                button.disabled = active;
                button.addEventListener('click', () => chooseItem(type, item));
                row.append(name, button);
                shop.appendChild(row);
            });
        });
    }

    function render() {
        const days = currentStreak();
        $('dayStreak').textContent = `🔥 ${days} Tag${days === 1 ? '' : 'e'} in Folge`;
        $('statusPoints').textContent = `⭐ ${core.getPoints()} Punkte`;
        $('soundBtn').textContent = data.sound ? '🔔 Töne an' : '🔕 Töne aus';
        applySkins();
        renderShop();
        renderBadges();
    }

    $('soundBtn').addEventListener('click', () => {
        data.sound = !data.sound;
        save();
        render();
    });

    // Abzeichen nachholen, falls schon welche verdient sind
    checkBadges();
    render();

    return {
        render,
        // Jede richtige Antwort gibt 1 Punkt; true, wenn er gutgeschrieben wurde
        correctAnswer(subject) {
            data.total++;
            data.subjects[subject] = subjectCount(data, subject) + 1;
            countDay();
            playSound(true);
            confetti(40);
            const gotPoint = core.addPoints(1);
            checkBadges();
            save();
            render();
            return gotPoint;
        },
        wrongAnswer() {
            playSound(false);
        },
        listFinished(words, mistakes) {
            confetti(120);
            if (words >= 5 && mistakes === 0) data.perfect = true;
            checkBadges();
            save();
            render();
        },
        gameScore(game, score) {
            const key = game + 'Best';
            data[key] = Math.max(data[key] || 0, score);
            checkBadges();
            save();
            render();
        },
        getSkin(type) {
            return selectedItem(type).value;
        }
    };
};
