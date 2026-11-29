// Leise Hintergrundmusik, die der Browser selbst spielt. Standardmäßig aus. Weitere Lieder gibt es im Shop.
(function () {
    const KEY = 'mathe_music';
    const button = document.getElementById('musicBtn');
    if (!button) return;

    // Tonhöhen in Hertz, 0 = Pause. Jedes Lied: Melodie, Bass (alle 4 Schläge), Tempo und Klang
    const SONGS = {
        calm: {
            beat: 320, sound: 'triangle', volume: 0.035,
            melody: [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 523, 440, 0,
                392, 0, 523, 659, 0, 587, 523, 0, 440, 523, 0, 587, 523, 0, 0, 0],
            bass: [131, 131, 110, 110, 87, 87, 98, 98]
        },
        happy: {
            beat: 210, sound: 'triangle', volume: 0.04,
            melody: [523, 659, 784, 659, 880, 784, 659, 0, 587, 698, 880, 698, 784, 659, 523, 0,
                659, 784, 1047, 784, 880, 698, 587, 0, 784, 659, 587, 659, 523, 0, 523, 0],
            bass: [131, 165, 147, 196, 131, 175, 196, 131]
        },
        space: {
            beat: 430, sound: 'sine', volume: 0.05,
            melody: [440, 0, 0, 659, 0, 0, 587, 0, 494, 0, 0, 740, 0, 0, 659, 0,
                392, 0, 0, 587, 0, 0, 523, 0, 440, 0, 659, 0, 880, 0, 0, 0],
            bass: [110, 110, 123, 123, 98, 98, 110, 82]
        },
        arcade: {
            beat: 140, sound: 'square', volume: 0.018,
            length: 0.9, // kurze, hüpfende Töne
            bassEvery: 2, bassSound: 'triangle',
            drums: 'k.hhs.hk', // k = Bass-Trommel, s = kleine Trommel, h = Becken
            melody: [784, 0, 659, 784, 0, 1047, 0, 784, 880, 0, 698, 880, 0, 1047, 880, 0,
                988, 0, 784, 587, 0, 784, 988, 0, 1047, 0, 784, 0, 659, 523, 0, 0,
                880, 880, 0, 659, 0, 880, 988, 1047, 880, 0, 698, 0, 523, 698, 880, 0,
                784, 988, 0, 1175, 0, 988, 784, 587, 659, 784, 0, 1047, 0, 0, 392, 0],
            bass: [131, 196, 131, 196, 87, 131, 87, 131, 98, 147, 98, 147, 131, 196, 131, 196,
                110, 165, 110, 165, 87, 131, 87, 131, 98, 147, 98, 147, 131, 196, 131, 98]
        },
        winter: {
            beat: 260, sound: 'sine', volume: 0.05,
            melody: [784, 880, 784, 659, 784, 880, 784, 659, 1175, 0, 1175, 988, 1047, 0, 1047, 784,
                880, 0, 880, 1047, 988, 880, 784, 880, 784, 659, 0, 0, 523, 0, 0, 0],
            bass: [131, 131, 196, 131, 175, 175, 196, 131]
        },
        adventure: {
            beat: 240, sound: 'sawtooth', volume: 0.016,
            melody: [294, 0, 294, 440, 0, 392, 349, 392, 440, 0, 587, 0, 523, 440, 392, 0,
                349, 0, 349, 523, 0, 466, 440, 392, 440, 349, 330, 392, 294, 0, 0, 0],
            bass: [73, 73, 98, 87, 87, 117, 110, 73]
        }
    };

    let on = false, audio = null, timer = 0, step = 0, nextTime = 0, playing = '', noise = null;
    try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}

    // das im Shop gewählte Lied
    function chosenSong() {
        const id = window.matheGames ? window.matheGames.getSkin('music') : 'calm';
        return SONGS[id] ? id : 'calm';
    }

    // spielt eine Quelle, die leiser wird; output ist ihr letzter Baustein (z. B. ein Filter)
    function fade(source, volume, time, length, output = source) {
        const gain = audio.createGain();
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + length);
        output.connect(gain).connect(audio.destination);
        source.start(time);
        source.stop(time + length);
    }

    function note(frequency, time, length, volume, type) {
        const oscillator = audio.createOscillator();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        fade(oscillator, volume, time, length);
    }

    // Schlagzeug: die Bass-Trommel ist ein fallender Ton, der Rest ist Rauschen
    function drum(kind, time) {
        if (kind === 'k') {
            const oscillator = audio.createOscillator();
            oscillator.frequency.setValueAtTime(150, time);
            oscillator.frequency.exponentialRampToValueAtTime(50, time + 0.1);
            fade(oscillator, 0.09, time, 0.12);
        } else if (kind === 's' || kind === 'h') {
            if (!noise) {
                noise = audio.createBuffer(1, audio.sampleRate / 5, audio.sampleRate);
                const samples = noise.getChannelData(0);
                for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
            }
            const source = audio.createBufferSource();
            const filter = audio.createBiquadFilter();
            source.buffer = noise;
            filter.type = 'highpass';
            filter.frequency.value = kind === 's' ? 1500 : 7000;
            source.connect(filter);
            if (kind === 's') fade(source, 0.03, time, 0.12, filter);
            else fade(source, 0.015, time, 0.04, filter);
        }
    }

    function beat(time) {
        const song = SONGS[playing];
        const speaker = document.getElementById('speakBtn');
        // beim Diktat ist Ruhe, damit man das Wort gut hört
        const dictation = speaker && speaker.offsetParent !== null;
        if (!dictation && !document.hidden) {
            const melody = song.melody[step % song.melody.length];
            if (melody) note(melody, time, song.beat * (song.length || 1.6) / 1000, song.volume, song.sound);
            const every = song.bassEvery || 4;
            if (step % every === 0) {
                note(song.bass[(step / every) % song.bass.length], time, song.beat * every * 0.85 / 1000, 0.04, song.bassSound || 'sine');
            }
            if (song.drums) drum(song.drums[step % song.drums.length], time);
        }
        step++;
    }

    // plant die nächsten Schläge kurz im Voraus, damit der Takt gleichmäßig bleibt
    function schedule() {
        if (nextTime < audio.currentTime) nextTime = audio.currentTime; // nach einer Pause nichts nachholen
        while (nextTime < audio.currentTime + 0.1) {
            beat(nextTime);
            nextTime += SONGS[playing].beat / 1000;
        }
    }

    // startet das gewählte Lied; läuft schon ein anderes, wird gewechselt
    function start() {
        const id = chosenSong();
        if (timer && id === playing) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            audio.resume();
            clearInterval(timer);
            playing = id;
            step = 0;
            nextTime = 0;
            timer = setInterval(schedule, 25);
        } catch (e) {}
    }

    function stop() {
        clearInterval(timer);
        timer = 0;
    }

    function show() { button.textContent = on ? '🎵 Musik an' : '🎵 Musik aus'; }

    function setOn(value) {
        on = value;
        try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
        if (on) start(); else stop();
        show();
    }

    button.addEventListener('click', () => setOn(!on));
    // ein Lied im Shop gewählt: gleich abspielen
    document.addEventListener('musicChosen', () => setOn(true));

    // Browser erlauben Töne erst nach dem ersten Klick oder Tastendruck
    const resume = event => { if (on && event.target !== button) start(); };
    document.addEventListener('pointerdown', resume);
    document.addEventListener('keydown', resume);
    show();
})();
