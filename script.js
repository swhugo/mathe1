(function () {
'use strict';

// --- Manipulationsschutz für den Highscore ---
// Der Wert wird zusammen mit einer Prüfsumme gespeichert. Wer ihn im Browser
// (Untersuchen > Anwendung > Local Storage) ändert, macht die Prüfsumme ungültig.
const HS_KEY = 'mathe_highscore';
const HS_SALT = 'm4th3-s4lz-7Qx!';

function checksum(text) {
    // cyrb53-Hash
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function sign(value) {
    return value + '.' + checksum(HS_SALT + value + HS_SALT);
}

function unsign(stored) {
    if (typeof stored !== 'string') return null;
    const idx = stored.lastIndexOf('.');
    if (idx < 1) return null;
    const value = stored.slice(0, idx);
    return sign(value) === stored ? value : null;
}

let hacked = false;

// --- Sperre bei Manipulation: 1. Mal 1 Woche, 2. Mal 2 Wochen, ab dem 3. Mal 3 Wochen ---
const BAN_KEY = 'mathe_ban';
const STRIKE_KEY = 'mathe_strikes';
const DAY_MS = 24 * 60 * 60 * 1000;
const BAN_DURATIONS = [7 * DAY_MS, 14 * DAY_MS, 21 * DAY_MS];
let banUntil = 0;
let strikes = 0;

function banDuration(n) {
    return BAN_DURATIONS[Math.min(Math.max(n, 1), BAN_DURATIONS.length) - 1];
}

function readCookie(key) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + key + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
}

function writeCookie(key, signed, expires) {
    try {
        document.cookie = key + '=' + encodeURIComponent(signed) +
            '; expires=' + expires.toUTCString() + '; path=/; SameSite=Lax';
    } catch (e) {}
}

function writeBan(until) {
    const signed = sign(String(until));
    try { localStorage.setItem(BAN_KEY, signed); } catch (e) {}
    writeCookie(BAN_KEY, signed, new Date(until));
}

// Anzahl bisheriger Verstöße (bleibt dauerhaft gespeichert, auch nach Ablauf der Sperre)
function writeStrikes(n) {
    const signed = sign(String(n));
    try { localStorage.setItem(STRIKE_KEY, signed); } catch (e) {}
    writeCookie(STRIKE_KEY, signed, new Date(Date.now() + 20 * 365 * DAY_MS));
}

function readStrikes() {
    const raws = [];
    try { raws.push(localStorage.getItem(STRIKE_KEY)); } catch (e) {}
    raws.push(readCookie(STRIKE_KEY));
    let n = 0;
    let broken = false;
    raws.forEach(raw => {
        if (raw === null) return;
        const v = unsign(raw);
        const x = parseInt(v, 10);
        if (v === null || Number.isNaN(x) || x < 0) broken = true;
        else n = Math.max(n, x);
    });
    return { n, broken };
}

// Neuen Verstoß zählen und Ende der Sperre berechnen. Manipulierte Zähler zählen als Verstoß.
function registerStrike() {
    strikes = readStrikes().n + 1;
    writeStrikes(strikes);
    const until = Date.now() + banDuration(strikes);
    writeBan(until);
    return until;
}

// Liefert das Ende der Sperre (ms) oder 0. Ein kaputter Eintrag zählt als neue Manipulation.
function getBanUntil() {
    const raws = [];
    try { raws.push(localStorage.getItem(BAN_KEY)); } catch (e) {}
    raws.push(readCookie(BAN_KEY));
    let until = 0;
    let broken = false;
    raws.forEach(raw => {
        if (raw === null) return;
        const v = unsign(raw);
        const n = parseInt(v, 10);
        if (v === null || Number.isNaN(n)) broken = true;
        else until = Math.max(until, n);
    });
    if (broken) {
        until = registerStrike();
    } else if (until > Date.now()) {
        writeBan(until); // fehlende Kopie (localStorage/Cookie) wiederherstellen
    }
    return until > Date.now() ? until : 0;
}

// Ban for one day when someone types a swear word or an odd word as a name (no violation is counted)
const NAME_BAN_KEY = 'mathe_ban_name';
const NAME_WARN_KEY = 'mathe_name_warning';
// The first swear word or odd word is only a warning, the next one is a one-day ban
function banForName() {
    let warned = false;
    try { warned = unsign(localStorage.getItem(NAME_WARN_KEY)) === '1'; } catch (e) {}
    if (!warned) {
        try { localStorage.setItem(NAME_WARN_KEY, sign('1')); } catch (e) {}
        alert('⚠️ Warning! That name is not allowed (no swear words or odd words). Next time you will be banned for one day.');
        return;
    }
    if (banUntil && banUntil > Date.now() + DAY_MS) return; // a longer ban is already running
    banUntil = Date.now() + DAY_MS;
    writeBan(banUntil);
    try { localStorage.setItem(NAME_BAN_KEY, sign(String(banUntil))); } catch (e) {}
    showBanScreen();
}
function isNameBan() {
    try { return unsign(localStorage.getItem(NAME_BAN_KEY)) === String(banUntil); } catch (e) { return false; }
}

function showBanScreen() {
    if (document.getElementById('banOverlay')) return;
    const days = Math.ceil((banUntil - Date.now()) / DAY_MS);
    if (!strikes) strikes = readStrikes().n;
    const overlay = document.createElement('div');
    overlay.id = 'banOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;' +
        'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        'text-align:center;font-family:sans-serif;';
    overlay.innerHTML = '<div style="font-size:min(60vh,60vw);line-height:1">💀</div>' +
        '<div style="font-size:28px;margin-top:20px">' + (isNameBan() ? 'That name is not allowed. You are banned for one day.' : 'You cheated! (Violation no. ' + strikes + ')') + '</div>' +
        '<div style="font-size:18px;margin-top:10px">Locked until ' +
        new Date(banUntil).toLocaleString('en-GB') + ' (' + days + ' more day' + (days === 1 ? '' : 's') + ')</div>';
    document.body.appendChild(overlay);
    if (elements && elements.answerInput) elements.answerInput.disabled = true;
}

// --- Reset der Sperre: Taste R -> Code eingeben ---
// Der Code wird nur als Prüfsumme gespeichert, nicht im Klartext.
const RESET_HASH = '1vsnnjj04ty';

function clearBan() {
    banUntil = 0;
    strikes = 0;
    hacked = false;
    try { localStorage.removeItem(BAN_KEY); } catch (e) {}
    try { localStorage.removeItem(STRIKE_KEY); } catch (e) {}
    try { localStorage.removeItem(NAME_BAN_KEY); } catch (e) {}
    Object.keys(SUBJECTS).forEach(subject => {
        try { localStorage.removeItem(hsKey(subject)); } catch (e) {}
    });
    document.cookie = BAN_KEY + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = STRIKE_KEY + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    const overlay = document.getElementById('banOverlay');
    if (overlay) overlay.remove();
    location.reload();
}

document.addEventListener('keydown', e => {
    if (e.key !== 'r' && e.key !== 'R') return;
    if (!document.getElementById('banOverlay')) return;
    e.preventDefault();
    const code = prompt('Enter reset code:');
    if (code === null) return;
    if (checksum(HS_SALT + 'reset:' + code.trim()) === RESET_HASH) clearBan();
    else alert('Wrong code.');
});

function triggerBan() {
    // Läuft bereits eine Sperre, zählt das nicht als weiterer Verstoß
    if (!banUntil || banUntil <= Date.now()) {
        banUntil = registerStrike();
    }
    showBanScreen();
}

// Sperre prüfen; Overlay wiederherstellen, falls es per "Untersuchen" entfernt wurde
function enforceBan() {
    if (!banUntil) banUntil = getBanUntil();
    else if (banUntil <= Date.now()) { banUntil = 0; return; }
    else getBanUntil();
    if (banUntil) showBanScreen();
}

// Jedes Fach hat seinen eigenen Highscore. Mathe behält den alten Speicherplatz.
function hsKey(subject) {
    return subject === 'mathe' ? HS_KEY : HS_KEY + '_' + subject;
}

function saveHighScore(score) {
    try { localStorage.setItem(hsKey(state.subject), sign(String(score))); } catch (e) {}
}

function loadHighScore() {
    try {
        const key = hsKey(state.subject);
        const raw = localStorage.getItem(key);
        if (raw === null) return 0;
        const value = unsign(raw);
        const n = parseInt(value, 10);
        if (value === null || Number.isNaN(n) || n < 0) {
            // manipuliert -> zurücksetzen, Totenkopf anzeigen
            localStorage.removeItem(key);
            hacked = true;
            triggerBan();
            return 0;
        }
        return n;
    } catch (e) {
        return 0;
    }
}

// Bester je erreichter Wert für den Bonus
function recordKey() {
    return 'mathe_rekord_' + state.subject;
}

function loadRecord() {
    let saved = 0;
    try { saved = parseInt(unsign(localStorage.getItem(recordKey())), 10) || 0; } catch (e) {}
    return Math.max(saved, state.highScore || 0);
}

function saveRecord(n) {
    try { localStorage.setItem(recordKey(), sign(String(n))); } catch (e) {}
}

// --- Punkte: +1 für jede richtige Antwort, +10 für einen neuen Rekord (einmal pro Runde) ---
const RECORD_BONUS = 10;
const POINTS_KEY = 'mathe_points';

function savePoints(n) {
    try { localStorage.setItem(POINTS_KEY, sign(String(n))); } catch (e) {}
}

function loadPoints() {
    try {
        const raw = localStorage.getItem(POINTS_KEY);
        if (raw === null) return 0;
        const v = unsign(raw);
        const n = parseInt(v, 10);
        if (v === null || Number.isNaN(n) || n < 0) {
            localStorage.removeItem(POINTS_KEY);
            return 0;
        }
        return n;
    } catch (e) {
        return 0;
    }
}

const SUBJECTS = {
    mathe: {
        title: 'Math trainer',
        flag: 'math.svg',
        subtitle: 'Practice addition, subtraction, multiplication and division',
        settingsId: 'mathSettings'
    },
    franzoesisch: {
        title: 'French trainer',
        flag: 'flag-fr.svg',
        subtitle: 'Enter your words and practice them (nouns with article)',
        settingsId: 'franzoesischSettings'
    },
    englisch: {
        title: 'English trainer',
        flag: 'flag-gb.svg',
        subtitle: 'Enter your words and practice them',
        settingsId: 'englischSettings'
    },
    deutsch: {
        title: 'German trainer',
        flag: 'flag-de.svg',
        subtitle: 'Enter your words and practice spelling them correctly',
        settingsId: 'deutschSettings'
    },
    geografie: {
        title: 'Geography quiz',
        flag: 'globe.svg',
        subtitle: 'Which country has this flag? (needs internet)',
        settingsId: 'geografieSettings'
    },
    flugzeuge: {
        title: 'Plane quiz',
        flag: 'plane.svg',
        subtitle: 'Which plane is this? (needs internet)',
        settingsId: 'flugzeugeSettings'
    },
    fluglinien: {
        title: 'Airline quiz',
        flag: 'tail.svg',
        subtitle: 'Which airline does this tail fin belong to? (needs internet)',
        settingsId: 'fluglinienSettings'
    }
};

const state = {
    subject: 'mathe',
    nextTimeoutId: null,
    round: 0, // zählt jede beendete Runde
    queue: [], // offene Aufgaben beim Wörter-Üben
    total: 0, // Anzahl Wörter der laufenden Übung
    mistakes: new Map(), // falsch geschriebene Wörter der laufenden Übung
    recordBonusGiven: false, // in dieser Runde schon den Highscore-Bonus bekommen?
    freeMode: false, // Mathe ohne Timer
    race: null, // Stand im Mathe-Rennen
    points: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    currentAnswer: null,
    selectedOperations: [],
    grade: 5,
    highScore: 0,
    is60Mode: false,
    timeLeft: 0,
    timerId: null
};

let extras = null; // wird am Ende erstellt (extras.js)

const elements = {
    operationToggles: document.querySelectorAll('#mathSettings .op-toggle input'),
    pageTitle: document.getElementById('pageTitle'),
    pageSubtitle: document.getElementById('pageSubtitle'),
    subjectChooser: document.getElementById('subjectChooser'),
    subjectButtons: document.querySelectorAll('[data-subject]'),
    settingsArea: document.getElementById('settingsArea'),
    backBtn: document.getElementById('backBtn'),
    startMsg: document.getElementById('startMsg'),
    lernliste: document.getElementById('lernliste'),
    frenchForm: document.getElementById('frenchForm'),
    speakBtn: document.getElementById('speakBtn'),
    slowBtn: document.getElementById('slowBtn'),
    timerChoice: document.getElementById('timerChoice'),
    regionSelect: document.getElementById('regionSelect'),
    geoMode: document.getElementById('geoMode'),
    practiceBox: document.getElementById('practiceBox'),
    addBtn: document.getElementById('addBtn'),
    choices: document.getElementById('choices'),
    planeChoice: document.getElementById('planeChoice'),
    planeTip: document.getElementById('planeTip'),
    nextBtn: document.getElementById('nextBtn'),
    raceSetting: document.getElementById('raceSetting'),
    raceTrack: document.getElementById('raceTrack'),
    playerCar: document.getElementById('playerCar'),
    computerCar: document.getElementById('computerCar'),
    englishForm: document.getElementById('englishForm'),
    germanForm: document.getElementById('germanForm'),
    exerciseHeading: document.getElementById('exerciseHeading'),
    wordList: document.getElementById('wordList'),
    stopBtn: document.getElementById('stopBtn'),
    listSelect: document.getElementById('listSelect'),
    newListBtn: document.getElementById('newListBtn'),
    deleteListBtn: document.getElementById('deleteListBtn'),
    progress: document.getElementById('progress'),
    progressText: document.getElementById('progressText'),
    progressBar: document.getElementById('progressBar'),
    mistakes: document.getElementById('mistakes'),
    gradeSelect: document.getElementById('gradeSelect'),
    startBtn: document.getElementById('startBtn'),
    gameArea: document.getElementById('gameArea'),
    problemText: document.getElementById('problemText'),
    answerForm: document.getElementById('answerForm'),
    answerInput: document.getElementById('answerInput'),
    feedback: document.getElementById('feedback'),
    correctCount: document.getElementById('correctCount'),
    wrongCount: document.getElementById('wrongCount'),
    streakCount: document.getElementById('streakCount'),
    highScore: document.getElementById('highScore'),
    pointsCount: document.getElementById('pointsCount'),
    timerDisplay: document.getElementById('timerDisplay')
};

const GRADE_CONFIGS = {
    5: {
        operations:['addition', 'subtraction', 'multiplication', 'division'],
        addCap: 20,
        mulCap: 12,
        divCap: 12
    }
};

// load saved highscore from localStorage
state.highScore = loadHighScore();
state.points = loadPoints();

// Unendlicher Highscore: nur in Browsern, in denen er aktiviert wurde.
// Aktivieren: Seite einmal mit ?unendlich=1 öffnen, deaktivieren mit ?unendlich=0
let infiniteHighScore = false;
try {
    const param = new URLSearchParams(window.location.search).get('unendlich');
    if (param === '1') localStorage.setItem('mathe_infinite', sign('1'));
    if (param === '0') localStorage.removeItem('mathe_infinite');
    infiniteHighScore = unsign(localStorage.getItem('mathe_infinite')) === '1';
} catch (e) {
    // ignore storage errors
}

const OPERATIONS = {
    addition: { symbol: '+', name: 'Addition' },
    subtraction: { symbol: '-', name: 'Subtraction' },
    multiplication: { symbol: '×', name: 'Multiplication' },
    division: { symbol: '÷', name: 'Division' }
};

// --- Stufen: jede Rechenart wird einzeln schwerer, wenn man auf "Zu leicht" drückt ---
// Pro Stufe [kleinste Zahl, größte Zahl]
const LEVEL_RANGES = {
    addition: [[1, 20], [10, 99], [100, 999], [1000, 9999], [10000, 99999]],
    subtraction: [[100, 999], [1000, 9999], [10000, 99999], [100000, 999999], [1000000, 9999999]],
    multiplication: [[2, 12], [6, 20], [11, 30], [15, 60], [25, 99]],
    division: [[2, 20], [6, 25], [11, 40], [15, 60], [25, 99]]
};
const LEVELS_KEY = 'mathe_stufen';

// z. B. { addition: 2 } – ohne Eintrag gilt Stufe 1
let levels = {};
try {
    levels = JSON.parse(localStorage.getItem(LEVELS_KEY)) || {};
} catch (e) {}

// key ist eine Rechenart oder "computer" (der Gegner im Rennen, startet auf Stufe 2)
function maxLevel(key) {
    return key === 'computer' ? RACE_LEVELS.length : LEVEL_RANGES[key].length;
}

function getLevel(key) {
    const level = Math.floor(levels[key]) || (key === 'computer' ? 2 : 1);
    return Math.min(Math.max(level, 1), maxLevel(key));
}

// Stufe und die Knöpfe an eine Zeile anhängen
function addLevelControls(row, key, name, describe = level => `Stufe ${level}`) {
    const text = document.createElement('span');
    text.className = 'op-level';
    const easier = document.createElement('button');
    easier.type = 'button';
    easier.textContent = '⬇';
    easier.title = 'Easier again';
    easier.setAttribute('aria-label', `Make ${name} easier`);
    const harder = document.createElement('button');
    harder.type = 'button';
    harder.textContent = 'Too easy 💪';
    harder.title = 'Make harder';
    harder.setAttribute('aria-label', `${name} was too easy`);

    const show = () => {
        const level = getLevel(key);
        text.textContent = describe(level);
        easier.disabled = level === 1;
        harder.disabled = level === maxLevel(key);
    };
    const change = step => {
        levels[key] = getLevel(key) + step;
        try { localStorage.setItem(LEVELS_KEY, JSON.stringify(levels)); } catch (e) {}
        show();
    };
    easier.addEventListener('click', () => change(-1));
    harder.addEventListener('click', () => change(1));

    row.append(text, easier, harder);
    show();
}

// neben jede Rechenart und neben den Computer die Knöpfe setzen
function setupLevelButtons() {
    elements.operationToggles.forEach(input => {
        const label = input.parentElement;
        const row = document.createElement('div');
        row.className = 'op-row';
        label.before(row);
        row.append(label);
        addLevelControls(row, input.value, OPERATIONS[input.value].name);
    });
    addLevelControls(elements.raceSetting, 'computer', 'Computer',
        level => `Stufe ${level} (+${RACE_LEVELS[level - 1].bonus} Bonus)`);
}

function applyGradeSettings() {
    const grade = parseInt(elements.gradeSelect.value, 10) || 5;
    state.grade = grade;
    const cfg = GRADE_CONFIGS[grade] || GRADE_CONFIGS[5];

    Array.from(elements.operationToggles).forEach(input => {
        const allowed = cfg.operations.includes(input.value);
        if (!allowed) input.checked = false;
        input.disabled = !allowed;
        const span = input.parentElement.querySelector('span');
        if (span) span.style.opacity = allowed ? '1' : '0.5';
    });
}

function getSelectedOperations() {
    const gradeConfig = GRADE_CONFIGS[state.grade] || GRADE_CONFIGS[5];
    const allowedOps = new Set(gradeConfig.operations || []);

    return Array.from(elements.operationToggles)
        .filter(input => input.checked && allowedOps.has(input.value))
        .map(input => input.value);
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fächer mit eigenen Lernlisten
// Flugzeuge und Fluglinien funktionieren fast gleich: ein Foto, eine Antwort
function isAircraft() {
    return ['flugzeuge', 'fluglinien'].includes(state.subject);
}

function hasLists() {
    return ['franzoesisch', 'englisch', 'deutsch'].includes(state.subject);
}

// --- Lernlisten: eigene Wörter, mehrere Listen pro Sprache ---
function listsKey() {
    return 'mathe_lernlisten_' + state.subject;
}

// { active: Nummer der gewählten Liste, lists: [{ name, words }] }
function loadLists() {
    try {
        const saved = JSON.parse(localStorage.getItem(listsKey()));
        if (saved && Array.isArray(saved.lists) && saved.lists[saved.active]) return saved;
    } catch (e) {}
    // Wörter aus der früheren einzelnen Lernliste werden zu "Lektion 1"
    let words = [];
    try {
        const old = JSON.parse(localStorage.getItem('mathe_lernliste_' + state.subject));
        if (Array.isArray(old)) words = old;
    } catch (e) {}
    return { active: 0, lists: [{ name: 'Lektion 1', words }] };
}

function saveLists(data) {
    try {
        localStorage.setItem(listsKey(), JSON.stringify(data));
    } catch (e) {
        elements.startMsg.textContent = 'The study list could not be saved.';
    }
}

function loadWords() {
    const data = loadLists();
    return data.lists[data.active].words;
}

function saveWords(words) {
    const data = loadLists();
    data.lists[data.active].words = words;
    saveLists(data);
}

// Nach einem Wechsel oder einer Änderung: laufende Übung beenden und neu anzeigen
function showLists(data) {
    saveLists(data);
    closeRound();
    elements.gameArea.style.display = 'none';
    elements.startMsg.textContent = '';
    renderWords();
}

elements.listSelect.addEventListener('change', () => {
    const data = loadLists();
    data.active = Number(elements.listSelect.value);
    showLists(data);
});

elements.newListBtn.addEventListener('click', () => {
    const data = loadLists();
    const name = (prompt('Name of the new list:', 'Lektion ' + (data.lists.length + 1)) || '').trim();
    if (!name) return;
    data.lists.push({ name, words: [] });
    data.active = data.lists.length - 1;
    showLists(data);
});

elements.deleteListBtn.addEventListener('click', () => {
    const data = loadLists();
    const list = data.lists[data.active];
    if (!confirm(`Really delete the list "${list.name}" with ${list.words.length} words?`)) return;
    data.lists.splice(data.active, 1);
    if (data.lists.length === 0) data.lists.push({ name: 'Lektion 1', words: [] });
    data.active = 0;
    showLists(data);
});

function wordText(word) {
    if (state.subject === 'franzoesisch') return `${word.de} – ${word.fr}`;
    if (state.subject === 'englisch') return `${word.de} – ${word.en}`;
    return germanWord(word);
}

// Früher gespeicherte Nomen und Verben zählen als normales Wort
function germanWord(word) {
    return word.word || word.noun || word.verb;
}

function renderWords() {
    const data = loadLists();
    elements.listSelect.textContent = '';
    data.lists.forEach((list, index) => {
        const option = new Option(`${list.name} (${list.words.length})`, index);
        option.selected = index === data.active;
        elements.listSelect.add(option);
    });
    const words = loadWords();
    elements.wordList.textContent = '';
    words.forEach((word, index) => {
        const item = document.createElement('li');
        const text = document.createElement('span');
        text.textContent = wordText(word);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '✕';
        remove.title = 'Delete word';
        remove.addEventListener('click', () => {
            words.splice(index, 1);
            saveWords(words);
            closeRound();
            renderWords();
        });
        item.append(text, remove);
        elements.wordList.appendChild(item);
    });
    if (words.length === 0) {
        const item = document.createElement('li');
        item.textContent = 'No words yet. Enter your first word above.';
        elements.wordList.appendChild(item);
    }
}

// Formular auswerten: toWord macht aus den Eingaben ein Wort (oder null, wenn etwas fehlt)
function handleWordForm(form, toWord) {
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const values = {};
        new FormData(form).forEach((value, name) => { values[name] = value.trim().replace(/\s+/g, ' '); });
        const word = toWord(values);
        const button = form.querySelector('button');
        if (!word || button.disabled) return;
        // jedes Wort darf es pro Fach nur einmal geben, auch über mehrere Listen
        const keyOf = entry => window.wordCheck.key(state.subject, targetWord(entry));
        const key = keyOf(word);
        const twin = key && loadLists().lists.find(list => list.words.some(entry => keyOf(entry) === key));
        if (twin) {
            elements.startMsg.textContent = `You already have this word in the list "${twin.name}".`;
            return;
        }
        // das Wörterbuch braucht einen Moment; wechselt man inzwischen Fach oder Liste, wird nichts gespeichert
        const place = () => listsKey() + ':' + loadLists().active;
        const before = place();
        elements.startMsg.textContent = 'Checking the word …';
        button.disabled = true;
        const status = await window.wordCheck.check(state.subject, targetWord(word));
        button.disabled = false;
        if (place() !== before) return;
        // ohne Internet darf man das Wort speichern, es zählt aber erst, wenn es geprüft ist
        if (status === 'short' || status === 'fake') {
            elements.startMsg.textContent = window.wordCheck.messages[status];
            return;
        }
        elements.startMsg.textContent = '';
        saveWords([...loadWords(), word]);
        closeRound();
        renderWords();
        form.reset();
        form.elements[0].focus();
    });
}

handleWordForm(elements.frenchForm, ({ de, fr }) => (de && fr ? { de, fr } : null));
handleWordForm(elements.englishForm, ({ de, en }) => (de && en ? { de, en } : null));
handleWordForm(elements.germanForm,({ word }) => (word ? { word } : null));

// --- Gegen Schummeln: nur echte Wörter zählen (wordcheck.js), jedes einmal am Tag ---
const COUNTED_KEY = 'mathe_woerter_heute';

// Wörter, die heute in diesem Profil schon gezählt haben
function countedToday() {
    try {
        const saved = JSON.parse(unsign(localStorage.getItem(COUNTED_KEY)));
        if (saved && saved.day === today()) return saved.words;
    } catch (e) {}
    return [];
}

// Zählt eine richtige Antwort aus der Lernliste? '' = ja (und merken), sonst der Grund
function whyNoPoint(answer) {
    const status = window.wordCheck.status(state.subject, answer);
    if (status !== 'ok') return window.wordCheck.messages[status] + ' It does not count.';
    const key = state.subject + ':' + window.wordCheck.key(state.subject, answer);
    const words = countedToday();
    if (words.includes(key)) return 'This word has already counted today.';
    try { localStorage.setItem(COUNTED_KEY, sign(JSON.stringify({ day: today(), words: [...words, key] }))); } catch (e) {}
    return '';
}

// Das Wort, das vorgelesen wird und geschrieben werden muss
function targetWord(word) {
    if (state.subject === 'franzoesisch') return word.fr;
    if (state.subject === 'englisch') return word.en;
    return germanWord(word);
}

// Eine Diktat-Aufgabe: vorgelesen wird immer Deutsch, geschrieben die Sprache des Fachs
function buildTask(word) {
    return {
        say: state.subject === 'deutsch' ? germanWord(word) : word.de,
        answer: targetWord(word)
    };
}

function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        const j = getRandomInt(0, i);
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}

// Leerzeichen sind egal. Groß-/Kleinschreibung zählt nur bei Deutsch,
// bei Französisch sind auch die Akzente egal.
function normalizeAnswer(text) {
    let t = text.trim().replace(/[’´`]/g, "'").replace(/\s+/g, ' ').replace(/[.!]$/, '').normalize('NFC');
    if (state.subject !== 'deutsch') t = t.toLowerCase();
    if (state.subject === 'geografie') {
        // Ländernamen: Umlaute dürfen auch als ae/oe/ue geschrieben werden, Bindestriche sind egal
        t = t.replace(/ß/g, 'ss').replace(/\b(saint|sankt)\b/g, 'st').replace(/&/g, 'und')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
            .replace(/[^a-z]/g, '');
    }
    // Flugzeuge: Bindestriche und Leerzeichen sind egal ("F16" = "F-16")
    if (isAircraft()) t = t.replace(/[^a-z0-9]/g, '');
    if (state.subject === 'franzoesisch') {
        t = t.replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return t;
}

// Anzahl Tippfehler zwischen zwei Wörtern: Buchstabe falsch, fehlt, zu viel oder zwei vertauscht
function typoCount(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
    }
    return d[a.length][b.length];
}

// Geografie und Flugzeuge: kleine Tippfehler zählen – aber nur, wenn die Eingabe zu keiner anderen Lösung genauso gut passt
function isCloseAnswer(input, accepted) {
    const typed = normalizeAnswer(input);
    const right = accepted.map(normalizeAnswer);
    // erlaubte Fehler je nach Länge des Namens: kurz 0, mittel 1, lang 2 (bei Flugzeugen mehr)
    const errors = Math.min(...right.map(name => {
        // Zahlen müssen stimmen: F-14 ist kein Tippfehler von F-16
        if (typed.replace(/\D/g, '') !== name.replace(/\D/g, '')) return Infinity;
        const count = typoCount(typed, name);
        const allowed = isAircraft()
            ? (name.length < 4 ? 0 : name.length < 6 ? 1 : name.length < 8 ? 2 : 3)
            : (name.length < 4 ? 0 : name.length < 8 ? 1 : 2);
        return count <= allowed ? count : Infinity;
    }));
    if (errors === Infinity) return false;
    const everything = isAircraft()
        ? window.planes.concat(window.airlines).flatMap(plane => plane.answers)
        : state.queue[0].mode === 'capitals'
        ? Object.values(window.capitals).flat()
        : window.flagCountries.welt().flatMap(country => country.answers);
    return everything
        .map(normalizeAnswer)
        .every(other => right.includes(other) || typoCount(typed, other) > errors);
}

// --- Lautsprecher: Wörter mit der Stimme des Browsers vorlesen ---
const SPEECH_LANG = 'de-DE';
let spokenText = '';

// Die am besten klingende deutsche Stimme: "Natural" vor "Google" vor den alten Windows-Stimmen
function bestVoice(voices) {
    const rank = v => (/natural/i.test(v.name) ? 8 : 0) + (/google/i.test(v.name) ? 4 : 0) +
        (/katja/i.test(v.name) ? 2 : 0) + (v.lang.replace('_', '-') === SPEECH_LANG ? 1 : 0);
    return voices.filter(v => v.lang.toLowerCase().startsWith('de')).sort((a, b) => rank(b) - rank(a))[0];
}

// Der Browser lädt die Stimmen erst, wenn man danach fragt – also gleich beim Start
if (window.speechSynthesis) window.speechSynthesis.getVoices();

function speak(rate = 0.85) {
    if (!spokenText || !window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    const voice = bestVoice(voices);
    // lieber nichts sagen als mit der falschen Sprache vorlesen
    if (voices.length > 0 && !voice) {
        elements.speakBtn.textContent = '🔇 No voice for this language';
        return;
    }
    // nur abbrechen, wenn noch gesprochen wird – sonst wird manchmal der Wortanfang verschluckt
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = SPEECH_LANG;
    if (voice) utterance.voice = voice;
    utterance.rate = rate; // normal schon etwas langsamer
    window.speechSynthesis.speak(utterance);
}

// Knopf zeigen und das Wort gleich einmal vorlesen
function offerSpeech(text) {
    if (!window.speechSynthesis) return;
    spokenText = text;
    elements.speakBtn.textContent = '🔊 Vorlesen';
    elements.speakBtn.style.display = '';
    elements.slowBtn.style.display = '';
    speak();
}

function hideSpeaker() {
    spokenText = '';
    elements.speakBtn.style.display = 'none';
    elements.slowBtn.style.display = 'none';
}

elements.speakBtn.addEventListener('click', () => {
    speak();
    elements.answerInput.focus();
});

elements.slowBtn.addEventListener('click', () => {
    speak(0.5);
    elements.answerInput.focus();
});

// Nächste offene Aufgabe: Diktat, das Wort wird nur vorgelesen, nie gezeigt
const TASK_TEXTS = {
    franzoesisch: '👂 Write it in French!',
    englisch: '👂 Write it in English!',
    deutsch: '👂 Listen and write!'
};

// --- Geografie: Flaggen-Quiz ---
const FLAGS_PER_ROUND = 10;

function flagImage(code, className) {
    const img = document.createElement('img');
    img.className = className;
    img.alt = 'Flag';
    img.referrerPolicy = 'no-referrer';
    img.src = window.flagUrl(code);
    return img;
}

// zehn zufällige Länder aus dem gewählten Gebiet
function buildFlagTasks() {
    const mode = elements.geoMode.value;
    return shuffle(window.flagCountries[elements.regionSelect.value]())
        .slice(0, FLAGS_PER_ROUND)
        .map(({ code, answers }) => {
            if (mode === 'flags') return { mode, code, answer: answers[0], accept: answers };
            const capital = window.capitals[code];
            return { mode, code, say: answers[0], answer: capital[0], accept: capital };
        });
}

function showFlag(code) {
    const img = flagImage(code, 'flag-question');
    img.addEventListener('error', () => showFeedback('The flag could not be loaded. Do you have internet?', 'wrong'));
    elements.problemText.textContent = '';
    elements.problemText.appendChild(img);
}

// --- Flugzeug-Quiz: Foto zeigen, Antwort tippen oder anklicken ---
function planeImage(id, className, url) {
    const img = document.createElement('img');
    img.className = className;
    img.alt = 'Plane';
    img.referrerPolicy = 'no-referrer';
    img.src = url || window.findPlane(id).url;
    return img;
}

// Bild zu einer Aufgabe: Flugzeugfoto oder Flagge
function taskImage(task, className) {
    return ['planes', 'maker', 'tail'].includes(task.mode) ? planeImage(task.code, className) : flagImage(task.code, className);
}

// "alle" oder der Name einer Gruppe
function chosenPlanes() {
    return elements.planeChoice.querySelector('input:checked').value;
}

function buildPlaneTasks() {
    const group = chosenPlanes();
    return shuffle([...window.planeGroup(group)])
        .slice(0, FLAGS_PER_ROUND)
        .map(({ id, answers }) => {
            if (group !== 'duell') return { mode: 'planes', code: id, answer: answers[0], accept: answers };
            const maker = answers[0].split(' ')[0]; // "Airbus" oder "Boeing"
            return { mode: 'maker', code: id, say: answers[0], answer: maker, accept: [maker] };
        });
}

function buildAirlineTasks() {
    return shuffle([...window.airlines])
        .slice(0, FLAGS_PER_ROUND)
        .map(({ id, answers }) => ({ mode: 'tail', code: id, answer: answers[0], accept: answers }));
}

// erklären, woran man das Flugzeug erkennt
function showPlaneTip(task) {
    const nose = task.answer === 'Airbus' ? 'rounder' : 'more pointed';
    const maker = task.mode === 'maker' ? `That is ${task.answer === 'Airbus' ? 'an' : 'a'} ${task.say}. On a ${task.answer} the nose is ${nose}. ` : '';
    const meaning = window.airlineMeanings[task.code]; // gibt es nur bei Fluglinien
    elements.planeTip.textContent = `💡 ${maker}How to recognise it: ${window.planeTips[task.code]}` +
        (meaning ? `
${meaning}` : '');
    elements.planeTip.style.display = '';
}

// nach der Antwort in Geografie und bei Flugzeugen: nicht von selbst weiter, sondern auf "Weiter" warten
function showAfterAnswer(task) {
    clearTimeout(state.nextTimeoutId);
    if (isAircraft()) showPlaneTip(task);
    showAddButton(task);
    elements.nextBtn.style.display = '';
    elements.nextBtn.focus();
}

function hideAfterAnswer() {
    addTask = null;
    elements.planeTip.style.display = 'none';
    elements.addBtn.style.display = 'none';
    elements.nextBtn.style.display = 'none';
}

elements.nextBtn.addEventListener('click', () => generateProblem());
// eine gedrückt gehaltene Enter-Taste soll nicht durch alle Flugzeuge springen
elements.nextBtn.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
});

// Jedes Flugzeug hat mehrere Fotos: jedes Mal kommt das nächste, auch nach dem Neuladen
function nextPhoto(plane) {
    let shown = {};
    try { shown = JSON.parse(localStorage.getItem('mathe_fotos')) || {}; } catch (e) {}
    const index = Number.isInteger(shown[plane.id])
        ? (shown[plane.id] + 1) % plane.photos.length
        : getRandomInt(0, plane.photos.length - 1);
    shown[plane.id] = index;
    try { localStorage.setItem('mathe_fotos', JSON.stringify(shown)); } catch (e) {}
    return plane.photos[index];
}

function showPlane(task) {
    const photo = nextPhoto(window.findPlane(task.code));
    const img = planeImage(task.code, 'plane-question', photo.url);
    img.addEventListener('error', () => showFeedback('The photo could not be loaded. Do you have internet?', 'wrong'));
    const credit = document.createElement('div');
    credit.className = 'photo-credit';
    credit.textContent = `Photo: ${photo.credit}, Wikimedia Commons`;
    elements.problemText.textContent = '';
    elements.problemText.append(img, credit);
    elements.answerInput.placeholder = { maker: 'Airbus or Boeing?', tail: 'Name of the airline' }[task.mode] || 'Name of the plane';
    showChoices(task);
}

// Namen für die Knöpfe: die richtige Antwort und drei andere, oder nur die zwei Hersteller
function choiceNames(task) {
    if (task.mode === 'maker') return ['Airbus', 'Boeing'];
    // falsche Antworten aus derselben Gruppe (beim Fehler-Üben kann das Flugzeug aus einer anderen sein)
    const group = window.planeGroup(chosenPlanes());
    const pool = group.some(plane => plane.id === task.code) ? group : window.planes;
    const others = shuffle(pool.filter(plane => plane.id !== task.code)).slice(0, 3);
    return shuffle([task.answer, ...others.map(plane => plane.answers[0])]);
}

function showChoices(task) {
    elements.choices.textContent = '';
    // beim Leitwerk muss man die Antwort selbst schreiben
    if (task.mode === 'tail') {
        elements.choices.style.display = 'none';
        return;
    }
    choiceNames(task).forEach(name => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.addEventListener('click', () => {
            if (state.currentAnswer === null) return;
            elements.answerInput.value = name;
            elements.answerForm.requestSubmit();
        });
        elements.choices.appendChild(button);
    });
    elements.choices.style.display = '';
}

// nach der Antwort: richtige grün, falsch gewählte rot, nichts mehr anklickbar
function markChoices(answer, input) {
    elements.choices.querySelectorAll('button').forEach(button => {
        button.disabled = true;
        if (button.textContent === answer) button.classList.add('right');
        else if (button.textContent === input) button.classList.add('wrong');
    });
}

function showProgress() {
    const done = state.total - state.queue.length;
    elements.progress.style.display = '';
    elements.progressText.textContent = state.queue.length
        ? `${{ geografie: 'Flag', flugzeuge: 'Plane', fluglinien: 'Airline' }[state.subject] || 'Word'} ${done + 1} of ${state.total}`
        : `${done} of ${state.total} done`;
    elements.progressBar.style.width = (100 * done / state.total) + '%';
}

function showMistakes() {
    if (state.mistakes.size === 0) return;
    elements.mistakes.textContent = '';
    const title = document.createElement('strong');
    title.textContent = '📋 Practice these words again:';
    const list = document.createElement('ul');
    state.mistakes.forEach(({ say, answer, code, mode }) => {
        const item = document.createElement('li');
        item.textContent = !say || say === answer ? answer : `${say} – ${answer}`;
        if (code) item.prepend(taskImage({ mode, code }, 'flag-small'), ' ');
        list.appendChild(item);
    });
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn-primary';
    retry.textContent = '🔁 Practice mistakes';
    // eine neue Runde nur mit den Wörtern, die gerade falsch waren
    const tasks = Array.from(state.mistakes.values());
    retry.addEventListener('click', () => startPractice(tasks));
    elements.mistakes.append(title, list, retry);
    elements.mistakes.style.display = '';
}

function generateWordProblem() {
    const task = state.queue[0];
    if (!task) {
        finishPractice();
        return;
    }
    showProgress();
    hideAfterAnswer();
    elements.answerInput.value = '';
    elements.feedback.textContent = '';
    if (state.subject === 'geografie') {
        showFlag(task.code);
        // in der Übungsliste können Flaggen und Hauptstädte gemischt sein
        elements.answerInput.placeholder = task.mode === 'capitals' ? 'Name of the capital' : 'Name of the country';
        if (task.mode === 'capitals') {
            const question = document.createElement('div');
            question.className = 'capital-question';
            question.textContent = `Capital of ${task.say}?`;
            elements.problemText.appendChild(question);
        }
        state.currentAnswer = task.accept;
    } else if (isAircraft()) {
        showPlane(task);
        state.currentAnswer = task.accept;
    } else {
        elements.problemText.textContent = TASK_TEXTS[state.subject];
        offerSpeech(task.say);
        state.currentAnswer = [task.answer];
    }
    elements.answerInput.focus();
}

// So oft darf man nach dem Antworten noch drücken (aus Versehen), beim 5. Mal gibt es die Sperre
const SPAM_LIMIT = 5;

// neue Aufgabe oder Rundenende: wieder von vorn zählen
function resetSpamCount() {
    state.answered = false;
    state.extraPresses = 0;
}

function generateProblem() {
    resetSpamCount();
    if (state.subject !== 'mathe') {
        generateWordProblem();
        return;
    }

    const ops = getSelectedOperations();
    if (ops.length === 0) {
        showFeedback('Choose at least one type of calculation.', 'wrong');
        return;
    }

    state.selectedOperations = ops;

    const opKey = ops[getRandomInt(0, ops.length - 1)];
    const level = getLevel(opKey);
    const [min, max] = LEVEL_RANGES[opKey][level - 1];
    let a, b, answer, symbol;

    switch (opKey) {
        case 'addition': {
            a = getRandomInt(min, max);
            b = getRandomInt(min, max);
            answer = a + b;
            symbol = '+';
            break;
        }
        case 'subtraction': {
            a = getRandomInt(min, max);
            b = getRandomInt(min, a);
            answer = a - b;
            symbol = '-';
            break;
        }
        case 'multiplication': {
            a = getRandomInt(min, max);
            b = getRandomInt(min, max);
            answer = a * b;
            symbol = '×';
            break;
        }
        case 'division': {
            b = getRandomInt(min, max);
            answer = getRandomInt(min, max);
            a = b * answer;
            symbol = '÷';
            break;
        }
    }

    state.currentAnswer = answer;
    elements.problemText.textContent = `${a} ${symbol} ${b} = ?`;
    elements.answerInput.value = '';
    elements.answerInput.focus();
    elements.feedback.textContent = '';
}

function showFeedback(message, type) {
    elements.feedback.textContent = message;
    elements.feedback.className = `feedback ${type}`;
}

function updateScoreboard() {
    elements.correctCount.textContent = state.correct;
    elements.wrongCount.textContent = state.wrong;
    elements.streakCount.textContent = state.streak;
    elements.highScore.textContent = expectedHighScoreText();
    if (elements.pointsCount) elements.pointsCount.textContent = state.points;
    if (extras) extras.render();
}

function expectedHighScoreText() {
    if (hacked) return '💀';
    return infiniteHighScore ? '∞' : String(state.highScore || 0);
}

// Manipulationen im laufenden Betrieb erkennen (Local Storage oder Anzeige geändert)
function detectTampering() {
    if (hacked) return;
    let bad = false;
    try {
        const raw = localStorage.getItem(hsKey(state.subject));
        if (raw !== null) {
            const v = unsign(raw);
            if (v === null || parseInt(v, 10) !== state.highScore) bad = true;
        } else if (state.highScore > 0) {
            bad = true;
        }
    } catch (e) {}
    if (elements.highScore && elements.highScore.textContent !== expectedHighScoreText()) bad = true;
    if (bad) {
        hacked = true;
        state.highScore = 0;
        try { localStorage.removeItem(hsKey(state.subject)); } catch (e) {}
        updateScoreboard();
        triggerBan();
    }
}
setInterval(() => { detectTampering(); enforceBan(); }, 500);
enforceBan();

function checkAnswer(event) {
    event.preventDefault();

    if (state.currentAnswer === null) {
        // schon beantwortet: wer trotzdem immer weiter drückt, wird gesperrt
        if (state.answered && ++state.extraPresses >= SPAM_LIMIT) {
            closeRound();
            triggerBan();
        }
        return;
    }

    const isMath = state.subject === 'mathe';
    const input = elements.answerInput.value.trim();
    if (isMath ? Number.isNaN(parseInt(input, 10)) : input === '') {
        showFeedback(isMath ? 'Enter a number.' : 'Enter an answer.', 'wrong');
        return;
    }

    const isExact = isMath
        ? parseInt(input, 10) === state.currentAnswer
        : state.currentAnswer.some(a => normalizeAnswer(a) === normalizeAnswer(input));
    const hasTypo = !isExact && (state.subject === 'geografie' || isAircraft()) && isCloseAnswer(input, state.currentAnswer);

    const quizTask = hasPracticeList() ? state.queue[0] : null;
    if (isAircraft()) markChoices(quizTask.answer, input);

    if (isExact || hasTypo) {
        // richtige Schreibweise zeigen (z. B. wenn ein Akzent gefehlt hat)
        let spelling = ['franzoesisch', 'geografie', 'flugzeuge', 'fluglinien'].includes(state.subject) ? ` (${state.currentAnswer[0]})` : '';
        if (hasTypo) spelling = ` This is how you spell it: ${state.currentAnswer[0]}`;
        // Aufgabe sofort sperren, damit Enter mehrfach nicht mehrfach zählt
        state.currentAnswer = null;
        state.answered = true;
        const task = isMath ? null : state.queue.shift();
        const noPoint = hasLists() ? whyNoPoint(task.answer) : '';
        if (noPoint) {
            // geübt ist geübt, aber ohne Richtig, Highscore und Punkte
            showProgress();
            showFeedback(`Correct! ${noPoint}${spelling}`, 'correct');
            state.nextTimeoutId = setTimeout(generateProblem, 2500);
            return;
        }
        state.correct++;
        state.streak++;
        let recordBroken = false;
        // update highscore if needed
        // ohne Timer zählt kein Highscore, sonst wäre er zu leicht
        if (!state.freeMode && state.correct > (state.highScore || 0)) {
            const record = loadRecord();
            state.highScore = state.correct;
            saveHighScore(state.highScore);
            saveRecord(Math.max(record, state.correct));
            // jede weitere richtige Antwort derselben Runde ist kein neuer Bonus
            if (state.correct > record && !state.recordBonusGiven && !hacked) {
                state.recordBonusGiven = true;
                state.points += RECORD_BONUS;
                savePoints(state.points);
                recordBroken = true;
            }
        }
        const point = extras.correctAnswer(state.subject) ? ' +1 point ⭐' : '';
        if (!isMath) showProgress();
        showFeedback((recordBroken ? `New high score! +${RECORD_BONUS} points 🏆` : 'Correct! Well done. 🎉') + point + spelling, 'correct');
        // nach einem Tippfehler etwas länger warten, damit man die Schreibweise lesen kann
        if (state.race) {
            state.race.player++;
            showRace();
            if (state.race.player >= RACE_STEPS) finishRace(true);
            else state.nextTimeoutId = setTimeout(generateProblem, 500);
        } else {
            state.nextTimeoutId = setTimeout(generateProblem, hasTypo ? 2500 : 1200);
        }
    } else {
        state.wrong++;
        state.streak = 0;
        extras.wrongAnswer(state.subject);
        if (isMath) {
            showFeedback('Wrong.', 'wrong');
            // keep the current problem active so a later correct retry is still accepted
            elements.answerInput.value = '';
            elements.answerInput.focus();
        } else {
            // bei Wörtern die Lösung zeigen und zur nächsten Aufgabe gehen
            showFeedback(`Wrong. The correct answer is: ${state.currentAnswer[0]}`, 'wrong');
            state.mistakes.set(state.queue[0].code || state.queue[0].answer, state.queue[0]);
            state.currentAnswer = null;
            state.answered = true;
            state.queue.push(state.queue.shift());
            state.nextTimeoutId = setTimeout(generateProblem, 2500);
        }
    }

    if (quizTask) showAfterAnswer(quizTask);
    updateScoreboard();
}

elements.startBtn.addEventListener('click', () => {
    if (state.subject === 'mathe' && getSelectedOperations().length === 0) {
        elements.startMsg.textContent = 'Choose at least one type of calculation.';
        return;
    }
    elements.startMsg.textContent = '';
    if (state.subject !== 'mathe') startPractice();
    else if (timerMode() === 'frei') startFreeMode();
    else if (timerMode() === 'rennen') startRace();
    else start60Mode();
});

// --- Mathe-Rennen gegen den Computer ---
const RACE_STEPS = 10; // so viele richtige Antworten bis ins Ziel
// seconds: so lange braucht der Computer für ein Feld; bonus: Punkte für einen Sieg
const RACE_LEVELS = [
    { seconds: 10, bonus: 3 },
    { seconds: 7, bonus: 5 },
    { seconds: 4.5, bonus: 10 },
    { seconds: 3, bonus: 20 },
    { seconds: 2, bonus: 30 }
];

function showRace() {
    const position = steps => `calc(${Math.min(steps / RACE_STEPS, 1)} * (100% - 44px))`;
    elements.playerCar.style.left = position(state.race.player);
    elements.computerCar.style.left = position(state.race.computer);
}

function startRace() {
    closeRound();
    resetSessionScores();
    state.freeMode = true; // im Rennen zählt kein Highscore
    state.race = { player: 0, computer: 0, level: RACE_LEVELS[getLevel('computer') - 1] };
    elements.raceTrack.style.display = '';
    showRace();
    elements.stopBtn.style.display = '';
    elements.gameArea.style.display = 'block';
    applyGradeSettings();
    generateProblem();
    let last = Date.now();
    state.timerId = setInterval(() => {
        const now = Date.now();
        state.race.computer += (now - last) / 1000 / state.race.level.seconds;
        last = now;
        showRace();
        if (state.race.computer >= RACE_STEPS) finishRace(false);
    }, 100);
}

function finishRace(won) {
    const { player, computer, level } = state.race;
    closeRound();
    // die Strecke mit dem Endstand stehen lassen
    state.race = { player, computer, level };
    elements.raceTrack.style.display = '';
    showRace();
    state.race = null;
    elements.problemText.textContent = won ? '🏆 You won!' : '🤖 The computer was faster';
    elements.answerInput.value = '';
    elements.answerInput.disabled = true;
    if (won && !hacked) {
        state.points += level.bonus;
        savePoints(state.points);
        extras.celebrate();
        showFeedback(`You reached the finish first! +${level.bonus} bonus points ⭐`, 'correct');
    } else {
        showFeedback(`You made it ${Math.floor(player)} of ${RACE_STEPS}. Try again!`, 'wrong');
    }
    updateScoreboard();
}

// "timer", "frei" oder "rennen"
function timerMode() {
    return elements.timerChoice.querySelector('input:checked').value;
}

elements.timerChoice.addEventListener('change', () => {
    closeRound();
    elements.gameArea.style.display = 'none';
    elements.raceSetting.style.display = timerMode() === 'rennen' ? '' : 'none';
});

// Mathe üben ohne Zeitdruck, bis man auf "Üben beenden" drückt
function startFreeMode() {
    closeRound();
    resetSessionScores();
    state.freeMode = true;
    elements.stopBtn.style.display = '';
    elements.gameArea.style.display = 'block';
    applyGradeSettings();
    generateProblem();
}

// --- Übungsliste (Geografie, Flugzeuge und Fluglinien): man fügt selbst hinzu, was man üben will ---
function hasPracticeList() {
    return state.subject === 'geografie' || isAircraft();
}

// je Fach eine eigene Liste; durch "mathe_" gehört sie zum aktiven Profil
function practiceKey() {
    return 'mathe_uebungsliste_' + state.subject;
}

function loadPracticeList() {
    try {
        const saved = JSON.parse(localStorage.getItem(practiceKey()));
        if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return [];
}

function savePracticeList(list) {
    try { localStorage.setItem(practiceKey(), JSON.stringify(list)); } catch (e) {}
}

const sameTask = (a, b) => a.mode === b.mode && a.code === b.code;
let addTask = null; // die gerade beantwortete Aufgabe

function showAddButton(task) {
    addTask = task;
    const added = loadPracticeList().some(entry => sameTask(entry, task));
    elements.addBtn.textContent = added ? '✓ In the practice list' : '➕ Add to practice list';
    elements.addBtn.disabled = added;
    elements.addBtn.style.display = '';
}

elements.addBtn.addEventListener('click', () => {
    if (!addTask) return;
    savePracticeList([...loadPracticeList().filter(entry => !sameTask(entry, addTask)), addTask]);
    showAddButton(addTask);
    elements.nextBtn.focus();
});

// wird während einer Übung versteckt, damit die Liste nichts verrät
function renderPracticeList() {
    const box = elements.practiceBox;
    box.style.display = hasPracticeList() ? '' : 'none';
    box.textContent = '';
    if (!hasPracticeList()) return;
    const tasks = loadPracticeList();
    const title = document.createElement('summary');
    title.textContent = `📌 My practice list (${tasks.length})`;
    box.appendChild(title);
    if (tasks.length === 0) {
        const hint = document.createElement('p');
        hint.className = 'backup-text';
        hint.textContent = 'Still empty. After an answer, click “Add to practice list”.';
        box.appendChild(hint);
        return;
    }
    const list = document.createElement('ul');
    list.className = 'word-list';
    tasks.forEach(task => {
        const item = document.createElement('li');
        const text = document.createElement('span');
        text.textContent = !task.say || task.say === task.answer ? task.answer : `${task.say} – ${task.answer}`;
        text.prepend(taskImage(task, 'flag-small'), ' ');
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '✕';
        remove.title = 'Remove from the list';
        remove.addEventListener('click', () => {
            savePracticeList(loadPracticeList().filter(entry => !sameTask(entry, task)));
            renderPracticeList();
        });
        item.append(text, remove);
        list.appendChild(item);
    });
    const practise = document.createElement('button');
    practise.type = 'button';
    practise.className = 'btn-primary';
    practise.textContent = 'Practice the list';
    practise.addEventListener('click', () => startPractice(loadPracticeList()));
    box.append(list, practise);
}

elements.geoMode.addEventListener('change', () => {
    closeRound();
    elements.gameArea.style.display = 'none';
    elements.answerInput.placeholder = elements.geoMode.value === 'capitals' ? 'Name of the capital' : 'Name of the country';
});

elements.planeChoice.addEventListener('change', () => {
    closeRound();
    elements.gameArea.style.display = 'none';
});

// Wörter üben: ohne Timer, bis jede Aufgabe einmal richtig war
async function startPractice(words = state.subject === 'geografie' ? buildFlagTasks()
    : state.subject === 'flugzeuge' ? buildPlaneTasks()
    : state.subject === 'fluglinien' ? buildAirlineTasks() : loadWords().map(buildTask)) {
    if (words.length === 0) {
        elements.startMsg.textContent = 'Enter words into your study list first.';
        return;
    }
    if (hasLists() && !window.speechSynthesis) {
        elements.startMsg.textContent = 'Your browser cannot read aloud. Try another browser.';
        return;
    }
    closeRound();
    if (hasLists()) {
        // auch alte und geladene Listen prüfen: erfundene Wörter werden nicht geübt
        const round = state.round;
        elements.gameArea.style.display = 'none';
        elements.startMsg.textContent = 'Checking the words …';
        const results = await Promise.all(words.map(task => window.wordCheck.check(state.subject, task.answer)));
        if (round !== state.round) return; // inzwischen wurde etwas anderes gestartet
        words = words.filter((_, i) => results[i] !== 'fake');
        if (words.length === 0) {
            elements.startMsg.textContent = 'There is no real word in your list.';
            return;
        }
        elements.startMsg.textContent = '';
    }
    resetSessionScores();
    state.queue = shuffle(words);
    state.total = words.length;
    state.mistakes.clear();
    // Lernliste ausblenden, damit man die Lösungen nicht sieht
    elements.lernliste.style.display = 'none';
    elements.practiceBox.style.display = 'none';
    elements.stopBtn.style.display = '';
    elements.gameArea.style.display = 'block';
    generateProblem();
}

function finishPractice() {
    closeRound();
    elements.problemText.textContent = 'Done! 🎉';
    elements.answerInput.value = '';
    elements.answerInput.disabled = true;
    showFeedback(`All done! Correct: ${state.correct}, mistakes: ${state.wrong}`, 'correct');
    showProgress();
    showMistakes();
    extras.listFinished(state.total, state.wrong);
}

elements.stopBtn.addEventListener('click', () => {
    closeRound();
    elements.gameArea.style.display = 'none';
});

// Fach wählen: passende Einstellungen, Eingabefeld und Highscore zeigen
function chooseSubject(subject) {
    closeRound();
    state.subject = subject;
    state.highScore = loadHighScore();
    resetSessionScores();

    const cfg = SUBJECTS[subject];
    const isMath = subject === 'mathe';
    elements.pageTitle.textContent = cfg.title;
    if (cfg.flag) {
        const flag = document.createElement('img');
        flag.className = 'flag';
        flag.src = cfg.flag;
        flag.alt = '';
        elements.pageTitle.prepend(flag, ' ');
    }
    elements.pageSubtitle.textContent = cfg.subtitle;
    Object.values(SUBJECTS).forEach(s => {
        document.getElementById(s.settingsId).style.display = s === cfg ? '' : 'none';
    });
    elements.answerInput.type = isMath ? 'number' : 'text';
    elements.answerInput.value = '';
    elements.problemText.classList.toggle('words', !isMath);
    elements.startMsg.textContent = '';
    elements.subjectChooser.style.display = 'none';
    elements.settingsArea.style.display = '';
    elements.gameArea.style.display = 'none';
    elements.lernliste.style.display = hasLists() ? '' : 'none';
    elements.answerInput.placeholder = subject === 'flugzeuge' ? 'Name of the plane'
        : subject === 'fluglinien' ? 'Name of the airline'
        : subject !== 'geografie' ? 'Answer'
        : elements.geoMode.value === 'capitals' ? 'Name of the capital' : 'Name of the country';
    elements.frenchForm.style.display = subject === 'franzoesisch' ? '' : 'none';
    elements.englishForm.style.display = subject === 'englisch' ? '' : 'none';
    elements.germanForm.style.display = subject === 'deutsch' ? '' : 'none';
    elements.exerciseHeading.style.display = isMath ? '' : 'none';
    if (hasLists()) renderWords();
    renderPracticeList();
}

document.addEventListener('listsChanged', () => {
    if (hasLists()) renderWords();
});

function showSubjectChooser() {
    closeRound();
    elements.pageTitle.textContent = window.appTitle;
    elements.pageSubtitle.textContent = 'What do you want to practice?';
    elements.subjectChooser.style.display = '';
    elements.settingsArea.style.display = 'none';
    elements.gameArea.style.display = 'none';
}

elements.subjectButtons.forEach(button => {
    button.addEventListener('click', () => chooseSubject(button.dataset.subject));
});
elements.backBtn.addEventListener('click', showSubjectChooser);

elements.answerForm.addEventListener('submit', checkAnswer);
// eine gedrückt gehaltene Enter-Taste zählt nur einmal
elements.answerInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
});

function resetSessionScores() {
    state.correct = 0;
    state.wrong = 0;
    state.streak = 0;
    state.recordBonusGiven = false;
    updateScoreboard();
}

function closeRound() {
    state.round++;
    if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
    }
    // keine alte Aufgabe mehr annehmen oder nachladen
    clearTimeout(state.nextTimeoutId);
    state.currentAnswer = null;
    resetSpamCount();
    state.queue = [];
    hideSpeaker();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    elements.lernliste.style.display = hasLists() ? '' : 'none';
    elements.stopBtn.style.display = 'none';
    state.is60Mode = false;
    state.freeMode = false;
    elements.progress.style.display = 'none';
    elements.choices.style.display = 'none';
    hideAfterAnswer();
    state.race = null;
    elements.raceTrack.style.display = 'none';
    elements.mistakes.style.display = 'none';
    renderPracticeList();
    state.timeLeft = 0;
    if (elements.timerDisplay) elements.timerDisplay.style.display = 'none';
    // reset highscore display style if modified
    if (elements.highScore) {
        elements.highScore.style.fontSize = '';
        elements.highScore.style.fontWeight = '';
        elements.highScore.style.color = '';
    }
    elements.answerInput.disabled = false;
}

function start60Mode() {
    // prepare
    closeRound();
    resetSessionScores();
    state.is60Mode = true;
    state.timeLeft = 60;
    elements.timerDisplay.style.display = 'block';
    elements.timerDisplay.textContent = `${state.timeLeft}s`;
    elements.gameArea.style.display = 'block';
    applyGradeSettings();
    elements.answerInput.disabled = false;
    generateProblem();
    // start countdown
    state.timerId = setInterval(() => {
        state.timeLeft -= 1;
        elements.timerDisplay.textContent = `${state.timeLeft}s`;
        if (state.timeLeft <= 0) {
            end60Mode();
        }
    }, 1000);
}

function end60Mode() {
    closeRound();
    // compare session score to highscore and update if needed
    if (state.correct > (state.highScore || 0)) {
        state.highScore = state.correct;
        saveHighScore(state.highScore);
    }
    updateScoreboard();
    // prominently show highscore
    if (elements.highScore) {
        elements.highScore.style.fontSize = '48px';
        elements.highScore.style.fontWeight = '700';
        elements.highScore.style.color = '#d9534f';
    }
    // disable answering until user starts again
    elements.answerInput.disabled = true;
    showFeedback(`Time is up! You got ${state.correct} correct. Your high score is shown.`, 'info');
}

setupLevelButtons();
// von der Seite "Flugzeuge erkennen" direkt zurück ins Quiz
if (window.planeApp && ['#flugzeuge', '#fluglinien'].includes(window.location.hash)) chooseSubject(window.location.hash.slice(1));

// initialize grade settings and lock to 5th grade only
if (elements.gradeSelect) {
    // force grade 5 and disable changing it
    elements.gradeSelect.value = '5';
    elements.gradeSelect.disabled = true;
    // hide the grade selector from the UI completely
    try {
        elements.gradeSelect.style.display = 'none';
        if (elements.gradeSelect.parentElement) elements.gradeSelect.parentElement.style.display = 'none';
    } catch (e) {
        // ignore if DOM structure differs
    }
    applyGradeSettings();
    showFeedback('Choose your exercises and start.', 'info');
}

// Geheimcode: großes R drücken, Code eingeben -> 100 Punkte
// Wie beim Reset-Code steht hier nur die Prüfsumme, nicht der Code selbst.
const POINTS_HASH = '28kphrkrv9';
document.addEventListener('keydown', e => {
    if (e.key !== 'R' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    if (hacked) return;
    const code = prompt('Enter code:');
    if (code === null) return;
    if (checksum(HS_SALT + 'punkte:' + code.trim()) === POINTS_HASH) {
        state.points += 100;
        savePoints(state.points);
        updateScoreboard();
        showFeedback('Code accepted! +100 points 🎁', 'correct');
    } else {
        showFeedback('Wrong code.', 'wrong');
    }
});

// Geheimcode: großes F drücken, Code eingeben -> 2 Flüge
const FLIGHT_CODE_HASH = '1ftf733gp1o';
document.addEventListener('keydown', e => {
    if (e.key !== 'F' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    if (hacked || document.querySelector('.flight')) return;
    const code = prompt('Enter code:');
    if (code === null) return;
    if (window.matheGames.redeemFlightCode(code)) {
        showFeedback('Code accepted! +2 flights ✈️', 'correct');
    } else {
        showFeedback('Wrong code.', 'wrong');
    }
});

// --- Spiele: jedes höchstens 3 Runden pro Tag ---
const GAME_KEYS = { flappy: 'mathe_flappy_plays', wave: 'mathe_wave_plays', dino: 'mathe_dino_plays' };
const DAILY_LIMIT = 3;
const gamePlays = {}; // Kopie im Speicher, falls localStorage nicht geht

function today(d = new Date()) {
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

// Anzahl der heute gespielten Runden. Ein manipulierter Eintrag zählt als aufgebraucht.
function playsToday(game) {
    try {
        const raw = localStorage.getItem(GAME_KEYS[game]);
        if (raw !== null) {
            const v = unsign(raw);
            if (v === null) savePlays(game, DAILY_LIMIT);
            else {
                const [day, count] = v.split(':');
                gamePlays[game] = { day, count: parseInt(count, 10) };
            }
        }
    } catch (e) {}
    const plays = gamePlays[game];
    return plays && plays.day === today() ? plays.count : 0;
}

function savePlays(game, count) {
    gamePlays[game] = { day: today(), count };
    try { localStorage.setItem(GAME_KEYS[game], sign(today() + ':' + count)); } catch (e) {}
}

// Schnittstelle für die Spiele: Punkte ausgeben, Tageslimit prüfen
window.matheGames = {
    getPoints() { return state.points; },
    getPlaysLeft(game) { return Math.max(DAILY_LIMIT - playsToday(game), 0); },
    usePlay(game) { savePlays(game, playsToday(game) + 1); },
    getSkin(type) { return extras.getSkin(type); },
    reportScore(game, score) { extras.gameScore(game, score); },
    getBest(game) { return extras.getBest(game); },
    getFlightLevel() { return extras.getFlightLevel(); },
    getFlightInfo() { return extras.getFlightInfo(); },
    useFlight() { return extras.useFlight(); },
    // Geheimcode für 2 Flüge (nur die Prüfsumme steht hier)
    redeemFlightCode(code) { return checksum(HS_SALT + 'flug:' + String(code)) === FLIGHT_CODE_HASH && extras.addFlights(2); },
    unlockFlightLevel(level) { return extras.unlockFlightLevel(level); },
    flightReward(stars) { return extras.flightReward(stars); },
    spendPoints(n) {
        // nur positive ganze Zahlen, sonst bekäme man mit spendPoints(-1000) Punkte geschenkt
        if (hacked || !Number.isInteger(n) || n <= 0 || state.points < n) return false;
        state.points -= n;
        savePoints(state.points);
        updateScoreboard();
        return true;
    }
};

extras = window.createExtras({
    sign,
    unsign,
    today,
    getPoints: () => state.points,
    isBlocked: () => hacked,
    banForName,
    spendPoints: n => window.matheGames.spendPoints(n),
    addPoints(n) {
        if (hacked) return false;
        state.points += n;
        savePoints(state.points);
        updateScoreboard();
        return true;
    }
});

updateScoreboard();
})();
