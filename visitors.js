// Besucher zählen (nur über "node server.js"). Jeder Browser bekommt eine zufällige Nummer, ohne Namen.
// Die Zahlen sieht man nur auf dem Computer, auf dem der Server läuft (unter http://localhost:3000).
(function () {
    if (!location.protocol.startsWith('http')) return;
    const KEY = 'shared_visitor_id'; // für alle Profile gemeinsam
    const panel = document.getElementById('visitorsPanel');
    const text = document.getElementById('visitorsText');

    function visitorId() {
        let id = localStorage.getItem(KEY);
        if (!id) {
            id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
            localStorage.setItem(KEY, id);
        }
        return id;
    }

    async function count() {
        await fetch('/api/visitors', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: visitorId() })
        });
    }

    async function render() {
        const response = await fetch('/api/visitors');
        if (!response.ok) return; // anderes Gerät: nichts anzeigen
        const numbers = await response.json();
        text.textContent = `Verschiedene Besucher insgesamt: ${numbers.total} · heute: ${numbers.today} · in den letzten 7 Tagen: ${numbers.week}`;
        panel.hidden = false;
    }

    count().catch(() => {}); // das Zählen darf die Seite nie stören
    if (panel) {
        // beim Öffnen neu laden
        panel.addEventListener('toggle', () => render().catch(() => {}));
        render().catch(() => {});
    }
})();
