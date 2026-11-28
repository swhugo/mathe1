// Mehrere Profile auf einem Computer. Jedes Profil hat eigene Punkte, Lernlisten, Highscores und Einkäufe.
// Die Daten des aktiven Profils liegen wie bisher unter "mathe_...", die der anderen sind zwischengelagert.
// Dieses Skript muss vor allen anderen laufen.
(function () {
    const REGISTRY = 'profiles_registry';
    const DATA = 'profiles_data_';
    // gilt für den ganzen Computer, damit man einer Sperre nicht durch Profilwechsel entkommt
    const SHARED = ['mathe_ban', 'mathe_strikes', 'mathe_infinite'];

    const ownKeys = () => Object.keys(localStorage).filter(k => k.startsWith('mathe_') && !SHARED.includes(k));
    const readJson = key => {
        try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
    };

    let registry = readJson(REGISTRY);
    if (!registry || !Array.isArray(registry.list)) {
        registry = { active: 1, next: 2, pending: null, list: [{ id: 1, label: 'Spieler 1' }] };
    }
    const save = () => localStorage.setItem(REGISTRY, JSON.stringify(registry));

    // Profilwechsel durchführen, bevor irgendetwas die Daten liest
    try {
        const target = registry.pending;
        if (target && target !== registry.active && registry.list.some(p => p.id === target)) {
            const current = {};
            ownKeys().forEach(key => { current[key] = localStorage.getItem(key); });
            localStorage.setItem(DATA + registry.active, JSON.stringify(current));
            const next = readJson(DATA + target) || {};
            ownKeys().forEach(key => localStorage.removeItem(key));
            Object.entries(next).forEach(([key, value]) => localStorage.setItem(key, value));
            localStorage.removeItem(DATA + target);
            registry.active = target;
        }
        registry.pending = null;
        save();
    } catch (e) {}

    function switchTo(id) {
        registry.pending = id;
        save();
        location.reload();
    }

    window.profiles = {
        list: () => registry.list,
        activeId: () => registry.active,
        // ein gespeicherter Wert eines beliebigen Profils
        read(id, key) {
            if (id === registry.active) return localStorage.getItem(key);
            const data = readJson(DATA + id);
            return data && key in data ? data[key] : null;
        },
        switchTo,
        create(label) {
            const id = registry.next++;
            registry.list.push({ id, label });
            switchTo(id);
        },
        remove(id) {
            if (id === registry.active) return;
            registry.list = registry.list.filter(p => p.id !== id);
            localStorage.removeItem(DATA + id);
            save();
        }
    };
})();
