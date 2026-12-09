// Tagesziel, Tagesaufgaben, Level, Glücksrad und Statistik.
// extras.js ruft createDaily auf.
window.createDaily = function (core) {
    'use strict';

    const GOAL = 20, GOAL_POINTS = 30, MISSION_POINTS = 15;
    const KEEP_DAYS = 60;
    const WHEEL = [50, 100, 75, 50, 150, 100, 250, 75]; // mindestens 50, höchstens 250

    const LEVELS = [
        { from: 0, name: '🐣 Beginner' }, { from: 25, name: '📘 Apprentice' }, { from: 100, name: '⚡ Pro' },
        { from: 250, name: '🎓 Expert' }, { from: 500, name: '🏆 Master' }, { from: 1000, name: '🌟 Legend' }
    ];

    const MISSIONS = [
        { id: 'math', text: '10 correct in math', need: 10, have: d => d.subjects.mathe || 0 },
        { id: 'french', text: '5 correct in French', need: 5, have: d => d.subjects.franzoesisch || 0 },
        { id: 'english', text: '5 correct in English', need: 5, have: d => d.subjects.englisch || 0 },
        { id: 'german', text: '5 correct in German', need: 5, have: d => d.subjects.deutsch || 0 },
        { id: 'geo', text: '5 correct in geography', need: 5, have: d => d.subjects.geografie || 0 },
        { id: 'planes', text: '5 correct about planes', need: 5, have: d => d.subjects.flugzeuge || 0 },
        { id: 'airlines', text: '5 correct about airlines', need: 5, have: d => d.subjects.fluglinien || 0 },
        { id: 'row', text: '8 correct answers in a row', need: 8, have: d => d.bestRow }
    ];

    // jede App hat ihre eigenen Tagesaufgaben
    const appMissions = MISSIONS.filter(mission => ['planes', 'airlines'].includes(mission.id) === window.planeApp);

    const SUBJECT_NAMES = { mathe: 'Math', franzoesisch: 'French', englisch: 'English', deutsch: 'German', geografie: 'Geography', flugzeuge: 'Planes', fluglinien: 'Airlines' };

    const $ = id => document.getElementById(id);
    const data = core.data;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Die Werte von heute; an einem neuen Tag wird neu angefangen
    function todayData() {
        if (!data.daily || data.daily.day !== core.today()) {
            data.daily = { day: core.today(), correct: 0, subjects: {}, row: 0, bestRow: 0, goalPaid: false, paid: [], wheel: false };
        }
        return data.daily;
    }

    // Jeden Tag zwei Aufgaben, für alle am selben Tag dieselben
    function todaysMissions() {
        let seed = 0;
        for (const ch of core.today()) seed = (seed * 31 + ch.charCodeAt(0)) % 100003;
        const first = seed % appMissions.length;
        const second = (first + 1 + (seed >> 3) % (appMissions.length - 1)) % appMissions.length;
        return [appMissions[first], appMissions[second]];
    }

    // --- Statistik ---
    function addHistory(correct) {
        const day = core.today();
        const entry = data.history[day] || (data.history[day] = { right: 0, wrong: 0 });
        entry[correct ? 'right' : 'wrong']++;
        const days = Object.keys(data.history);
        if (days.length > KEEP_DAYS) delete data.history[days[0]];
    }

    function onAnswer(subject, correct) {
        const day = todayData();
        addHistory(correct);
        if (!correct) {
            day.row = 0;
            return;
        }
        day.correct++;
        day.subjects[subject] = (day.subjects[subject] || 0) + 1;
        day.row++;
        day.bestRow = Math.max(day.bestRow, day.row);
        if (!day.goalPaid && day.correct >= GOAL && core.addPoints(GOAL_POINTS)) {
            day.goalPaid = true;
            core.announce('🎯', 'Daily goal reached!', `+${GOAL_POINTS} points`);
        }
        todaysMissions().forEach(mission => {
            if (day.paid.includes(mission.id) || mission.have(day) < mission.need) return;
            if (!core.addPoints(MISSION_POINTS)) return;
            day.paid.push(mission.id);
            core.announce('✅', 'Task done!', `${mission.text}: +${MISSION_POINTS} points`);
        });
    }

    // --- Glücksrad ---
    let spinning = false;

    function spin() {
        const day = todayData();
        if (day.wheel || spinning || core.isBlocked()) return;
        spinning = true;
        day.wheel = true; // sofort merken, damit Neuladen keinen zweiten Dreh bringt
        core.save();
        const index = Math.floor(Math.random() * WHEEL.length);
        const slice = 360 / WHEEL.length;
        const wheel = $('wheel');
        wheel.style.transform = `rotate(${360 * 5 - (index * slice + slice / 2)}deg)`;
        $('wheelMsg').textContent = 'The wheel is spinning …';
        $('wheelBtn').disabled = true;
        setTimeout(() => {
            spinning = false;
            core.addPoints(WHEEL[index]);
            $('wheelMsg').textContent = `🎉 You won ${WHEEL[index]} points!`;
            core.finish();
        }, 3200);
    }

    // die Zahlen auf dem Rad
    WHEEL.forEach((points, i) => {
        const label = element('span', '', String(points));
        label.style.transform = `rotate(${i * 360 / WHEEL.length + 180 / WHEEL.length}deg)`;
        $('wheel').appendChild(label);
    });
    $('wheelBtn').addEventListener('click', spin);

    // --- Anzeigen ---
    function renderLevel() {
        let index = 0;
        while (index + 1 < LEVELS.length && data.total >= LEVELS[index + 1].from) index++;
        const next = LEVELS[index + 1];
        $('levelText').textContent = LEVELS[index].name +
            (next ? ` · ${next.from - data.total} more until ${next.name}` : ' · top level!');
    }

    function renderDaily() {
        const day = todayData();
        const done = Math.min(day.correct, GOAL);
        $('goalText').textContent = day.goalPaid
            ? '🎯 Daily goal reached! ✅'
            : `🎯 Daily goal: ${done} of ${GOAL} correct (+${GOAL_POINTS} points)`;
        $('goalBar').style.width = (100 * done / GOAL) + '%';
        const list = $('missionList');
        list.textContent = '';
        todaysMissions().forEach(mission => {
            const finished = day.paid.includes(mission.id);
            const progress = Math.min(mission.have(day), mission.need);
            list.appendChild(element('li', finished ? 'done' : '', finished
                ? `✅ ${mission.text}`
                : `⬜ ${mission.text} (${progress}/${mission.need}) +${MISSION_POINTS} ⭐`));
        });
        $('wheelBtn').disabled = day.wheel || spinning;
        $('wheelBtn').textContent = day.wheel ? 'Spin again tomorrow' : '🎡 Spin the wheel';
    }

    function renderStats() {
        const bars = $('statBars');
        bars.textContent = '';
        const week = [];
        for (let back = 13; back >= 0; back--) {
            const date = new Date();
            date.setDate(date.getDate() - back);
            week.push({ date, entry: data.history[core.today(date)] || { right: 0, wrong: 0 } });
        }
        const sum = list => list.reduce((total, d) => total + d.entry.right, 0);
        const recent = week.slice(7);
        const max = Math.max(1, ...recent.map(d => d.entry.right));
        recent.forEach(({ date, entry }) => {
            const column = element('div', 'stat-column');
            const bar = element('div', 'stat-bar');
            bar.style.height = (80 * entry.right / max) + 'px';
            column.title = `${entry.right} correct, ${entry.wrong} wrong`;
            column.append(element('span', '', String(entry.right)), bar,
                element('small', '', date.toLocaleDateString('de-DE', { weekday: 'short' })));
            bars.appendChild(column);
        });
        const wrong = recent.reduce((total, d) => total + d.entry.wrong, 0);
        const right = sum(recent);
        const quote = right + wrong ? Math.round(100 * right / (right + wrong)) : 0;
        $('statText').textContent = `Last 7 days: ${right} correct, ${wrong} wrong (${quote}% correct). ` +
            `The 7 days before: ${sum(week.slice(0, 7))} correct.`;
        const totals = $('statSubjects');
        totals.textContent = '';
        Object.entries(SUBJECT_NAMES).filter(([id]) => window.inThisApp(id)).forEach(([id, name]) => {
            totals.appendChild(element('li', '', `${name}: ${data.subjects[id] || 0} correct`));
        });
    }

    return {
        onAnswer,
        render() {
            renderLevel();
            renderDaily();
            renderStats();
        }
    };
};
