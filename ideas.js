// Ideen-Box. Zwei Möglichkeiten:
// 1. Seite direkt als Datei geöffnet: Die Ideen werden in diesem Browser gespeichert und hier angezeigt.
// 2. Seite über "node server.js": Auch andere Geräte im selben WLAN können Ideen schicken. Sie landen auf dem
//    Computer in der Datei ideas.json; lesen und löschen kann man sie nur dort (unter http://localhost:3000).
(function () {
    const KEY = 'shared_ideas'; // für alle Profile gemeinsam
    const form = document.getElementById('ideasForm');
    if (!form) return;
    const list = document.getElementById('ideasList');
    const title = document.getElementById('ideasTitle');
    const message = document.getElementById('ideasMsg');
    const useServer = location.protocol.startsWith('http');

    function readLocal() {
        try {
            const ideas = JSON.parse(localStorage.getItem(KEY));
            return Array.isArray(ideas) ? ideas : [];
        } catch (e) {
            return [];
        }
    }

    const store = useServer ? {
        // null = hier darf man die Ideen nicht lesen (anderes Gerät)
        async load() {
            const response = await fetch('/api/ideas');
            return response.ok ? response.json() : null;
        },
        async add(idea) {
            const response = await fetch('/api/ideas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(idea)
            });
            if (!response.ok) throw new Error('nicht gespeichert');
        },
        async remove(id) {
            const response = await fetch('/api/ideas/' + id, { method: 'DELETE' });
            if (!response.ok) throw new Error('nicht gelöscht');
        }
    } : {
        async load() { return readLocal(); },
        async add(idea) {
            const id = Date.now().toString(36);
            localStorage.setItem(KEY, JSON.stringify([...readLocal(), { ...idea, id, date: new Date().toISOString() }]));
        },
        async remove(id) {
            localStorage.setItem(KEY, JSON.stringify(readLocal().filter(idea => idea.id !== id)));
        }
    };

    async function render() {
        let ideas = null;
        try { ideas = await store.load(); } catch (e) {}
        list.textContent = '';
        title.hidden = !ideas;
        if (!ideas) return;
        title.textContent = ideas.length ? `Alle Ideen (${ideas.length})` : 'Noch keine Ideen.';
        // die neueste zuerst
        ideas.slice().reverse().forEach(idea => {
            const item = document.createElement('li');
            const text = document.createElement('span');
            const day = new Date(idea.date).toLocaleDateString('de-DE');
            text.textContent = `${idea.text} — ${idea.name || 'ohne Namen'}, ${day}`;
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.textContent = '✕';
            remove.title = 'Idee löschen';
            remove.addEventListener('click', async () => {
                if (!confirm('Diese Idee wirklich löschen?')) return;
                try { await store.remove(idea.id); } catch (e) { message.textContent = 'Löschen hat nicht geklappt.'; }
                render();
            });
            item.append(text, remove);
            list.appendChild(item);
        });
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const text = form.elements.idea.value.trim();
        if (!text) {
            message.textContent = 'Schreib zuerst deine Idee auf.';
            return;
        }
        const button = form.querySelector('button');
        button.disabled = true; // nicht doppelt abschicken
        try {
            await store.add({ text, name: form.elements.name.value.trim() });
            form.reset();
            message.textContent = '✅ Danke! Deine Idee ist gespeichert.';
            await render();
        } catch (e) {
            message.textContent = 'Das hat nicht geklappt. Deine Idee steht noch im Feld.';
        }
        button.disabled = false;
    });

    // beim Öffnen neu laden, damit neue Ideen von anderen erscheinen
    form.closest('details').addEventListener('toggle', render);
    render();
})();
