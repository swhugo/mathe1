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
            bass: [131, 131, 110, 110, 87, 87, 98, 98],
            chords: [['C4','E4','G4'],['A3','C4','E4'],['F3','A3','C4'],['G3','B3','D4']],
            pad: 'sine', padVolume: 0.02, echo: 0.3
        },
        happy: {
            beat: 210, sound: 'triangle', volume: 0.04,
            melody: [523, 659, 784, 659, 880, 784, 659, 0, 587, 698, 880, 698, 784, 659, 523, 0,
                659, 784, 1047, 784, 880, 698, 587, 0, 784, 659, 587, 659, 523, 0, 523, 0],
            bass: [131, 165, 147, 196, 131, 175, 196, 131],
            chords: [['C4','E4','G4'],['G3','B3','D4'],['F3','A3','C4'],['C4','E4','G4']],
            pad: 'triangle', echo: 0.2
        },
        space: {
            beat: 430, sound: 'sine', volume: 0.05,
            melody: [440, 0, 0, 659, 0, 0, 587, 0, 494, 0, 0, 740, 0, 0, 659, 0,
                392, 0, 0, 587, 0, 0, 523, 0, 440, 0, 659, 0, 880, 0, 0, 0],
            bass: [110, 110, 123, 123, 98, 98, 110, 82],
            chords: [['A3','C4','E4'],['B3','D4','F#4'],['G3','B3','D4'],['A3','C4','E4']],
            pad: 'sine', padVolume: 0.025, echo: 0.5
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
                110, 165, 110, 165, 87, 131, 87, 131, 98, 147, 98, 147, 131, 196, 131, 98],
            chords: [['C4','E4','G4'],['F3','A3','C4'],['G3','B3','D4'],['C4','E4','G4'],['A3','C4','E4'],['F3','A3','C4'],['G3','B3','D4'],['C4','E4','G4']],
            chordEvery: 16, pad: 'square', padVolume: 0.004, echo: 0.15
        },
        winter: {
            beat: 260, sound: 'sine', volume: 0.05,
            melody: [784, 880, 784, 659, 784, 880, 784, 659, 1175, 0, 1175, 988, 1047, 0, 1047, 784,
                880, 0, 880, 1047, 988, 880, 784, 880, 784, 659, 0, 0, 523, 0, 0, 0],
            bass: [131, 131, 196, 131, 175, 175, 196, 131],
            chords: [['C4','E4','G4'],['A3','C4','E4'],['F3','A3','C4'],['G3','B3','D4']],
            pad: 'sine', padVolume: 0.02, echo: 0.45
        },
        adventure: {
            beat: 240, sound: 'sawtooth', volume: 0.016,
            melody: [294, 0, 294, 440, 0, 392, 349, 392, 440, 0, 587, 0, 523, 440, 392, 0,
                349, 0, 349, 523, 0, 466, 440, 392, 440, 349, 330, 392, 294, 0, 0, 0],
            bass: [73, 73, 98, 87, 87, 117, 110, 73],
            chords: [['D3','F3','A3'],['G3','Bb3','D4'],['Bb3','D4','F4'],['D3','F3','A3']],
            pad: 'sawtooth', padVolume: 0.004, echo: 0.3
        },
        techno: {
            beat: 125, sound: 'sawtooth', volume: 0.012,
            length: 0.8, bassEvery: 2, bassSound: 'square',
            drums: 'k.hhk.hhk.hhk.hs',
            melody: [880, 0, 0, 880, 0, 784, 0, 0, 880, 0, 0, 1047, 0, 988, 0, 0,
                880, 0, 0, 880, 0, 784, 0, 0, 659, 0, 784, 0, 880, 0, 0, 0],
            bass: [55, 55, 55, 55, 65, 65, 65, 65, 55, 55, 55, 55, 73, 73, 82, 73],
            chords: [['A3','C4','E4'],['C4','E4','G4'],['A3','C4','E4'],['D4','F4','A4']],
            pad: 'sawtooth', padVolume: 0.005, echo: 0.35
        },
        lofi: {
            beat: 330, sound: 'triangle', volume: 0.04,
            length: 1.4, bassEvery: 4,
            drums: 'k..hs..hk..hs.hh',
            melody: [659, 0, 587, 0, 523, 0, 0, 440, 0, 0, 494, 0, 523, 0, 0, 0,
                587, 0, 523, 0, 440, 0, 0, 392, 0, 0, 440, 0, 494, 0, 0, 0],
            bass: [110, 87, 98, 82, 110, 87, 98, 123],
            chords: [['F3','A3','C4','E4'],['E3','G3','B3','D4'],['A3','C4','E4','G4'],['G3','B3','D4','F4']],
            pad: 'triangle', padVolume: 0.016, swing: 0.2, echo: 0.3
        },
        rock: {
            beat: 170, sound: 'sawtooth', volume: 0.014,
            length: 1.1, bassEvery: 2, bassSound: 'sawtooth',
            drums: 'k.hsk.hsk.hsk.ss',
            melody: [330, 0, 330, 0, 392, 0, 440, 0, 330, 0, 330, 0, 494, 0, 440, 392,
                330, 0, 330, 0, 392, 0, 440, 0, 523, 0, 494, 0, 440, 0, 392, 0],
            bass: [82, 82, 82, 82, 98, 98, 110, 110, 82, 82, 82, 82, 123, 123, 110, 98],
            chords: [['E3','B3','E4'],['G3','D4','G4'],['E3','B3','E4'],['B3','F#4','B4']],
            pad: 'sawtooth', padVolume: 0.004, echo: 0.1
        },
        disco: {
            beat: 150, sound: 'square', volume: 0.014,
            length: 1.0, bassEvery: 2, bassSound: 'triangle',
            drums: 'k.h.sh.hk.h.sh.h',
            melody: [784, 0, 988, 784, 0, 659, 0, 784, 880, 0, 1047, 880, 0, 698, 0, 880,
                988, 0, 1175, 988, 0, 784, 0, 988, 1047, 0, 880, 784, 0, 659, 0, 0],
            bass: [98, 196, 98, 196, 110, 220, 110, 220, 123, 247, 123, 247, 131, 262, 98, 196],
            chords: [['G3','B3','D4'],['A3','C4','E4'],['B3','D4','F#4'],['C4','E4','G4']],
            pad: 'sawtooth', padVolume: 0.004, swing: 0.08, echo: 0.2
        },
        // "We Wish You a Merry Christmas" im Dreivierteltakt: 6 Schritte = 1 Takt, Auftakt am Anfang
        christmas: {
            beat: 230, sound: 'sine', volume: 0.05,
            length: 1.5, bassEvery: 6, chordEvery: 6,
            drums: 'k.h.h.',
            melody: [0, 0, 0, 0, 587, 0,
                784, 0, 784, 880, 784, 740,
                659, 0, 659, 0, 659, 0,
                880, 0, 880, 988, 880, 784,
                740, 0, 587, 0, 587, 0,
                988, 0, 988, 1047, 988, 880,
                784, 0, 659, 0, 587, 587,
                659, 0, 880, 0, 740, 0,
                784, 0, 0, 0, 0, 0],
            bass: [147, 98, 131, 147, 147, 98, 98, 147, 98],
            chords: [['D4','F#4','A4'], ['G3','B3','D4'], ['C4','E4','G4'], ['D4','F#4','A4'], ['D4','F#4','A4'],
                ['G3','B3','D4'], ['G3','B3','D4'], ['D4','F#4','A4'], ['G3','B3','D4']],
            pad: 'sine', padVolume: 0.018, echo: 0.4
        }
    };

    let on = false, audio = null, timer = 0, step = 0, nextTime = 0, playing = '', noise = null, bus = null;
    try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}

    // das im Shop gewählte Lied
    function chosenSong() {
        const id = window.matheGames ? window.matheGames.getSkin('music') : 'calm';
        return SONGS[id] ? id : 'calm';
    }

    // Notenname wie 'F#4' in Hertz
    function hz(name) {
        const m = /^([A-G])([#b]?)(\d)$/.exec(name);
        const semitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
        return 440 * Math.pow(2, (semitone + (Number(m[3]) + 1) * 12 - 69) / 12);
    }

    // Mischpult für ein Lied: Kompressor, Hall und Echo im Takt des Liedes
    function makeBus(song) {
        const master = audio.createGain();
        const compressor = audio.createDynamicsCompressor();
        master.connect(compressor).connect(audio.destination);
        const send = audio.createGain();
        const reverb = audio.createConvolver();
        const length = Math.floor(audio.sampleRate * 1.8);
        const impulse = audio.createBuffer(2, length, audio.sampleRate);
        for (let c = 0; c < 2; c++) {
            const data = impulse.getChannelData(c);
            for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
        }
        reverb.buffer = impulse;
        const wet = audio.createGain();
        wet.gain.value = 0.35;
        send.connect(reverb).connect(wet).connect(master);
        const delay = audio.createDelay(2);
        delay.delayTime.value = song.beat * 3 / 1000;
        const feedback = audio.createGain();
        feedback.gain.value = 0.35;
        const tone = audio.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = 2500;
        const echo = audio.createGain();
        echo.gain.value = song.echo === undefined ? 0.25 : song.echo;
        send.connect(delay);
        delay.connect(tone).connect(feedback).connect(delay);
        tone.connect(echo).connect(master);
        return { master, send };
    }

    // blendet ein Mischpult sanft aus (beim Stoppen oder Liedwechsel)
    function killBus(old) {
        if (!old) return;
        old.master.gain.setTargetAtTime(0, audio.currentTime, 0.06);
        setTimeout(() => { try { old.master.disconnect(); old.send.disconnect(); } catch (e) {} }, 3000);
    }

    // spielt eine Quelle, die kurz einblendet und dann leiser wird; output ist ihr letzter Baustein (z. B. ein Filter)
    // reverb: wie viel davon in Hall und Echo geht
    function fade(source, volume, time, length, output = source, reverb = 0) {
        const gain = audio.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(volume, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, time + length);
        output.connect(gain).connect(bus.master);
        if (reverb) {
            const amount = audio.createGain();
            amount.gain.value = reverb;
            gain.connect(amount).connect(bus.send);
        }
        source.start(time);
        source.stop(time + length + 0.02);
    }

    // ein Ton: zwei leicht verstimmte Wellen und ein Filter, der sich schließt, klingen wärmer
    function note(frequency, time, length, volume, type, wet = 0.5) {
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(Math.min(frequency * 7, 9000), time);
        filter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 2, 400), time + length);
        const mix = audio.createGain();
        mix.gain.value = type === 'sine' ? 1 : 0.5;
        mix.connect(filter);
        (type === 'sine' ? [0] : [0, 8]).forEach(cents => {
            const oscillator = audio.createOscillator();
            oscillator.type = type;
            oscillator.frequency.value = frequency;
            oscillator.detune.value = cents;
            oscillator.connect(mix);
            oscillator.start(time);
            oscillator.stop(time + length + 0.05);
        });
        const gain = audio.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(volume, time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + length);
        filter.connect(gain).connect(bus.master);
        const amount = audio.createGain();
        amount.gain.value = wet;
        gain.connect(amount).connect(bus.send);
    }

    // ein Akkord, der weich ein- und ausklingt
    function pad(names, time, length, volume, type) {
        names.forEach(name => {
            const oscillator = audio.createOscillator();
            const filter = audio.createBiquadFilter();
            const gain = audio.createGain();
            oscillator.type = type;
            oscillator.frequency.value = hz(name);
            oscillator.detune.value = Math.random() * 10 - 5;
            filter.type = 'lowpass';
            filter.frequency.value = 1200;
            gain.gain.setValueAtTime(0.0001, time);
            gain.gain.linearRampToValueAtTime(volume, time + length * 0.35);
            gain.gain.linearRampToValueAtTime(0.0001, time + length * 1.05);
            oscillator.connect(filter).connect(gain).connect(bus.master);
            const amount = audio.createGain();
            amount.gain.value = 0.6;
            gain.connect(amount).connect(bus.send);
            oscillator.start(time);
            oscillator.stop(time + length * 1.1);
        });
    }

    // Schlagzeug: Bass-Trommel = fallender Ton, kleine Trommel = Rauschen + Ton, Becken = Rauschen
    // k = Bass, s = kleine Trommel, h = Becken, o = offenes Becken
    function drum(kind, time) {
        if (kind === 'k') {
            const oscillator = audio.createOscillator();
            oscillator.frequency.setValueAtTime(160, time);
            oscillator.frequency.exponentialRampToValueAtTime(45, time + 0.12);
            fade(oscillator, 0.13, time, 0.2);
        } else if (kind === 's' || kind === 'h' || kind === 'o') {
            if (!noise) {
                noise = audio.createBuffer(1, audio.sampleRate / 5, audio.sampleRate);
                const samples = noise.getChannelData(0);
                for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
            }
            const source = audio.createBufferSource();
            const filter = audio.createBiquadFilter();
            source.buffer = noise;
            filter.type = kind === 's' ? 'bandpass' : 'highpass';
            filter.frequency.value = kind === 's' ? 2200 : 7500;
            source.connect(filter);
            if (kind === 's') {
                fade(source, 0.05, time, 0.14, filter, 0.25);
                const body = audio.createOscillator();
                body.type = 'triangle';
                body.frequency.setValueAtTime(220, time);
                body.frequency.exponentialRampToValueAtTime(120, time + 0.08);
                fade(body, 0.04, time, 0.1);
            } else if (kind === 'o') fade(source, 0.014, time, 0.16, filter);
            else fade(source, 0.014, time, 0.04, filter);
        }
    }

    function beat(time) {
        const song = SONGS[playing];
        const speaker = document.getElementById('speakBtn');
        // beim Diktat ist Ruhe, damit man das Wort gut hört
        const dictation = speaker && speaker.offsetParent !== null;
        if (!dictation && !document.hidden) {
            // Swing: jeder zweite Schlag kommt ein wenig später
            if (step % 2) time += (song.swing || 0) * song.beat / 1000;
            const melody = song.melody[step % song.melody.length];
            // der erste Schlag jedes Taktes etwas lauter, sonst ganz leicht schwankend wie von Hand gespielt
            const accent = (step % 4 === 0 ? 1.2 : 1) * (0.9 + Math.random() * 0.2);
            if (melody) note(melody, time, song.beat * (song.length || 1.6) / 1000, song.volume * accent, song.sound);
            const every = song.bassEvery || 4;
            if (step % every === 0) {
                note(song.bass[(step / every) % song.bass.length], time, song.beat * every * 0.85 / 1000, 0.04, song.bassSound || 'sine', 0.05);
            }
            const chordEvery = song.chordEvery || 8;
            if (song.chords && step % chordEvery === 0) {
                const chord = song.chords[(step / chordEvery) % song.chords.length];
                pad(chord, time, song.beat * chordEvery / 1000, song.padVolume || 0.012, song.pad || 'triangle');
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
            killBus(bus);
            playing = id;
            bus = makeBus(SONGS[id]);
            step = 0;
            nextTime = 0;
            timer = setInterval(schedule, 25);
        } catch (e) {}
    }

    function stop() {
        clearInterval(timer);
        timer = 0;
        killBus(bus);
        bus = null;
    }

    function show() { button.textContent = on ? '🎵 Music on' : '🎵 Music off'; }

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
