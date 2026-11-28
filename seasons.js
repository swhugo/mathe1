// Feiertage: Während jeder Saison gibt es limitierte Artikel zu kaufen, jedes Jahr neue.
// Wer sie gekauft hat, behält sie; nach der Saison kann man sie nicht mehr bekommen.
(function () {
    const FIRST_YEAR = 2027; // erstes Jahr mit Feiertags-Artikeln
    const DAY_MS = 24 * 60 * 60 * 1000;

    const list = text => text.split(';').map(entry => entry.split(' '));
    const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

    // Ostersonntag eines Jahres (Gaußsche Osterformel)
    function easter(year) {
        const a = year % 19, b = Math.floor(year / 100), c = year % 100;
        const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
        const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
        const m = Math.floor((a + 11 * h + 22 * l) / 451);
        const month = Math.floor((h + l - 7 * m + 114) / 31);
        return new Date(year, month - 1, (h + l - 7 * m + 114) % 31 + 1);
    }

    // from/to: erster und letzter Tag der Saison im Jahr "year"; hues: Farben für Vogel und Hintergrund
    const SEASONS = {
        newyear: {
            title: 'Silvester & Neujahr', icon: '🎆', hues: [250, 290],
            from: year => new Date(year - 1, 11, 27), to: year => new Date(year, 0, 6),
            avatars: list('🥳 Partygast;🎩 Zylinder;🐷 Glücksschwein;🍀 Glücksklee;🎆 Feuerwerk;🧨 Böller'),
            confetti: list('🎆 Feuerwerk;🎉 Party;🍀 Glücksklee')
        },
        valentine: {
            title: 'Valentinstag', icon: '💘', hues: [340, 10],
            from: year => new Date(year, 1, 7), to: year => new Date(year, 1, 14),
            avatars: list('💘 Amor;🧸 Teddy;🌹 Rose;🥰 Verliebt;💌 Liebesbrief;🕊️ Taube'),
            confetti: list('💖 Glitzerherzen;🌹 Rosen;💌 Briefe')
        },
        carnival: {
            title: 'Karneval', icon: '🤡', hues: [40, 190],
            from: year => addDays(easter(year), -52), to: year => addDays(easter(year), -47),
            avatars: list('🤡 Clown;🥸 Verkleidet;🦹 Schurke;🎭 Maske;🤠 Cowboy;🧚 Fee'),
            confetti: list('🎊 Konfettiregen;🎈 Luftballons;🎭 Masken')
        },
        easter: {
            title: 'Ostern', icon: '🐰', hues: [90, 55],
            from: year => addDays(easter(year), -7), to: year => addDays(easter(year), 1),
            avatars: list('🐰 Osterhase;🐣 Küken;🥚 Osterei;🐑 Lamm;🌷 Tulpe;🐥 Entchen'),
            confetti: list('🥚 Eier;🌷 Tulpen;🐣 Küken')
        },
        summer: {
            title: 'Sommerferien', icon: '🏖️', hues: [195, 45],
            from: year => new Date(year, 6, 1), to: year => new Date(year, 7, 31),
            avatars: list('😎 Sonnenbrille;🏄 Surfer;🍦 Eis;🏖️ Strand;🦩 Flamingo;🐠 Fisch'),
            confetti: list('🍉 Melonen;🌴 Palmen;🐚 Muscheln')
        },
        halloween: {
            title: 'Halloween', icon: '🎃', hues: [25, 275],
            from: year => new Date(year, 9, 24), to: year => new Date(year, 10, 1),
            avatars: list('👻 Geist;🎃 Kürbis;🦇 Fledermaus;🧛 Vampir;🧙‍♀️ Hexe;🧟 Zombie;🕷️ Spinne;🐈‍⬛ Schwarze-Katze'),
            confetti: list('🕸️ Spinnweben;🦇 Fledermäuse;🎃 Kürbisse')
        }
    };

    // die 6 Artikel einer Saison in einem Jahr; dasselbe Jahr ergibt immer dieselben
    function items(key, year) {
        const season = SEASONS[key];
        if (!season || year < FIRST_YEAR) return [];
        const edition = year - FIRST_YEAR;
        const art = window.limitedArt;
        const make = (number, type, name, price, value) =>
            ({ id: `season-${key}-${year}-${number}`, type, name: `${name} ${year}`, price, value });
        const avatars = [0, 1, 2].map(i => {
            const [icon, name] = season.avatars[(edition * 3 + i) % season.avatars.length];
            return make(i, 'avatar', name, 150 + i * 50, icon);
        });
        const [symbol, confettiName] = season.confetti[edition % season.confetti.length];
        const hue = (season.hues[0] + edition * 23) % 360;
        return [
            ...avatars,
            make(3, 'confetti', confettiName, 200, symbol),
            make(4, 'bird', `${season.title}-Vogel`, 300, art.bird(hue)),
            make(5, 'background', season.title, 500, art.background(season.hues[1], season.hues[0], symbol))
        ];
    }

    // alle Saisons, die an diesem Datum laufen
    function active(now = new Date()) {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const found = [];
        Object.entries(SEASONS).forEach(([key, season]) => {
            // Silvester gehört schon im Dezember zum nächsten Jahr
            [now.getFullYear(), now.getFullYear() + 1].forEach(year => {
                if (year < FIRST_YEAR) return;
                const from = season.from(year).getTime(), to = season.to(year).getTime();
                if (today >= from && today < to + DAY_MS / 2) {
                    found.push({ key, year, title: season.title, icon: season.icon, to: season.to(year) });
                }
            });
        });
        return found;
    }

    window.holidaySeasons = { active, items };
})();
