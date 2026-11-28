// Sicherung: alle Lernlisten als Datei herunterladen und wieder laden.
(function () {
    const SUBJECTS = ['franzoesisch', 'englisch', 'deutsch'];
    const exportBtn = document.getElementById('exportBtn');
    const importInput = document.getElementById('importInput');
    const msg = document.getElementById('backupMsg');
    if (!exportBtn || !importInput || !msg) return;

    function read(key) {
        try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
    }

    // Die Listen eines Fachs, auch aus der früheren einzelnen Lernliste
    function listsOf(subject) {
        const saved = read('mathe_lernlisten_' + subject);
        if (saved && Array.isArray(saved.lists) && saved.lists[saved.active]) return saved;
        const old = read('mathe_lernliste_' + subject);
        return { active: 0, lists: [{ name: 'Lektion 1', words: Array.isArray(old) ? old : [] }] };
    }

    // Nur vollständige Wörter aus der Datei übernehmen
    function cleanWord(subject, word) {
        const text = value => (typeof value === 'string' ? value.trim() : '');
        if (!word) return null;
        if (subject === 'deutsch') {
            const german = text(word.word) || text(word.noun) || text(word.verb);
            return german ? { word: german } : null;
        }
        const key = subject === 'franzoesisch' ? 'fr' : 'en';
        return text(word.de) && text(word[key]) ? { de: text(word.de), [key]: text(word[key]) } : null;
    }

    exportBtn.addEventListener('click', () => {
        const backup = { app: 'uebung-macht-den-meister', subjects: {} };
        SUBJECTS.forEach(subject => { backup.subjects[subject] = listsOf(subject).lists; });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
        link.download = 'meine-lernlisten.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        msg.textContent = 'Die Datei "meine-lernlisten.json" wird heruntergeladen.';
    });

    // Geladene Listen kommen dazu; vorhandene Listen werden nie überschrieben
    function addLists(backup) {
        let added = 0;
        SUBJECTS.forEach(subject => {
            const incoming = backup.subjects[subject];
            if (!Array.isArray(incoming)) return;
            const data = listsOf(subject);
            incoming.forEach(list => {
                if (!list || !Array.isArray(list.words)) return;
                const words = list.words.map(word => cleanWord(subject, word)).filter(Boolean);
                if (words.length === 0) return;
                const same = JSON.stringify(words);
                if (data.lists.some(l => JSON.stringify(l.words.map(w => cleanWord(subject, w)).filter(Boolean)) === same)) return;
                const base = String(list.name || 'Geladene Liste');
                let name = base;
                for (let n = 2; data.lists.some(l => l.name === name); n++) name = `${base} (${n})`;
                // eine leere Liste mit demselben Namen wird ersetzt statt verdoppelt
                const empty = data.lists.findIndex(l => l.name === base && l.words.length === 0);
                if (empty >= 0) data.lists[empty] = { name: base, words };
                else data.lists.push({ name, words });
                added++;
            });
            localStorage.setItem('mathe_lernlisten_' + subject, JSON.stringify(data));
        });
        return added;
    }

    importInput.addEventListener('change', () => {
        const file = importInput.files[0];
        if (!file) return;
        file.text().then(content => {
            const backup = JSON.parse(content);
            if (!backup || backup.app !== 'uebung-macht-den-meister' || !backup.subjects) throw new Error('falsche Datei');
            const added = addLists(backup);
            msg.textContent = added ? `${added} Liste(n) geladen.` : 'Alle Listen aus der Datei hast du schon.';
            document.dispatchEvent(new Event('listsChanged'));
        }).catch(() => {
            msg.textContent = 'Diese Datei konnte nicht geladen werden.';
        }).finally(() => { importInput.value = ''; });
    });
})();
