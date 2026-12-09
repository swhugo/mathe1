// Adventskalender: erscheint jedes Jahr im Dezember. Hinter jedem Türchen steckt ein limitierter Artikel,
// den es nur hier gibt, und jedes Jahr sind es neue. Verpasste Türchen kann man bis zum 31. Dezember nachholen.

// Die erste Ausgabe (2026). Tag, Shop-Bereich, Kennung, Name, Wert (wie im Shop), Bild auf dem offenen Türchen
const FIRST_EDITION = [
    [1, 'confetti', 'confetti-snow', 'Snowflakes', '❄️', '❄️'],
    [2, 'wave', 'wave-ice', 'Ice blue', '#bfefff', '🧊'],
    [3, 'avatar', 'avatar-penguin', 'Penguin', '🐧', '🐧'],
    [4, 'bird', 'bird-candy', 'Candy cane', 'flappybird-candy.svg', '🍬'],
    [5, 'dino', 'dino-ice', 'Ice dino', 'dino-ice.svg', '🦕'],
    [6, 'avatar', 'avatar-santa', 'Santa', '🎅', '🎅'],
    [7, 'confetti', 'confetti-presents', 'Presents', '🎁', '🎁'],
    [8, 'wave', 'wave-silver', 'Silver', '#d9dde8', '🥈'],
    [9, 'avatar', 'avatar-elf', 'Elf', '🧝', '🧝'],
    [10, 'bird', 'bird-ice', 'Kingfisher', 'flappybird-ice.svg', '🐦'],
    [11, 'dino', 'dino-candy', 'Candy dino', 'dino-candy.svg', '🍭'],
    [12, 'avatar', 'avatar-snowman', 'Snowman', '⛄', '⛄'],
    [13, 'background', 'bg-gingerbread', 'Gingerbread', 'gingerbread', '🍪'],
    [14, 'confetti', 'confetti-cookies', 'Cookies', '🍪', '🥠'],
    [15, 'avatar', 'avatar-polarbear', 'Polar bear', '🐻‍❄️', '🐻‍❄️'],
    [16, 'bird', 'bird-elf', 'Elf bird', 'flappybird-elf.svg', '🌿'],
    [17, 'wave', 'wave-aurora', 'Northern lights', '#7dffb2', '✨'],
    [18, 'background', 'bg-aurora', 'Polar light', 'aurora', '🌌'],
    [19, 'avatar', 'avatar-mrsclaus', 'Mrs Claus', '🤶', '🤶'],
    [20, 'dino', 'dino-tree', 'Tree dino', 'dino-tree.svg', '🌲'],
    [21, 'avatar', 'avatar-angel', 'Angel', '👼', '👼'],
    [22, 'avatar', 'avatar-deer', 'Reindeer', '🦌', '🦌'],
    [23, 'bird', 'bird-golden', 'Golden bird', 'flappybird-golden.svg', '🏅'],
    [24, 'background', 'bg-christmas', 'Christmas', 'christmas', '🎄']
].map(([day, type, id, name, value, icon]) => ({ day, type, id, name, value, icon }));

// --- Neue Ausgaben ab 2027 werden aus diesen Vorräten zusammengestellt ---
(function () {
    const FIRST_YEAR = 2026;

    const list = text => text.split(';').map(entry => entry.split(' '));
    // je 8 Avatare und 3 Konfetti-Sorten pro Jahr
    const AVATARS = list('🦉 Owl;🐺 Wolf;🦝 Raccoon;🐨 Koala;🦔 Hedgehog;🐿️ Squirrel;🦦 Otter;🦥 Sloth;' +
        '🐯 Tiger;🦒 Giraffe;🐘 Elephant;🦓 Zebra;🐵 Monkey;🦛 Hippo;🦏 Rhino;🐊 Crocodile;' +
        '🐙 Octopus;🦈 Shark;🐬 Dolphin;🐳 Whale;🐢 Turtle;🦀 Crab;🐠 Tropical-fish;🦭 Seal;' +
        '🦚 Peacock;🦜 Parrot;🦩 Flamingo;🦢 Swan;🐝 Bee;🦋 Butterfly;🐞 Ladybug;🐌 Snail;' +
        '🦖 T-Rex;👽 Alien;👻 Ghost;🤠 Cowboy;🦸 Superhero;🧚 Fairy;🧜 Merperson;🧞 Genie;' +
        '🤴 Prince;👸 Princess;🧛 Vampire;🧟 Zombie;🕵️ Detective;👮 Police;🧑‍🚒 Firefighter;🧑‍🍳 Chef;' +
        '🐰 Rabbit;🐹 Hamster;🐮 Cow;🐷 Pig;🐴 Horse;🐑 Sheep;🐓 Rooster;🦆 Duck;' +
        '🍄 Mushroom;🌵 Cactus;🌻 Sunflower;🎃 Pumpkin;🌙 Moon;🌞 Sun;🌈 Rainbow;⚡ Lightning');
    const CONFETTI = list('🍀 Clovers;🌸 Blossoms;🍁 Autumn-leaves;💎 Diamonds;🍓 Strawberries;🍩 Donuts;🧁 Muffins;🍭 Lollipops;' +
        '🔔 Bells;🌟 Sparkle-stars;🚀 Rockets;🎵 Notes;🏆 Trophies;👑 Crowns;🦋 Moths;🐾 Paws;' +
        '🍉 Melons;🍌 Bananas;🍦 Ice-cream;🎲 Dice;⚡ Bolts;🔥 Flames;💜 Purple-hearts;🌈 Rainbows');
    const SCENES = list('❄️ Snowy-night;⭐ Starry-sky;🎄 Fir-forest;🔔 Bell-chime;🌙 Moonlit-night;✨ Magic-land;🍬 Candy-land;🕯️ Candlelight');
    const COLORS = ['Ruby', 'Orange', 'Sun', 'Lime', 'Emerald', 'Turquoise', 'Sapphire', 'Night', 'Violet', 'Berry'];

    // Pixelbilder: x, y, Breite, Farbe
    const BIRD = ["5,0,6,#533846","3,1,2,#533846","5,1,3,#f8d820","8,1,1,#533846","9,1,2,#ffffff","11,1,1,#533846","2,2,1,#533846","3,2,4,#f8d820","7,2,1,#533846","8,2,4,#ffffff","12,2,1,#533846","1,3,1,#533846","2,3,5,#f8d820","7,3,1,#533846","8,3,3,#ffffff","11,3,1,#533846","12,3,1,#ffffff","13,3,1,#533846","1,4,4,#533846","5,4,2,#f8d820","7,4,1,#533846","8,4,3,#ffffff","11,4,1,#533846","12,4,1,#ffffff","13,4,1,#533846","0,5,1,#533846","1,5,4,#ffffff","5,5,1,#533846","6,5,2,#f8d820","8,5,1,#533846","9,5,4,#ffffff","13,5,1,#533846","0,6,1,#533846","1,6,5,#ffffff","6,6,1,#533846","7,6,3,#f8d820","10,6,6,#533846","0,7,1,#533846","1,7,3,#ffffff","4,7,2,#533846","6,7,3,#f8d820","9,7,1,#533846","10,7,6,#f05828","16,7,1,#533846","1,8,3,#533846","4,8,4,#e89820","8,8,1,#f8d820","9,8,1,#533846","10,8,1,#f05828","11,8,6,#533846","2,9,1,#533846","3,9,6,#e89820","9,9,1,#533846","10,9,5,#f05828","15,9,1,#533846","3,10,2,#533846","5,10,6,#e89820","11,10,4,#533846","5,11,6,#533846"];
    const DINO = ["11,0,7,#3d3d3d","10,1,2,#3d3d3d","12,1,1,#ffffff","13,1,7,#3d3d3d","10,2,10,#3d3d3d","10,3,10,#3d3d3d","10,4,5,#3d3d3d","10,5,8,#3d3d3d","0,6,1,#3d3d3d","9,6,4,#3d3d3d","0,7,1,#3d3d3d","8,7,5,#3d3d3d","0,8,2,#3d3d3d","7,8,9,#3d3d3d","0,9,3,#3d3d3d","5,9,8,#3d3d3d","14,9,1,#3d3d3d","0,10,12,#3d3d3d","0,11,12,#3d3d3d","1,12,11,#3d3d3d","2,13,9,#3d3d3d","3,14,7,#3d3d3d","4,15,3,#3d3d3d","8,15,2,#3d3d3d","4,16,2,#3d3d3d","9,16,1,#3d3d3d","4,17,1,#3d3d3d","9,17,1,#3d3d3d","4,18,1,#3d3d3d","9,18,1,#3d3d3d","4,19,2,#3d3d3d","9,19,2,#3d3d3d"];

    function picture(pixels, size, box, colors) {
        const rects = pixels.map(pixel => {
            const [x, y, width, fill] = pixel.split(',');
            return `<rect x="${x}" y="${y}" width="${width}" height="1" fill="${colors[fill] || fill}"/>`;
        }).join('');
        return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size[0]}" ` +
            `height="${size[1]}" viewBox="${box}" shape-rendering="crispEdges">${rects}</svg>`);
    }

    // eine Farbe als #rrggbb (Farbton 0–360)
    function color(hue, lightness) {
        const part = n => {
            const k = (n + hue / 30) % 12;
            const value = lightness - 0.75 * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
            return Math.round(255 * value).toString(16).padStart(2, '0');
        };
        return '#' + part(0) + part(8) + part(4);
    }

    function background(hue, symbol) {
        const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">` +
            `<text x="20" y="60" font-size="34">${symbol}</text><text x="120" y="160" font-size="24">${symbol}</text></svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(tile)}"), ` +
            `linear-gradient(160deg, ${color(hue, 0.16)}, ${color((hue + 60) % 360, 0.45)})`;
    }

    function create(year) {
        const edition = year - FIRST_YEAR - 1; // 2027 ist die erste neue Ausgabe
        const seen = {}; // wie oft ein Shop-Bereich in diesem Jahr schon vorkam
        return FIRST_EDITION.map(({ day, type }) => {
            const number = seen[type] || 0;
            seen[type] = number + 1;
            const id = `adv-${year}-${day}`;
            const gift = (name, value, icon) => ({ day, type, id, name: `${name} ${year}`, value, icon });
            if (type === 'avatar') {
                const [icon, name] = AVATARS[(edition * 8 + number) % AVATARS.length];
                return gift(name, icon, icon);
            }
            if (type === 'confetti') {
                const [icon, name] = CONFETTI[(edition * 3 + number) % CONFETTI.length];
                return gift(name, icon, icon);
            }
            // Farben wandern jedes Jahr um den Farbkreis weiter
            const hue = (edition * 47 + number * 97 + { bird: 0, dino: 130, wave: 230, background: 300 }[type]) % 360;
            const colorName = COLORS[Math.floor(hue / 36)];
            if (type === 'bird') {
                const value = picture(BIRD, [51, 36], '0 0 17 12',
                    { '#f8d820': color(hue, 0.62), '#e89820': color(hue, 0.4), '#f05828': color((hue + 180) % 360, 0.55) });
                return gift(`${colorName} bird`, value, '🐦');
            }
            if (type === 'dino') return gift(`${colorName} dino`, picture(DINO, [40, 40], '0 0 20 20', { '#3d3d3d': color(hue, 0.4) }), '🦕');
            if (type === 'wave') return gift(`${colorName} trail`, color(hue, 0.68), '〰️');
            const [symbol, name] = SCENES[(edition * 3 + number) % SCENES.length];
            return gift(name, background(hue, symbol), symbol);
        });
    }

    // auch für die Feiertags-Artikel (seasons.js)
    window.limitedArt = {
        bird: hue => picture(BIRD, [51, 36], '0 0 17 12',
            { '#f8d820': color(hue, 0.62), '#e89820': color(hue, 0.4), '#f05828': color((hue + 180) % 360, 0.55) }),
        background(hue, secondHue, symbol) {
            const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">` +
                `<text x="20" y="60" font-size="34">${symbol}</text><text x="120" y="160" font-size="24">${symbol}</text></svg>`;
            return `url("data:image/svg+xml,${encodeURIComponent(tile)}"), ` +
                `linear-gradient(160deg, ${color(hue, 0.18)}, ${color(secondHue, 0.45)})`;
        }
    };

    const editions = {};
    // die 24 Geschenke eines Jahres; dasselbe Jahr ergibt immer dieselben
    window.adventGifts = year => {
        if (year <= FIRST_YEAR) return FIRST_EDITION;
        return editions[year] || (editions[year] = create(year));
    };
})();

// extras.js ruft createAdvent auf
window.createAdvent = function (core) {
    'use strict';

    // Reihenfolge der Türchen im Kalender (absichtlich durcheinander)
    const ORDER = [7, 18, 3, 12, 21, 1, 15, 9, 24, 5, 20, 11, 2, 16, 23, 8, 13, 4, 19, 10, 22, 6, 17, 14];
    const SECTIONS = {
        avatar: 'Avatar', bird: 'Flappy Bird color', wave: 'Wave trail', dino: 'Dino color',
        confetti: 'Confetti', background: 'Background'
    };
    const $ = id => document.getElementById(id);

    // Die geöffneten Türchen gelten immer nur für das laufende Jahr
    function opened() {
        const year = new Date().getFullYear();
        const saved = core.data.advent;
        if (!saved || saved.year !== year) core.data.advent = { year, doors: {} };
        return core.data.advent.doors;
    }

    // Jedes Profil bekommt hinter den Türchen etwas anderes: Die Geschenke werden einmal im Jahr gemischt.
    // Am 24. hat trotzdem jeder alle 24 bekommen.
    function gift(day) {
        const doors = opened();
        const advent = core.data.advent;
        const gifts = window.adventGifts(advent.year);
        if (!advent.order) {
            // schon geöffnete Türchen behalten ihr Geschenk, der Rest wird ausgelost
            const rest = gifts.map(g => g.day).filter(d => !doors[d]);
            for (let i = rest.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [rest[i], rest[j]] = [rest[j], rest[i]];
            }
            advent.order = {};
            gifts.forEach(g => { advent.order[g.day] = doors[g.day] ? g.day : rest.pop(); });
            core.save();
        }
        return gifts.find(g => g.day === advent.order[day]);
    }

    function open(day) {
        const now = new Date();
        if (now.getMonth() !== 11) return;
        if (day > now.getDate()) {
            $('adventMsg').textContent = `This door opens on December ${day}.`;
            return;
        }
        const doors = opened();
        if (doors[day]) {
            $('adventMsg').textContent = `Door ${day}: ${doors[day]}`;
            return;
        }
        if (core.isBlocked()) return;

        const { id, name, type, icon } = gift(day);
        const description = `${icon} ${name} (${SECTIONS[type]})`;
        const isNew = !core.data.owned.includes(id);
        if (isNew) core.data.owned.push(id);
        doors[day] = description;
        core.reward();
        $('adventMsg').textContent = isNew
            ? `🎁 Limited edition: ${description}! Activate it in the shop.`
            : `🎁 ${description} – you already have this.`;
        if (isNew) core.announce(icon, 'Limited edition!', `${name} (${SECTIONS[type]})`);
    }

    function render() {
        const now = new Date();
        const december = now.getMonth() === 11;
        $('advent').hidden = !december;
        if (!december) return;

        const doors = opened();
        $('adventTitle').textContent = `🎄 Advent calendar ${now.getFullYear()}`;
        const grid = $('adventDoors');
        grid.textContent = '';
        ORDER.forEach(day => {
            const door = document.createElement('button');
            door.type = 'button';
            door.dataset.day = day;
            const state = doors[day] ? 'opened' : day <= now.getDate() ? 'ready' : 'locked';
            door.className = 'advent-door ' + state;
            door.textContent = state === 'opened' ? gift(day).icon : day;
            door.title = state === 'ready' ? 'Open me!' : '';
            door.addEventListener('click', () => open(day));
            grid.appendChild(door);
        });
    }

    return { render };
};
