// Prüft Wörter der Lernlisten: mindestens 3 Buchstaben und im Wörterbuch (Wiktionary, braucht Internet).
(function () {
    'use strict';

    const MIN_LETTERS = 3;

    // Wörterbuch pro Fach; section findet den Abschnitt der richtigen Sprache auf der Seite
    const DICTIONARIES = {
        franzoesisch: { site: 'fr', section: /\{\{langue\|fr\}\}/, articles: ['le', 'la', 'les', 'un', 'une', 'des', 'du', 'de'] },
        englisch: { site: 'en', section: /(^|\n)==\s*English\s*==/, articles: ['the', 'a', 'an', 'to'] },
        deutsch: { site: 'de', section: /\{\{Sprache\|Deutsch\}\}/, articles: ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer'] }
    };

    const known = new Map(); // einzelnes Wort -> steht es im Wörterbuch?

    // Die Wörter ohne Artikel und Satzzeichen, z. B. "l'école" -> ["école"]
    function parts(subject, text) {
        return text.normalize('NFC').replace(/’/g, "'").split(/[^\p{L}'-]+/u)
            .map(word => (subject === 'franzoesisch' ? word.replace(/^(l|d|j|qu|s|c|n|m|t)'/i, '') : word))
            .map(word => word.replace(/^['-]+|['-]+$/g, ''))
            .filter(word => word && !DICTIONARIES[subject].articles.includes(word.toLowerCase()));
    }

    // mindestens ein Wort muss lang genug sein und nicht nur aus einem Buchstaben bestehen ("iii")
    function longEnough(word) {
        const letters = word.toLowerCase().replace(/[^\p{L}]/gu, '');
        return letters.length >= MIN_LETTERS && new Set(letters).size > 1;
    }

    // Groß- und Kleinschreibung ist egal: alle üblichen Schreibweisen nachschlagen
    function spellings(word) {
        const lower = word.toLowerCase();
        return [...new Set([word, lower, lower.charAt(0).toUpperCase() + lower.slice(1)])];
    }

    async function lookUp(subject, word) {
        const key = subject + ':' + word;
        if (known.has(key)) return known.get(key);
        const { site, section } = DICTIONARIES[subject];
        const query = new URLSearchParams({
            action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main',
            titles: spellings(word).join('|'), redirects: '1', format: 'json', formatversion: '2', origin: '*'
        });
        const response = await fetch(`https://${site}.wiktionary.org/w/api.php?${query}`,
            { referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error('Wörterbuch antwortet nicht');
        const pages = (await response.json()).query.pages;
        const found = pages.some(page => page.revisions && section.test(page.revisions[0].slots.main.content));
        known.set(key, found);
        return found;
    }

    // 'short' = zu kurz, 'fake' = kein echtes Wort, 'unknown' = noch nicht geprüft, 'ok' = zählt
    function status(subject, text) {
        const words = parts(subject, text);
        if (!words.some(longEnough)) return 'short';
        const results = words.map(word => known.get(subject + ':' + word));
        if (results.includes(false)) return 'fake';
        return results.includes(undefined) ? 'unknown' : 'ok';
    }

    window.wordCheck = {
        status,
        // wie status, schlägt die Wörter aber vorher nach
        async check(subject, text) {
            if (status(subject, text) === 'short') return 'short';
            try {
                for (const word of parts(subject, text)) await lookUp(subject, word);
            } catch (e) {} // ohne Internet bleibt es 'unknown'
            return status(subject, text);
        },
        // gleiches Wort = gleicher Schlüssel, egal ob mit Artikel, Satzzeichen oder doppelt
        key: (subject, text) => [...new Set(parts(subject, text).map(word => word.toLowerCase()))].sort().join(' '),
        messages: {
            short: 'Das Wort braucht mindestens 3 Buchstaben.',
            fake: 'Das ist kein echtes Wort (oder falsch geschrieben).',
            unknown: 'Das Wort konnte nicht geprüft werden. Hast du Internet?'
        }
    };
})();
