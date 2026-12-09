// Extras: Konfetti und Töne, Tage in Folge, Abzeichen, Shop und ein Punkt pro richtiger Antwort.
// script.js ruft createExtras auf und gibt die Funktionen mit, die dafür gebraucht werden.
window.createExtras = function (core) {
    'use strict';

    const KEY = 'mathe_extras';

    // Hintergrund aus vielen kleinen Flugzeugen
    function planePattern(sky, color) {
        const shape = 'M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';
        const planes = [[40, 40, 45, 2.2], [150, 75, 70, 1.4], [75, 150, 60, 1.7], [165, 170, 35, 1.1]]
            .map(([x, y, turn, size]) => `<path fill='${color}' d='${shape}' transform='translate(${x} ${y}) rotate(${turn}) scale(${size}) translate(-12 -12)'/>`)
            .join('');
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='${sky}'/>${planes}</svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
    }

    const SHOP = {
        avatar: {
            title: 'Avatar for your profile',
            items: [
                { id: 'avatar-smile', name: 'Smile', price: 0, value: '🙂' },
                { id: 'avatar-cat', name: 'Cat', price: 110, value: '🐱' },
                { id: 'avatar-dog', name: 'Dog', price: 110, value: '🐶' },
                { id: 'avatar-frog', name: 'Frog', price: 115, value: '🐸' },
                { id: 'avatar-fox', name: 'Fox', price: 120, value: '🦊' },
                { id: 'avatar-panda', name: 'Panda', price: 125, value: '🐼' },
                { id: 'avatar-robot', name: 'Robot', price: 130, value: '🤖' },
                { id: 'avatar-lion', name: 'Lion', price: 135, value: '🦁' },
                { id: 'avatar-ninja', name: 'Ninja', price: 140, value: '🥷' },
                { id: 'avatar-astronaut', name: 'Astronaut', price: 150, value: '🧑‍🚀' },
                { id: 'avatar-wizard', name: 'Wizard', price: 160, value: '🧙' },
                { id: 'avatar-unicorn', name: 'Unicorn', price: 175, value: '🦄' },
                { id: 'avatar-dragon', name: 'Dragon', price: 200, value: '🐉' },
                { id: 'avatar-crown', name: 'Crown', price: 250, value: '👑' }
            ]
        },
        bird: {
            title: 'Flappy Bird color',
            items: [
                { id: 'bird-yellow', name: 'Yellow', price: 0, value: 'flappybird.svg' },
                { id: 'bird-red', name: 'Red', price: 120, value: 'flappybird-red.svg' },
                { id: 'bird-blue', name: 'Blue', price: 120, value: 'flappybird-blue.svg' },
                { id: 'bird-green', name: 'Green', price: 125, value: 'flappybird-green.svg' },
                { id: 'bird-pink', name: 'Pink', price: 130, value: 'flappybird-pink.svg' },
                { id: 'bird-purple', name: 'Purple', price: 135, value: 'flappybird-purple.svg' },
                { id: 'bird-black', name: 'Black', price: 150, value: 'flappybird-black.svg' }
            ]
        },
        wave: {
            title: 'Wave trail',
            items: [
                { id: 'wave-cyan', name: 'Turquoise', price: 0, value: '#00f0ff' },
                { id: 'wave-pink', name: 'Pink', price: 120, value: '#ff4fd8' },
                { id: 'wave-green', name: 'Green', price: 120, value: '#39ff14' },
                { id: 'wave-orange', name: 'Orange', price: 125, value: '#ff8c1a' },
                { id: 'wave-red', name: 'Red', price: 125, value: '#ff3b3b' },
                { id: 'wave-gold', name: 'Gold', price: 130, value: '#ffd700' },
                { id: 'wave-white', name: 'White', price: 140, value: '#ffffff' }
            ]
        },
        dino: {
            title: 'Dino color',
            items: [
                { id: 'dino-grey', name: 'Grey', price: 0, value: 'dino.svg' },
                { id: 'dino-green', name: 'Green', price: 120, value: 'dino-green.svg' },
                { id: 'dino-blue', name: 'Blue', price: 120, value: 'dino-blue.svg' },
                { id: 'dino-red', name: 'Red', price: 125, value: 'dino-red.svg' },
                { id: 'dino-purple', name: 'Purple', price: 130, value: 'dino-purple.svg' },
                { id: 'dino-gold', name: 'Gold', price: 160, value: 'dino-gold.svg' }
            ]
        },
        gamebg: {
            title: 'Background for the games',
            items: [
                { id: 'gamebg-standard', name: 'Normal', price: 0, value: 'standard' },
                { id: 'gamebg-night', name: 'Night', price: 130, value: 'night' },
                { id: 'gamebg-sunset', name: 'Sunset glow', price: 130, value: 'sunset' },
                { id: 'gamebg-water', name: 'Sea', price: 140, value: 'water' },
                { id: 'gamebg-forest', name: 'Forest', price: 140, value: 'forest' },
                { id: 'gamebg-space', name: 'Space', price: 150, value: 'space' },
                { id: 'gamebg-volcano', name: 'Volcano', price: 160, value: 'volcano' }
            ]
        },
        confetti: {
            title: 'Confetti',
            items: [
                { id: 'confetti-colors', name: 'Colorful', price: 0, value: 'colors' },
                { id: 'confetti-stars', name: 'Stars', price: 125, value: '⭐' },
                { id: 'confetti-hearts', name: 'Hearts', price: 125, value: '❤️' },
                { id: 'confetti-balloons', name: 'Ballons', price: 130, value: '🎈' },
                { id: 'confetti-pizza', name: 'Pizza', price: 140, value: '🍕' },
                { id: 'confetti-football', name: 'Footballs', price: 140, value: '⚽' }
            ]
        },
        music: {
            title: 'Music',
            items: [
                { id: 'music-calm', name: 'Calm', price: 0, value: 'calm', icon: '🎵' },
                { id: 'music-happy', name: 'Happy', price: 130, value: 'happy', icon: '😄' },
                { id: 'music-space', name: 'Outer space', price: 140, value: 'space', icon: '🚀' },
                { id: 'music-arcade', name: 'Video game', price: 150, value: 'arcade', icon: '🕹️' },
                { id: 'music-winter', name: 'Winter bells', price: 160, value: 'winter', icon: '🔔' },
                { id: 'music-adventure', name: 'Adventure', price: 180, value: 'adventure', icon: '🗺️' },
                { id: 'music-lofi', name: 'Lo-Fi Chill', price: 190, value: 'lofi', icon: '☕' },
                { id: 'music-disco', name: 'Disco', price: 220, value: 'disco', icon: '🪩' },
                { id: 'music-techno', name: 'Techno', price: 250, value: 'techno', icon: '🎧' },
                { id: 'music-rock', name: 'Rock', price: 280, value: 'rock', icon: '🎸' },
                { id: 'music-christmas', name: 'Merry Christmas', price: 1500, value: 'christmas', icon: '🎄', special: true }
            ]
        },
        background: {
            title: 'Background',
            items: [
                { id: 'bg-planes', name: 'Planes', price: 0, value: 'planes' },
                { id: 'bg-normal', name: 'Normal', price: 0, value: 'normal' },
                { id: 'bg-space', name: 'Space', price: 130, value: 'space' },
                { id: 'bg-water', name: 'Under water', price: 130, value: 'water' },
                { id: 'bg-sunset', name: 'Sunset', price: 130, value: 'sunset' },
                { id: 'bg-forest', name: 'Forest', price: 140, value: 'forest' },
                { id: 'bg-snow', name: 'Snow', price: 140, value: 'snow' },
                { id: 'bg-candy', name: 'Sweets', price: 150, value: 'candy' },
                { id: 'bg-rainbow', name: 'Rainbow', price: 180, value: 'rainbow' },
                // zwei Farbtöne (0–360) und ein Zeichen, gemalt von advent.js
                ...[
                    ['hearts', 'Hearts', 150, 330, 10, '❤️'],
                    ['football', 'Football', 160, 110, 150, '⚽'],
                    ['jungle', 'Jungle', 160, 140, 80, '🌴'],
                    ['pizza', 'Pizza party', 170, 15, 45, '🍕'],
                    ['dinos', 'Dinoland', 180, 90, 30, '🦖'],
                    ['unicorns', 'Unicorn world', 190, 280, 200, '🦄'],
                    ['galaxy', 'Galaxy', 200, 260, 320, '🪐'],
                    ['volcano', 'Volcano', 200, 0, 35, '🌋']
                ].map(([key, name, price, hue, secondHue, symbol]) => (
                    { id: 'bg-' + key, name, price, value: window.limitedArt.background(hue, secondHue, symbol) }
                )),
                // Flugzeug-Abteilung: gezeichnete Muster (Himmelfarbe, Flugzeugfarbe)
                ...[
                    ['nightflight', 'Night flight', 150, '#0b1030', '#ffe680'],
                    ['eveningsky', 'Evening sky', 150, '#e8734a', '#fff1d6'],
                    ['pinksky', 'Pink clouds', 160, '#f08bb4', '#ffffff'],
                    ['jetgreen', 'Camouflage', 170, '#4b5d3a', '#c9c39a'],
                    ['blueprint', 'Blueprint', 180, '#14508c', '#9fd0ff'],
                    ['goldjets', 'Gold flyers', 250, '#1c1c1c', '#ffcc33']
                ].map(([key, name, price, sky, color]) => (
                    { id: 'bg-' + key, name, price, value: planePattern(sky, color), hangar: 'pattern' }
                )),
                // Flugzeug-Abteilung: Fotos (gemeinfrei, im Ordner "hintergruende")
                ...[
                    ['f22', 'F-22 Raptor'], ['f35', 'F-35'], ['f14', 'F-14 Tomcat'], ['sr71', 'SR-71 Blackbird'],
                    ['a10', 'A-10 pair'], ['b52', 'B-52'], ['c17', 'C-17 squadron'], ['c5', 'C-5 Galaxy']
                ].map(([key, name]) => (
                    { id: 'bg-photo-' + key, name, price: 300, value: `url("hintergruende/${key}.jpg") center / cover fixed #5a6b7d`, hangar: 'photo' }
                ))
            ]
        }
    };

    // Limitierte Artikel aus dem Adventskalender (advent.js) eines Jahres in den Shop aufnehmen
    const adventYears = new Set();

    function addAdventYear(year) {
        if (adventYears.has(year)) return;
        adventYears.add(year);
        window.adventGifts(year).forEach(({ type, id, name, value }) => {
            SHOP[type].items.push({ id, name, price: 0, value, advent: true });
        });
    }

    // Das eigene Flugzeug für das Flugspiel (flight.js): Größe, Passagiere und Flugverhalten sind verschieden
    SHOP.plane = {
        title: '✈️ Your own plane',
        items: [
            { id: 'plane-jet', name: 'Standard jet', price: 0, value: 'jet' },
            { id: 'plane-prop', name: 'Propeller plane', price: 150, value: 'prop' },
            { id: 'plane-concorde', name: 'Supersonic jet', price: 450, value: 'concorde' },
            { id: 'plane-jumbo', name: 'Jumbo jet', price: 600, value: 'jumbo' },
            { id: 'plane-a380', name: 'Giant double-decker (A380)', price: 1000, value: 'a380' }
        ]
    };
    SHOP.planecolor = {
        title: '🎨 Plane color',
        items: [
            { id: 'color-standard', name: 'White and blue', price: 0, value: 'standard' },
            { id: 'color-retro', name: 'Retro', price: 90, value: 'retro' },
            { id: 'color-pink', name: 'Pink', price: 100, value: 'pink' },
            { id: 'color-camo', name: 'Camouflage', price: 120, value: 'camo' },
            { id: 'color-black', name: 'Black and orange', price: 150, value: 'black' },
            { id: 'color-gold', name: 'Gold', price: 250, value: 'gold' },
            { id: 'color-rainbow', name: 'Rainbow', price: 300, value: 'rainbow' }
        ]
    };

    // Your seat in the cockpit: the co-pilot is helped by an AI captain, the captain flies alone and earns more stars
    SHOP.rank = {
        title: '👨‍✈️ Your seat in the cockpit',
        items: [
            { id: 'rank-copilot', name: 'Co-pilot (right seat, AI captain helps)', price: 0, value: 'copilot', icon: '🧑‍✈️' },
            { id: 'rank-captain', name: 'Captain (left seat, +25% stars)', price: 700, value: 'captain', icon: '👨‍✈️' }
        ]
    };

    addAdventYear(2026);

    // Feiertags-Artikel (seasons.js)
    const seasonsAdded = new Set();
    let onSale = new Set(); // Artikel, deren Saison gerade läuft

    function addSeason(key, year) {
        if (seasonsAdded.has(key + year)) return;
        seasonsAdded.add(key + year);
        window.holidaySeasons.items(key, year).forEach(({ type, id, name, price, value }) => {
            SHOP[type].items.push({ id, name, price, value, season: true });
        });
    }

    function updateSeasons(owned) {
        owned.forEach(id => {
            const match = id.match(/^season-([a-z]+)-(\d{4})-/);
            if (match) addSeason(match[1], Number(match[2]));
        });
        onSale = new Set();
        window.holidaySeasons.active().forEach(({ key, year }) => {
            addSeason(key, year);
            window.holidaySeasons.items(key, year).forEach(item => onSale.add(item.id));
        });
    }

    // die erste Ausgabe, dieses Jahr und alle Jahre, aus denen man schon etwas hat
    function addOwnedAdventYears(owned) {
        addAdventYear(2026);
        addAdventYear(new Date().getFullYear());
        owned.forEach(id => {
            const match = id.match(/^adv-(\d{4})-/);
            if (match) addAdventYear(Number(match[1]));
        });
    }

    const isAdventItem = id => id.startsWith('adv-') || Object.values(SHOP).some(group => group.items.some(item => item.id === id && item.advent));

    const subjectCount = (d, subject) => d.subjects[subject] || 0;

    const BADGES = [
        { id: 'first', icon: '🌱', name: 'First hit', text: '1 correct answer', done: d => d.total >= 1 },
        { id: 'ten', icon: '🐝', name: 'Hard-working', text: '30 correct answers', done: d => d.total >= 30 },
        { id: 'hundred', icon: '💯', name: 'Three hundred', text: '300 correct answers', done: d => d.total >= 300 },
        { id: 'math', icon: '🧮', name: 'Math master', text: '150 correct in math', done: d => subjectCount(d, 'mathe') >= 150 },
        { id: 'french', icon: '🥐', name: 'French master', text: '150 correct in French', done: d => subjectCount(d, 'franzoesisch') >= 150 },
        { id: 'english', icon: '☕', name: 'English master', text: '150 correct in English', done: d => subjectCount(d, 'englisch') >= 150 },
        { id: 'german', icon: '📖', name: 'German master', text: '150 correct in German', done: d => subjectCount(d, 'deutsch') >= 150 },
        { id: 'streak3', icon: '🔥', name: 'Keeping at it', text: 'Practiced 5 days in a row', done: d => d.streak >= 5 },
        { id: 'streak7', icon: '🚀', name: 'Two whole weeks', text: 'Practiced 14 days in a row', done: d => d.streak >= 14 },
        { id: 'perfect', icon: '💎', name: 'No mistakes', text: 'A list with at least 10 words without a mistake', done: d => d.perfect },
        { id: 'shopper', icon: '🛍️', name: 'First purchase', text: 'Bought something in the shop', done: d => d.owned.some(id => !isAdventItem(id)) },
        { id: 'flappy', icon: '🐤', name: 'Flappy pro', text: '25 points in Flappy Bird', done: d => d.flappyBest >= 25 },
        { id: 'wave', icon: '🌊', name: 'Wave pro', text: '100 points in Wave', done: d => d.waveBest >= 100 }
        , { id: 'geo', icon: '🌍', name: 'World traveler', text: '100 correct in geography', done: d => subjectCount(d, 'geografie') >= 100 }
        , { id: 'planes', icon: '✈️', name: 'Pilot', text: '100 correct about planes', done: d => subjectCount(d, 'flugzeuge') >= 100 }
        , { id: 'dino', icon: '🦖', name: 'Dino pro', text: '150 points in Dino Jump', done: d => d.dinoBest >= 150 }
    ];

    const $ = id => document.getElementById(id);

    function defaults() {
        return {
            total: 0, subjects: {}, streak: 0, lastDay: '', sound: true, perfect: false,
            flappyBest: 0, waveBest: 0, dinoBest: 0, name: '', photo: '', owned: [], badges: [], flightUnlocked: 1, flightDay: '', flightToday: 0, flightRuns: 0, flightBank: 0, flightProgress: 0,
            daily: null, history: {},
            skins: {
                avatar: 'avatar-smile', bird: 'bird-yellow', wave: 'wave-cyan', dino: 'dino-grey',
                confetti: 'confetti-colors', background: 'bg-planes', music: 'music-calm', gamebg: 'gamebg-standard', plane: 'plane-jet', planecolor: 'color-standard', rank: 'rank-copilot'
            }
        };
    }

    // Ein veränderter Eintrag ist ungültig, dann wird neu angefangen
    function load() {
        try {
            const value = core.unsign(localStorage.getItem(KEY));
            if (value !== null) {
                const saved = Object.assign(defaults(), JSON.parse(value));
                saved.skins = Object.assign(defaults().skins, saved.skins);
                return saved;
            }
        } catch (e) {}
        return defaults();
    }

    const data = load();
    let daily = null; // wird weiter unten erstellt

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
    // shape: 'colors' oder ein Zeichen aus dem Shop
    function confetti(amount, shape = selectedItem('confetti').value) {
        const box = document.createElement('div');
        box.className = 'confetti';
        const colors = ['#e53e3e', '#3182ce', '#38a169', '#ecc94b', '#ed64a6'];
        for (let i = 0; i < amount; i++) {
            const piece = document.createElement('span');
            piece.style.left = Math.random() * 100 + '%';
            if (shape === 'colors') {
                piece.style.background = colors[i % colors.length];
            } else {
                piece.className = 'symbol';
                piece.textContent = shape;
            }
            piece.style.animationDelay = Math.random() * 0.3 + 's';
            box.appendChild(piece);
        }
        document.body.appendChild(box);
        setTimeout(() => box.remove(), 1800);
    }

    // --- Abzeichen ---
    const announcements = []; // warten, bis die vorherige Meldung weg ist

    function showNext() {
        const { icon, title, text } = announcements[0];
        const pop = $('badgePop');
        $('badgePopIcon').textContent = icon;
        $('badgePopTitle').textContent = title;
        $('badgePopText').textContent = text;
        pop.hidden = true;
        void pop.offsetWidth; // damit die Animation von vorn beginnt
        pop.hidden = false;
        setTimeout(() => {
            announcements.shift();
            pop.hidden = true;
            if (announcements.length) showNext();
        }, 2600);
    }

    function announce(icon, title, text) {
        announcements.push({ icon, title, text });
        if (announcements.length === 1) showNext();
    }

    function checkBadges() {
        const fresh = BADGES.filter(b => !data.badges.includes(b.id) && b.done(data));
        fresh.forEach(b => {
            data.badges.push(b.id);
            announce(b.icon, 'Neues Abzeichen!', b.name);
        });
    }

    function renderBadges() {
        $('badgeTitle').textContent = `🏅 Badges (${data.badges.length} of ${BADGES.length})`;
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
        const background = selectedItem('background').value;
        const generated = background.startsWith('url(');
        document.body.dataset.bg = generated ? 'custom' : background;
        document.body.style.background = generated ? background : '';
        document.querySelectorAll('[data-skin]').forEach(img => {
            const src = selectedItem(img.dataset.skin).value;
            if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        });
    }

    // --- Rabatt-Woche: 30 % auf alles im Shop, bis einschließlich SALE_UNTIL ---
    const FLIGHT_DAILY_MAX = 100; // so viele Flugpunkte gibt es pro Tag
    const FLIGHTS_FREE = 2;       // freie Flüge pro Tag
    const ANSWERS_PER_FLIGHT = 50; // so viele richtige Antworten bringen einen Flug dazu
    const SALE_UNTIL = '2026-12-13'; // Sonntag
    const SALE_PERCENT = 30;
    function saleActive() {
        const now = new Date();
        const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
        return today <= SALE_UNTIL;
    }
    // Preis, den man jetzt zahlt (Verkaufen zählt weiter vom normalen Preis)
    const buyPrice = price => saleActive() && price > 0 ? Math.max(1, Math.round(price * (100 - SALE_PERCENT) / 100)) : price;
    const priceLabel = price => saleActive() && price > 0 ? buyPrice(price) + ' ⭐ statt ' + price : price + ' ⭐';

    // Großes Rabatt-Fenster beim Öffnen der App (bei jedem Öffnen)
    function showSaleSplash() {
        if (!saleActive()) return;
        // bei jedem Öffnen der Seite zeigen (die Rabatt-Woche ist kurz)
        const overlay = document.createElement('div');
        overlay.className = 'sale-splash';
        overlay.setAttribute('role', 'dialog');
        const box = document.createElement('div');
        box.className = 'sale-splash-box';
        const big = document.createElement('div');
        big.className = 'sale-splash-big';
        big.textContent = SALE_PERCENT + ' % SALE';
        const text = document.createElement('p');
        text.textContent = 'Everything in the shop is cheaper! Only until Sunday.';
        const shopButton = document.createElement('button');
        shopButton.type = 'button';
        shopButton.textContent = '🛒 To the shop';
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'secondary';
        closeButton.textContent = 'Later';
        const close = () => overlay.remove();
        closeButton.addEventListener('click', close);
        shopButton.addEventListener('click', () => {
            close();
            const panel = $('shopItems').closest('details');
            if (panel) { panel.open = true; panel.scrollIntoView({ behavior: 'smooth' }); }
        });
        box.append(big, text, shopButton, closeButton);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }
    showSaleSplash();

    function chooseItem(type, item, message = $('shopMsg')) {
        $('shopMsg').textContent = '';
        $('seasonMsg').textContent = '';
        if (item.season && !data.owned.includes(item.id) && !onSale.has(item.id)) return;
        if (item.price > 0 && !data.owned.includes(item.id)) {
            const cost = buyPrice(item.price);
            if (core.getPoints() < cost) {
                message.textContent = `You need ${cost} points (you have ${core.getPoints()}).`;
                return;
            }
            if (!confirm(`Buy ${item.name} for ${cost} points?`)) return;
            if (!core.spendPoints(cost)) return;
            data.owned.push(item.id);
        }
        data.skins[type] = item.id;
        if (type === 'avatar') data.photo = ''; // ein gewählter Avatar ersetzt das eigene Bild
        checkBadges();
        save();
        render();
        if (type === 'music') document.dispatchEvent(new Event('musicChosen'));
    }

    // Kleines Vorschaubild für einen Artikel
    function preview(type, item) {
        if ((type === 'plane' || type === 'planecolor') && window.drawFlightPlane) {
            const picture = document.createElement('canvas');
            picture.className = 'shop-preview scene';
            picture.width = 140;
            picture.height = 80;
            const context = picture.getContext('2d');
            context.fillStyle = '#7fc4f0';
            context.fillRect(0, 0, 140, 80);
            context.translate(64, 50);
            window.drawFlightPlane(context, {
                model: type === 'plane' ? item.value : selectedItem('plane').value,
                color: window.flightColors[type === 'planecolor' ? item.value : selectedItem('planecolor').value],
                letter: 'H', airline: '', zoom: 0.3, time: 0
            });
            return picture;
        }
        if (type === 'gamebg' && item.value !== 'standard') {
            const picture = document.createElement('canvas');
            picture.className = 'shop-preview scene';
            picture.width = 70;
            picture.height = 40;
            window.drawGameBackground(picture.getContext('2d'), 70, 40, item.value);
            return picture;
        }
        const box = document.createElement(type === 'bird' || type === 'dino' ? 'img' : 'span');
        box.className = 'shop-preview';
        if (type === 'bird' || type === 'dino') {
            box.src = item.value;
            box.alt = '';
        } else if (type === 'wave') {
            box.classList.add('color');
            box.style.background = item.value;
        } else if (type === 'background') {
            box.classList.add('scene');
            if (item.value.startsWith('url(')) box.style.background = item.value.replace(' fixed', '');
            else box.dataset.bg = item.value;
            if (item.hangar === 'pattern') box.style.backgroundSize = '60px';
        } else {
            box.textContent = type === 'gamebg' ? '🎮' : item.icon || (item.value === 'colors' ? '🎊' : item.value);
        }
        return box;
    }

    function renderShop() {
        const shop = $('shopItems');
        shop.textContent = '';
        if (saleActive()) {
            const banner = document.createElement('div');
            banner.className = 'sale-banner';
            banner.textContent = `🏷️ Sale week: ${SALE_PERCENT}% off everything in the shop! Only until Sunday.`;
            shop.appendChild(banner);
        }
        renderSpecials(shop);
        if (window.planeApp) renderHangar(shop);
        Object.entries(SHOP).forEach(([type, group]) => {
            const heading = document.createElement('h3');
            heading.textContent = group.title;
            const grid = document.createElement('div');
            grid.className = 'shop-grid';
            shop.append(heading, grid);
            // Kalender-Artikel bleiben eine Überraschung, Feiertags-Artikel gibt es nur während der Saison
            group.items.filter(item => !item.special && !item.hangar && (data.owned.includes(item.id) || (!item.advent && !item.season) || onSale.has(item.id)))
                .forEach(item => grid.appendChild(shopTile(type, item, $('shopMsg'))));
        });
    }

    function shopTile(type, item, message) {
        const limited = item.advent || item.season;
        const tile = document.createElement('div');
        tile.className = limited ? 'shop-item limited' : 'shop-item';
        const name = document.createElement('span');
        name.textContent = item.name;
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.item = item.id;
        // mit eigenem Profilbild ist kein Avatar aktiv, damit man wieder einen wählen kann
        const active = selectedItem(type) === item && !(type === 'avatar' && data.photo);
        const owned = item.price === 0 || data.owned.includes(item.id);
        button.textContent = active ? '✓ Aktiv' : owned ? 'Benutzen' : `Kaufen (${priceLabel(item.price)})`;
        button.disabled = active;
        button.addEventListener('click', () => chooseItem(type, item, message));
        tile.append(preview(type, item), name, button);
        if (type === 'confetti') {
            // vor dem Kaufen ansehen, kostet nichts
            const test = document.createElement('button');
            test.type = 'button';
            test.textContent = '👀 Testen';
            test.addEventListener('click', () => confetti(40, item.value));
            tile.appendChild(test);
        }
        if (limited) {
            const label = document.createElement('small');
            label.textContent = '✨ Limitiert';
            tile.prepend(label);
        }
        return tile;
    }

    // --- Verkaufshalle: Gekauftes zum Viertel des Preises zurückgeben ---
    const sellPrice = price => Math.floor(price / 4);

    // alles, was man hat: Gekauftes zuerst, dann die Geschenke aus dem Adventskalender
    function myItems() {
        const mine = [];
        if (data.owned.includes(PHOTO_ITEM)) {
            mine.push({ item: { id: PHOTO_ITEM, name: 'Eigenes Profilbild', price: PHOTO_PRICE } });
        }
        Object.entries(SHOP).forEach(([type, group]) => group.items
            .filter(item => data.owned.includes(item.id))
            .forEach(item => mine.push({ type, item })));
        return mine.sort((a, b) => (b.item.price > 0) - (a.item.price > 0));
    }

    let selectedForSale = null; // die angeklickte Sache

    function sellItem(type, item) {
        $('sellMsg').textContent = '';
        if (core.isBlocked() || !data.owned.includes(item.id)) return;
        // In einem zweiten Tab schon verkauft? Dann ist diese Seite veraltet und wird neu geladen.
        if (!load().owned.includes(item.id)) {
            alert(`You no longer have ${item.name}. The page will reload.`);
            location.reload();
            return;
        }
        const points = sellPrice(item.price);
        const gone = item.season && !onSale.has(item.id) ? ' You cannot buy it back because the season is over!' : '';
        const photo = item.id === PHOTO_ITEM ? ' Your profile picture will be deleted.' : '';
        if (!confirm(`Sell ${item.name} for ${points} points?${photo}${gone}`)) return;
        data.owned = data.owned.filter(id => id !== item.id);
        // war es gerade aktiv, gilt wieder das kostenlose
        if (item.id === PHOTO_ITEM) { data.photo = ''; delete data.photoLeft; }
        else if (data.skins[type] === item.id) data.skins[type] = defaults().skins[type];
        save(); // zuerst merken, dass es weg ist, dann die Punkte geben
        core.addPoints(points);
        render();
        $('sellMsg').textContent = `Sold! +${points} points ⭐`;
    }

    function itemPicture(type, item) {
        if (type) return preview(type, item);
        const picture = document.createElement('span');
        picture.className = 'shop-preview';
        picture.textContent = '📷';
        return picture;
    }

    function textElement(tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        return node;
    }

    // unter den Sachen: was die angeklickte bringt, und der Knopf zum Verkaufen
    function renderSellDetail(entry) {
        const detail = $('sellDetail');
        detail.textContent = '';
        detail.hidden = !entry;
        if (!entry) return;
        const { type, item } = entry;
        detail.append(textElement('strong', `${item.name} (${type ? SHOP[type].title : 'The Specials'})`));
        if (item.price === 0) {
            detail.append(textElement('p', '🎁 This is a gift from the advent calendar. Gifts cannot be sold.'));
            return;
        }
        detail.append(textElement('p', `Shop price: ${item.price} ⭐ – you get ${sellPrice(item.price)} ⭐ back.`));
        const button = textElement('button', `Sell (+${sellPrice(item.price)} ⭐)`);
        button.type = 'button';
        button.className = 'btn-primary';
        button.dataset.sell = item.id;
        button.addEventListener('click', () => sellItem(type, item));
        detail.append(button);
    }

    function renderSellHall() {
        const hall = $('sellItems');
        hall.textContent = '';
        const mine = myItems();
        if (mine.length === 0) {
            const empty = textElement('p', 'You have nothing to sell yet. Buy something in the shop first.');
            empty.className = 'sell-empty';
            hall.appendChild(empty);
        }
        mine.forEach(({ type, item }) => {
            const tile = document.createElement('button');
            tile.type = 'button';
            tile.className = item.id === selectedForSale ? 'shop-item sell-tile selected' : 'shop-item sell-tile';
            tile.dataset.pick = item.id;
            tile.append(itemPicture(type, item), textElement('span', item.name),
                textElement('small', item.price > 0 ? `${sellPrice(item.price)} ⭐` : '🎁 Geschenk'));
            tile.addEventListener('click', () => {
                selectedForSale = item.id;
                $('sellMsg').textContent = '';
                renderSellHall();
            });
            hall.appendChild(tile);
        });
        renderSellDetail(mine.find(entry => entry.item.id === selectedForSale));
    }

    // --- Tauschhalle: Punkte als Geschenk-Code an Freunde auf anderen Geräten ---
    // Ein Code sieht so aus: PUNKTE-NUMMER-PRÜFZEICHEN. Der Name des Freundes steckt in den Prüfzeichen.
    const SENT_KEY = 'mathe_geschenke'; // die eigenen Codes dieses Profils
    const USED_KEY = 'tausch_benutzt'; // ohne "mathe_": gilt für alle Profile auf diesem Computer

    function readSigned(key) {
        try { return JSON.parse(core.unsign(localStorage.getItem(key))) || []; } catch (e) { return []; }
    }

    function writeSigned(key, value) {
        localStorage.setItem(key, core.sign(JSON.stringify(value)));
    }

    const plainName = name => name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();

    const giftCheck = (points, id, name) =>
        core.sign(`geschenk:${points}:${id}:${plainName(name)}`).split('.').pop().slice(0, 8).toUpperCase();

    $('giftForm').addEventListener('submit', event => {
        event.preventDefault();
        const message = $('tradeMsg');
        const name = $('giftName').value.trim();
        const points = Number($('giftPoints').value);
        if (core.isBlocked() || !name || !Number.isInteger(points) || points <= 0) return;
        if (points > core.getPoints()) {
            message.textContent = `You do not have that many points (you have ${core.getPoints()}).`;
            return;
        }
        if (!confirm(`Give ${points} points to "${name}"? The code only works if the name is exactly right.`)) return;
        const id = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
        const code = `${points}-${id}-${giftCheck(points, id, name)}`;
        // zuerst die Punkte abziehen: ohne genug Punkte gibt es keinen Code
        if (!core.spendPoints(points)) {
            message.textContent = `You can only give points that you have (you have ${core.getPoints()}).`;
            return;
        }
        try {
            // den eigenen Code kann man auf diesem Computer nicht selbst einlösen
            writeSigned(USED_KEY, [...readSigned(USED_KEY), id]);
            writeSigned(SENT_KEY, [{ name, points, code }, ...readSigned(SENT_KEY)].slice(0, 10));
        } catch (e) {
            core.addPoints(points); // Code nicht gespeichert: Punkte zurück
            message.textContent = 'The code could not be saved.';
            return;
        }
        $('giftForm').reset();
        render();
        message.textContent = `Done! Send this code to ${name}: ${code}`;
    });

    $('redeemForm').addEventListener('submit', event => {
        event.preventDefault();
        const message = $('tradeMsg');
        if (core.isBlocked()) return;
        if (!data.name.trim()) {
            message.textContent = 'First write your name in the "Your name" field above.';
            return;
        }
        const code = $('redeemCode').value.replace(/\s/g, '').toUpperCase();
        const match = code.match(/^([1-9]\d{0,6})-([A-Z0-9]{6})-([A-Z0-9]{1,8})$/);
        const points = match ? Number(match[1]) : 0;
        if (!match || match[3] !== giftCheck(points, match[2], data.name)) {
            message.textContent = `This code is wrong or not for "${data.name.trim()}".`;
            return;
        }
        const used = readSigned(USED_KEY);
        if (used.includes(match[2])) {
            message.textContent = 'This code was already used on this computer or was made here.';
            return;
        }
        try { writeSigned(USED_KEY, [...used, match[2]]); } catch (e) { return; }
        core.addPoints(points);
        $('redeemForm').reset();
        confetti(80);
        message.textContent = `🎁 You were given ${points} points!`;
    });

    // die letzten Codes bleiben sichtbar, falls man sie nochmal schicken muss
    function renderGifts() {
        const list = $('giftList');
        list.textContent = '';
        readSigned(SENT_KEY).forEach(({ name, points, code }) => {
            const item = textElement('li', `${points} ⭐ for ${name}: ${code} `);
            const remove = textElement('button', '✕');
            remove.type = 'button';
            remove.title = 'Delete code from the list';
            remove.setAttribute('aria-label', 'Delete code');
            remove.className = 'gift-remove';
            remove.addEventListener('click', () => {
                if (!confirm(`Delete the code for ${name} from the list? You do not get the points back. If your friend already has the code, they can still redeem it.`)) return;
                try { writeSigned(SENT_KEY, readSigned(SENT_KEY).filter(entry => entry.code !== code)); } catch (e) { return; }
                renderGifts();
            });
            item.appendChild(remove);
            list.appendChild(item);
        });
    }

    // Box auf der Startseite, solange ein Feiertag läuft
    function renderSeasons() {
        const box = $('seasonList');
        box.textContent = '';
        const seasons = window.holidaySeasons.active();
        $('seasonBox').hidden = seasons.length === 0;
        seasons.forEach(({ key, year, title, icon, to }) => {
            const heading = document.createElement('h2');
            heading.textContent = `${icon} ${title} ${year}`;
            const until = document.createElement('p');
            until.textContent = `Limited edition – only until ${to.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}!`;
            const grid = document.createElement('div');
            grid.className = 'shop-grid';
            window.holidaySeasons.items(key, year).forEach(({ type, id }) => {
                const item = SHOP[type].items.find(i => i.id === id);
                grid.appendChild(shopTile(type, item, $('seasonMsg')));
            });
            box.append(heading, until, grid);
        });
    }

    // --- Profile und Rangliste ---
    function profileSummary(profile) {
        const read = key => core.unsign(window.profiles.read(profile.id, key));
        let saved = {};
        try { saved = JSON.parse(read('mathe_extras')) || {}; } catch (e) {}
        // das aktive Profil ist im Speicher am aktuellsten
        const active = profile.id === window.profiles.activeId();
        if (active) saved = data;
        addOwnedAdventYears(saved.owned || []);
        updateSeasons(saved.owned || []);
        const avatarId = saved.skins && saved.skins.avatar;
        const avatar = SHOP.avatar.items.find(item => item.id === avatarId) || SHOP.avatar.items[0];
        return {
            profile, active,
            name: saved.name || profile.label,
            avatar: avatar.value,
            photo: saved.photo,
            total: saved.total || 0,
            points: active ? core.getPoints() : Number(read('mathe_points')) || 0
        };
    }

    function renderRanking() {
        const list = $('rankList');
        list.textContent = '';
        window.profiles.list().map(profileSummary)
            .sort((a, b) => b.total - a.total || b.points - a.points)
            .forEach((entry, index) => {
                const item = document.createElement('li');
                item.className = entry.active ? 'active' : '';
                const text = document.createElement('span');
                text.textContent = `${['🥇', '🥈', '🥉'][index] || index + 1 + '.'} ${entry.photo ? '' : entry.avatar + ' '}` +
                    `${entry.name} – ${entry.total} correct, ${entry.points} ⭐`;
                if (entry.photo) item.appendChild(photoImage(entry.photo));
                item.appendChild(text);
                if (entry.active) {
                    item.append(' (du)');
                } else {
                    const use = document.createElement('button');
                    use.type = 'button';
                    use.textContent = 'Wechseln';
                    use.addEventListener('click', () => window.profiles.switchTo(entry.profile.id));
                    const remove = document.createElement('button');
                    remove.type = 'button';
                    remove.textContent = '✕';
                    remove.title = 'Delete profile';
                    remove.addEventListener('click', () => {
                        if (!confirm(`Really delete profile "${entry.name}" with all points and lists?`)) return;
                        window.profiles.remove(entry.profile.id);
                        render();
                    });
                    item.append(use, remove);
                }
                list.appendChild(item);
            });
    }

    $('newProfileBtn').addEventListener('click', () => {
        const name = (prompt('Name for the new profile:') || '').trim().slice(0, 20);
        if (name && isBadName(name)) { if (core.banForName) core.banForName(); }
        else if (name) window.profiles.create(name);
    });

    // --- Eigenes Profilbild ---
    const PHOTO_SIZE = 600; // so klein wird das Bild gespeichert
    const PHOTO_ITEM = 'photo-upload'; // einmal kaufen, dann darf man das Bild beliebig oft wechseln
    const PHOTO_PRICE = 2000;
    const PHOTO_CHANGES = 3; // so oft darf man das Bild nach dem Kaufen ändern, dann muss man neu kaufen
    const PHOTO_REBUY = PHOTO_PRICE / 2; // wer es schon einmal gekauft hat, zahlt nur die Hälfte

    // Wie oft man das Bild noch ändern darf (wer es schon vor dieser Regel gekauft hat, bekommt 3)
    const photoChangesLeft = () => data.owned.includes(PHOTO_ITEM) ? (Number.isInteger(data.photoLeft) ? data.photoLeft : PHOTO_CHANGES) : 0;
    const photoPrice = () => data.owned.includes(PHOTO_ITEM) ? PHOTO_REBUY : PHOTO_PRICE;

    // kaufen kann man nur im Shop
    function buyPhoto() {
        const message = $('shopMsg');
        message.textContent = '';
        const again = data.owned.includes(PHOTO_ITEM);
        const cost = buyPrice(photoPrice());
        if (core.getPoints() < cost) {
            message.textContent = `You need ${cost} points (you have ${core.getPoints()}).`;
            return;
        }
        if (!confirm(`Buy your own profile picture ${again ? 'again ' : ''}for ${cost} points? You can then change it ${PHOTO_CHANGES} times.`)) return;
        if (!core.spendPoints(cost)) return;
        if (!again) data.owned.push(PHOTO_ITEM);
        data.photoLeft = PHOTO_CHANGES;
        checkBadges();
        save();
        render();
        message.textContent = `Bought! You can now change your picture ${PHOTO_CHANGES} times.`;
    }

    // Die Flugzeug-Abteilung im Shop: Hintergründe mit Flugzeugen
    function renderHangar(shop) {
        const heading = document.createElement('h3');
        heading.textContent = '✈️ Plane department';
        const grid = document.createElement('div');
        grid.className = 'shop-grid hangar';
        SHOP.background.items.filter(item => item.hangar)
            .forEach(item => grid.appendChild(shopTile('background', item, $('shopMsg'))));
        const credit = document.createElement('small');
        credit.className = 'photo-credit';
        credit.textContent = 'Photos: U.S. Air Force and U.S. Navy (public domain), Wikimedia Commons';
        shop.append(heading, grid, credit);
    }

    // Die Abteilung "The Specials" im Shop: besondere Sachen, die kein Aussehen zum Umschalten sind
    function renderSpecials(shop) {
        const heading = document.createElement('h3');
        heading.textContent = '🌟 The Specials';
        const grid = document.createElement('div');
        grid.className = 'shop-grid specials';
        const tile = document.createElement('div');
        tile.className = 'shop-item';
        const picture = document.createElement('span');
        picture.className = 'shop-preview';
        picture.textContent = '📷';
        const name = document.createElement('span');
        name.textContent = 'Eigenes Profilbild';
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.item = PHOTO_ITEM;
        const left = photoChangesLeft();
        const again = data.owned.includes(PHOTO_ITEM);
        button.textContent = left > 0 ? `Choose picture (${left}× left)` : `${again ? 'Buy again' : 'Buy'} (${priceLabel(photoPrice())})`;
        button.addEventListener('click', () => {
            if (left > 0) $('photoInput').click();
            else buyPhoto();
        });
        if (again) {
            const hint = document.createElement('small');
            hint.textContent = left > 0 ? `${left} more changes, then half price to buy again.` : 'Used up. Buying again costs only half the price.';
            tile.appendChild(hint);
        }
        tile.append(picture, name, button);
        grid.appendChild(tile);
        // Artikel mit "special" stehen hier statt in ihrem eigenen Bereich
        Object.entries(SHOP).forEach(([type, group]) => group.items.filter(item => item.special)
            .forEach(item => grid.appendChild(shopTile(type, item, $('shopMsg')))));
        shop.append(heading, grid);
    }

    function photoImage(source) {
        const img = document.createElement('img');
        img.className = 'profile-photo';
        img.alt = 'Profilbild';
        img.src = source;
        return img;
    }

    // die Mitte des Bildes quadratisch ausschneiden und verkleinern, damit es wenig Platz braucht
    async function shrinkPhoto(file) {
        const picture = await createImageBitmap(file);
        const side = Math.min(picture.width, picture.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = PHOTO_SIZE;
        const context = canvas.getContext('2d');
        context.fillStyle = '#ffffff'; // durchsichtige Stellen werden weiß
        context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
        context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side,
            0, 0, PHOTO_SIZE, PHOTO_SIZE);
        picture.close();
        return canvas.toDataURL('image/jpeg', 0.85);
    }

    $('photoInput').addEventListener('change', async () => {
        const file = $('photoInput').files[0];
        $('photoInput').value = ''; // dasselbe Bild kann man nochmal wählen
        if (!file || photoChangesLeft() <= 0) return;
        $('shopMsg').textContent = '';
        try {
            data.photo = await shrinkPhoto(file);
            data.photoLeft = photoChangesLeft() - 1;
            save();
            render();
        } catch (e) {
            $('shopMsg').textContent = 'This picture could not be loaded. Try a JPG or PNG.';
        }
    });

    // --- Profil und Rekorde ---
    function renderProfile() {
        const avatar = $('profileAvatar');
        if (data.photo) avatar.replaceChildren(photoImage(data.photo));
        else avatar.textContent = selectedItem('avatar').value;
        if (document.activeElement !== $('profileName')) $('profileName').value = data.name;
        document.querySelectorAll('[data-best]').forEach(label => {
            label.textContent = '🏆 Record: ' + (data[label.dataset.best + 'Best'] || 0);
        });
    }

    // Names must be friendly: no swear words or odd words (also with tricks like f.u.c.k or sh1t). Breaking this means a one-day ban.
    const STRONG = ['fuck', 'shit', 'bitch', 'asshole', 'bastard', 'pussy', 'cunt', 'slut', 'whore', 'nigg', 'faggot', 'retard', 'penis', 'vagina', 'porn', 'nazi', 'hitler', 'wank', 'dildo', 'scheiss', 'scheisse', 'arsch', 'fotze', 'wichser', 'hurensohn', 'schlampe', 'ficken', 'nutte', 'pimmel', 'schwuchtel', 'neger', 'spast', 'idiot', 'stupid'];
    const WEAK = ['sex', 'dick', 'cock', 'ass', 'anal', 'rape', 'kill', 'dumb', 'poop', 'fart', 'butt', 'hure', 'crap', 'damn', 'fick', 'boob', 'boobs'];
    const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '+': 't' };
    const squeeze = text => text.replace(new RegExp('(.)\\1+', 'g'), '$1');
    function isBadName(text) {
        const mapped = String(text).toLowerCase().replace(/[013457@$!+]/g, ch => LEET[ch]).replace(/ß/g, 'ss');
        const letters = mapped.replace(/[^a-zäöü]/g, '');
        if (STRONG.some(word => letters.includes(word) || squeeze(letters).includes(word))) return true;
        return mapped.split(/[^a-zäöü]+/).some(token => WEAK.includes(token) || WEAK.includes(squeeze(token)));
    }
    window.isBadName = isBadName;

    $('profileName').addEventListener('input', () => {
        const input = $('profileName');
        if (isBadName(input.value)) {
            input.value = '';
            data.name = '';
            save();
            if (core.banForName) core.banForName();
            return;
        }
        data.name = input.value;
        save();
    });

    // Wie viele Flüge noch übrig sind: freie des Tages und verdiente
    function flightInfoNow() {
        const used = data.flightDay === core.today() ? Math.floor(Number(data.flightRuns)) || 0 : 0;
        const free = Math.max(0, FLIGHTS_FREE - used);
        const bank = Math.max(0, Math.floor(Number(data.flightBank)) || 0);
        const progress = Math.max(0, Math.floor(Number(data.flightProgress)) || 0);
        return { free, bank, left: free + bank, toNext: ANSWERS_PER_FLIGHT - progress, perFlight: ANSWERS_PER_FLIGHT };
    }

    function renderFlights() {
        const box = $('flightInfo');
        if (!box) return;
        const info = flightInfoNow();
        box.textContent = `✈️ Flights: ${info.left} · ${info.toNext} more correct answers until +1 flight`;
    }

    function render() {
        addOwnedAdventYears(data.owned);
        updateSeasons(data.owned);
        const days = currentStreak();
        $('dayStreak').textContent = `🔥 ${days} day${days === 1 ? '' : 's'} in a row`;
        $('statusPoints').textContent = `⭐ ${core.getPoints()} points`;
        $('soundBtn').textContent = data.sound ? '🔔 Sound on' : '🔕 Sound off';
        applySkins();
        renderProfile();
        renderShop();
        renderSellHall();
        renderGifts();
        renderFlights();
        renderSeasons();
        renderBadges();
        renderRanking();
        if (daily) daily.render();
        if (advent) advent.render();
    }

    $('soundBtn').addEventListener('click', () => {
        data.sound = !data.sound;
        save();
        render();
    });

    // --- Tagesziel, Level, Glücksrad, Statistik (daily.js) ---
    daily = window.createDaily({
        data,
        today: core.today,
        isBlocked: core.isBlocked,
        addPoints: core.addPoints,
        announce,
        save,
        finish() {
            checkBadges();
            save();
            render();
        }
    });

    // --- Adventskalender (advent.js) ---
    const advent = window.createAdvent({
        data,
        isBlocked: core.isBlocked,
        announce,
        save,
        reward(points) {
            save(); // zuerst merken, dass das Türchen offen ist
            if (points) core.addPoints(points);
            checkBadges();
            save();
            render();
        }
    });
    // an einem neuen Tag neu anzeigen: nächstes Türchen, Beginn oder Ende eines Feiertags
    let shownDay = core.today();
    setInterval(() => {
        if (shownDay === core.today()) return;
        shownDay = core.today();
        render();
    }, 60000);

    // Entfernte Artikel: wer einen gekauft hatte, bekommt die Punkte zurück
    const REMOVED = { 'avatar-redsmile': 300, 'avatar-redmask': 300, 'avatar-milo': 300, 'bg-redsmile': 250, 'confetti-tea': 150 };
    const refund = data.owned.reduce((sum, id) => sum + (REMOVED[id] || 0), 0);
    if (refund && !core.isBlocked()) {
        data.owned = data.owned.filter(id => !REMOVED[id]);
        save();
        core.addPoints(refund);
    }

    // Abzeichen nachholen, falls schon welche verdient sind
    checkBadges();
    render();

    return {
        render,
        // Jede richtige Antwort gibt 1 Punkt; true, wenn er gutgeschrieben wurde
        correctAnswer(subject) {
            data.total++;
            daily.onAnswer(subject, true);
            data.subjects[subject] = subjectCount(data, subject) + 1;
            countDay();
            playSound(true);
            confetti(40);
            const gotPoint = core.addPoints(1);
            if (gotPoint) {
                // alle 50 richtigen Antworten gibt es einen Flug extra
                data.flightProgress = (Math.floor(Number(data.flightProgress)) || 0) + 1;
                if (data.flightProgress >= ANSWERS_PER_FLIGHT) {
                    data.flightProgress = 0;
                    data.flightBank = (Math.floor(Number(data.flightBank)) || 0) + 1;
                }
            }
            checkBadges();
            save();
            render();
            return gotPoint;
        },
        wrongAnswer(subject) {
            playSound(false);
            daily.onAnswer(subject, false);
            save();
            render();
        },
        celebrate() {
            confetti(150);
        },
        listFinished(words, mistakes) {
            confetti(120);
            if (words >= 10 && mistakes === 0) data.perfect = true;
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
        },
        getBest(game) {
            return data[game + 'Best'] || 0;
        },
        // Flüge: 2 freie pro Tag, dazu einer für je 50 richtige Antworten
        getFlightInfo() {
            return flightInfoNow();
        },
        // einen Flug verbrauchen: erst die freien des Tages, dann die verdienten; false, wenn keiner da ist
        useFlight() {
            if (core.isBlocked()) return false;
            const info = this.getFlightInfo();
            if (info.free > 0) {
                data.flightDay = core.today();
                data.flightRuns = FLIGHTS_FREE - info.free + 1;
            } else if (info.bank > 0) {
                data.flightBank = info.bank - 1;
            } else {
                return false;
            }
            save();
            render();
            return true;
        },
        // Geheimer Code: 2 zusätzliche Flüge
        addFlights(count) {
            if (core.isBlocked()) return false;
            data.flightBank = (Math.max(0, Math.floor(Number(data.flightBank)) || 0)) + count;
            save();
            render();
            return true;
        },
        // Flugspiel: freigeschaltete Stufen (nur eine Stufe nach der anderen)
        getFlightLevel() {
            return Math.max(1, Math.min(4, Math.floor(Number(data.flightUnlocked)) || 1));
        },
        unlockFlightLevel(level) {
            if (core.isBlocked() || level !== this.getFlightLevel() + 1 || level > 4) return false;
            data.flightUnlocked = level;
            save();
            return true;
        },
        // Flugspiel: gesammelte Sterne werden zu Punkten, aber höchstens FLIGHT_DAILY_MAX pro Tag
        flightReward(stars) {
            if (core.isBlocked() || !Number.isInteger(stars) || stars <= 0 || stars > 40) return 0;
            const day = core.today();
            if (data.flightDay !== day) { data.flightDay = day; data.flightToday = 0; }
            const grant = Math.max(0, Math.min(stars, FLIGHT_DAILY_MAX - data.flightToday));
            if (grant > 0 && core.addPoints(grant)) {
                data.flightToday += grant;
                save();
                render();
                return grant;
            }
            return 0;
        }
    };
};
