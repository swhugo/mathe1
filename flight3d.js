// Echtes 3D für das Flugspiel (mit three.js): Flughafen, Gates, Flugzeuge, Gebäude, Sterne.
// Die Spiellogik und die Anzeigen bleiben in flight.js; hier wird nur gezeichnet.
// Koordinaten: x = seitlich (lat), y = Höhe, z = -Strecke (way). Die Nase zeigt nach -z.
window.createFlight3D = function (opts) {
    const THREE = window.THREE;
    const { host, gates, taxiways, runways, pathLat, GATE_LAT, LANDING_FROM, LANDING_TO, GATE_IN, GATE_OUT, LENGTH, scenery, random, DELTA = 0, RUNWAY_END = 70 } = opts;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const gl = renderer.domElement;
    gl.className = 'flight-gl';
    host.insertBefore(gl, host.firstChild);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 700);
    const root = new THREE.Group();
    scene.add(root);
    // the home airport is turned against the route by DELTA (home runway has its own heading): everything of it lives in homeG
    const homePivot = new THREE.Group(); homePivot.position.set(0, 0, -RUNWAY_END); homePivot.rotation.y = DELTA; root.add(homePivot);
    const homeG = new THREE.Group(); homeG.position.set(0, 0, RUNWAY_END); homePivot.add(homeG);
    const hToR3 = (x, z) => { const a = -z - RUNWAY_END, c = Math.cos(DELTA), sn = Math.sin(DELTA); return [x * c - a * sn, -(RUNWAY_END + x * sn + a * c)]; };
    const level = new THREE.Group(); // alles, was von der Stufe abhängt
    scene.add(level);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x446644, 0.65);
    const sun = new THREE.DirectionalLight(0xffffff, 0.55);
    sun.position.set(40, 80, 30);
    scene.add(hemi, sun);

    const mat = (color, extra) => new THREE.MeshLambertMaterial(Object.assign({ color }, extra || {}));
    const basic = color => new THREE.MeshBasicMaterial({ color });
    const emoji = (icon, size) => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const x = c.getContext('2d');
        x.font = '100px sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(icon, 64, 72);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
        sprite.scale.set(size, size, 1);
        return sprite;
    };
    const place = (obj, lat, y, way) => { obj.position.set(lat, y, -way); return obj; };
    let K = 1, lastL = { houses: ['#aab', '#bbc'], dark: false };
    const halls = [], moveBridges = [];
    const towers = [];
    const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    // height in the 3D world: low down as before, but high up much higher (38000 ft is far above 12000 ft)
    const vh = a => a * 4 + Math.max(0, a - 0.15) ** 2 * 35;

    // ---------- Texturen ----------
    function canvasTexture(w, h, draw, repeatX, repeatY) {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        draw(c.getContext('2d'), w, h);
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        if (repeatX) t.repeat.set(repeatX, repeatY || repeatX);
        t.anisotropy = 4;
        return t;
    }
    const windowTex = lit => canvasTexture(64, 128, (x, w, h) => {
        x.fillStyle = lit ? '#000' : '#ffffff';
        x.fillRect(0, 0, w, h);
        for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
            x.fillStyle = lit ? (((r * 7 + c * 3) % 5) > 1 ? '#ffe08a' : '#1a2238') : '#5aa6e8';
            x.fillRect(c * 16 + 3, r * 16 + 4, 10, 8);
        }
    });
    const groundTex = canvasTexture(256, 256, (x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.05})`; x.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 70, 20 + Math.random() * 60); }
        x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 2;
        for (let i = 0; i < w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    }, 90, 90);
    const runwayTex = canvasTexture(64, 128, (x, w, h) => {
        x.fillStyle = '#4a5568'; x.fillRect(0, 0, w, h);
        x.fillStyle = '#ffffff';
        x.fillRect(w / 2 - 2, 8, 4, 56);
        x.fillRect(3, 0, 3, h); x.fillRect(w - 6, 0, 3, h);
    });
    const glassTex = canvasTexture(128, 32, (x, w, h) => {
        x.fillStyle = '#7fd3f7'; x.fillRect(0, 0, w, h);
        x.fillStyle = '#e2e8f0';
        for (let i = 0; i <= 8; i++) x.fillRect(i * w / 8 - 2, 0, 3, h);
    });

    // ---------- Flugzeuge ----------
    function wingShape(pts) {
        const s = new THREE.Shape();
        pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false });
        geo.rotateX(-Math.PI / 2);
        return geo;
    }
    function finShape(pts) {
        const s = new THREE.Shape();
        pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y));
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false });
        geo.rotateY(-Math.PI / 2);
        geo.translate(0.035, 0, 0);
        return geo;
    }
    function makePlane(kind, colors) {
        const [bodyC, stripeC, tailC] = String(colors).split('|');
        const g = new THREE.Group();
        const parts = { stripes: [], props: [], flames: [], lightsB: [], gear: null, tailMats: [] };
        const big = kind === 'jumbo' || kind === 'a380';
        const radius = kind === 'a380' ? 0.55 : kind === 'jumbo' ? 0.48 : kind === 'prop' ? 0.34 : kind === 'concorde' ? 0.27 : 0.4;
        const length = kind === 'concorde' ? 6.2 : kind === 'prop' ? 3.6 : big ? 6.4 : 5;
        const bodyM = mat(bodyC || '#ffffff');
        const stripeM = mat(stripeC && stripeC !== 'rainbow' ? stripeC : '#ff4040');
        parts.rainbow = stripeC === 'rainbow' ? stripeM : null;
        const tailM = mat(tailC || '#c53030');
        const darkM = mat('#1a202c');
        // Rumpf
        const fus = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length - radius * 2, 6, 14), bodyM);
        fus.rotation.x = Math.PI / 2;
        g.add(fus);
        const tailCone = new THREE.Mesh(new THREE.ConeGeometry(radius, length * 0.28, 14), bodyM);
        tailCone.rotation.x = -Math.PI / 2;
        tailCone.position.set(0, radius * 0.25, length / 2 + length * 0.1);
        tailCone.scale.set(1, 1, 1);
        if (kind !== 'prop') g.add(tailCone);
        if (kind === 'jumbo' || kind === 'a380') {
            const hump = new THREE.Mesh(new THREE.CapsuleGeometry(radius * 0.72, length * (kind === 'a380' ? 0.55 : 0.26), 5, 12), bodyM);
            hump.rotation.x = Math.PI / 2;
            hump.position.set(0, radius * 0.72, -length * (kind === 'a380' ? 0.05 : 0.3));
            g.add(hump);
        }
        // Streifen und Fenster an beiden Seiten
        [-1, 1].forEach(side => {
            const strip = box(0.03, 0.07, length * 0.72, stripeM);
            strip.position.set(side * radius * 0.99, -0.04, -0.1);
            g.add(strip);
            parts.stripes.push(strip);
            const count = Math.round(length * 2.6);
            for (let i = 0; i < count; i++) {
                const w = box(0.02, 0.07, 0.1, darkM);
                w.position.set(side * radius * 0.985, radius * 0.28, -length * 0.38 + i * (length * 0.7 / count));
                g.add(w);
            }
        });
        const cockpitGlass = box(radius * 1.1, 0.1, 0.3, darkM);
        cockpitGlass.position.set(0, radius * 0.5, -length / 2 + 0.55);
        g.add(cockpitGlass);
        // Tragflächen
        const span = kind === 'concorde' ? 2.2 : kind === 'prop' ? 2.9 : big ? 3.3 : 2.7;
        const sweep = kind === 'prop' ? 0.1 : kind === 'concorde' ? 2.2 : 0.9;
        const rootZ = kind === 'concorde' ? -0.9 : big ? -0.5 : -0.35;
        const chord = kind === 'concorde' ? 3 : kind === 'prop' ? 0.9 : 1;
        const wing = wingShape([[0.2, rootZ], [span, rootZ + sweep], [span, rootZ + sweep + (kind === 'concorde' ? 0.15 : 0.45)], [0.2, rootZ + chord * 0.95 + 0.25]]);
        [-1, 1].forEach(side => {
            const w = new THREE.Mesh(wing, bodyM);
            w.scale.x = side;
            w.position.y = -radius * 0.45;
            w.material.side = THREE.DoubleSide;
            g.add(w);
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: side < 0 ? 0xff2020 : 0x20ff40 }));
            tip.position.set(side * span, -radius * 0.4, rootZ + sweep + 0.2);
            g.add(tip);
            // Leitwerk waagerecht
            const stab = new THREE.Mesh(wingShape([[0.15, length / 2 - 0.9], [span * 0.45, length / 2 - 0.45], [span * 0.45, length / 2 - 0.1], [0.15, length / 2 + 0.05]]), bodyM);
            stab.scale.x = side;
            stab.position.y = radius * 0.45;
            if (kind !== 'concorde') g.add(stab);
        });
        // Seitenleitwerk
        const fin = new THREE.Mesh(finShape([[length / 2 - 1.2, radius * 0.4], [length / 2 + 0.05, radius * 0.4], [length / 2 + 0.35, 1.5 + radius], [length / 2 - 0.4, 1.5 + radius]]), tailM);
        g.add(fin);
        parts.tailMats.push(tailM);
        // Triebwerke
        const engineSpots = kind === 'prop' ? [] : kind === 'concorde' ? [[-0.8, -0.2, 1.6], [0.8, -0.2, 1.6]]
            : big ? [[-1.0, -0.62, -0.2], [1.0, -0.62, -0.2], [-1.9, -0.55, 0.15], [1.9, -0.55, 0.15]] : [[-1.1, -0.55, -0.05], [1.1, -0.55, -0.05]];
        engineSpots.forEach(([x, y, z]) => {
            const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 1, 12), mat('#cbd5e0'));
            eng.rotation.x = Math.PI / 2;
            eng.position.set(x, y, z);
            g.add(eng);
            const intake = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), darkM);
            intake.position.set(x, y, z - 0.51);
            intake.rotation.y = Math.PI;
            g.add(intake);
            const flame = emoji('🔥', 0.9);
            flame.position.set(x, y, z + 0.8);
            flame.visible = false;
            g.add(flame);
            parts.flames.push(flame);
        });
        if (kind === 'prop') {
            const hub = new THREE.Group();
            hub.position.set(0, 0, -length / 2 - 0.1);
            [0, Math.PI / 2].forEach(a => { const blade = box(0.09, 1.7, 0.03, darkM); blade.rotation.z = a; hub.add(blade); });
            const spinner = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), stripeM);
            hub.add(spinner);
            g.add(hub);
            parts.props.push(hub);
        }
        // Fahrwerk
        const gear = new THREE.Group();
        [[0, -length * 0.3], [-0.65, 0.35], [0.65, 0.35]].forEach(([x, z]) => {
            const strut = box(0.06, 0.55, 0.06, darkM);
            strut.position.set(x, -radius - 0.1, z);
            gear.add(strut);
            const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.13, 12), darkM);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x, -radius - 0.35, z);
            gear.add(wheel);
        });
        g.add(gear);
        parts.gear = gear;
        parts.radius = radius;
        parts.bottom = radius + 0.5; // Abstand Mitte bis Boden
        return { group: g, parts };
    }
    const setGear = (p, amount) => {
        p.parts.gear.scale.y = Math.max(0.001, amount);
        p.parts.gear.position.y = (1 - amount) * (p.parts.radius + 0.1);
        p.parts.gear.visible = amount > 0.02;
    };

    // ---------- feste Welt ----------
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x3f9657, map: groundTex });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(LENGTH * 2.4 + 1400, LENGTH * 2.4 + 1400), groundMat);
    groundTex.repeat.set(90 * (LENGTH * 2.4 + 1400) / 1200, 90 * (LENGTH * 2.4 + 1400) / 1200); // ground for the whole map (airports in every direction)
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -LENGTH / 2); // big enough to reach all four airports
    root.add(ground);

    // Bahnen
    const runwayLights = [];
    const runwayList = runways;
    const rwyList = runways.map(([a, b, lat]) => [a, b, lat || 0]).concat([[-130, 140, 22], [LANDING_FROM - 70, LANDING_TO + 70, -22]]);
    const rwyIsHome = i => i === 0 || i === runways.length;
    rwyList.forEach(([a, b, lat], ri) => {
        const RP = rwyIsHome(ri) ? homeG : root;
        const len = b - a;
        const t = runwayTex.clone(); t.needsUpdate = true; t.repeat.set(1, len / 8);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, len), new THREE.MeshLambertMaterial({ map: t }));
        m.rotation.x = -Math.PI / 2;
        place(m, lat, 0.02, (a + b) / 2);
        RP.add(m);
        for (let d = a; d <= b; d += 4) [-1.7, 1.7].forEach(s => {
            const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
            place(l, lat + s, 0.1, d);
            runwayLights.push(l);
            RP.add(l);
        });
    });
    // Rollwege
    function ribbon(a, b, half, color, y, latF, parent = root) {
        const pts = [];
        for (let d = a; d <= b + 0.01; d += 1) pts.push(d);
        const pos = [];
        pts.forEach(d => { const l = latF(d); pos.push(l - half, y, -d, l + half, y, -d); });
        const idx = [];
        for (let i = 0; i < pts.length - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
        parent.add(mesh);
    }
    // Flughafenlichter wie in echt: Pistenrand, Mittellinie, grüne/rote Schwelle, Anflugfeuer und blaue Rollwegfeuer
    const dotTex0 = null;
    const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
    const lightMats = [], apprMats = [];
    const LY = 0.12;
    [true, false].forEach(isHome => {
        const par = isHome ? homeG : root;
        const lightPts = (list, color, size, appr) => {
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
            const m = new THREE.Points(g, new THREE.PointsMaterial({ color, size: size * 1.5, map: dotTex, sizeAttenuation: true, transparent: true, depthWrite: false }));
            m.frustumCulled = false; par.add(m); lightMats.push(m.material); if (appr) apprMats.push(m.material); return m;
        };
        const lp = { edge: [], mid: [], green: [], red: [], appr: [], blue: [] };
        rwyList.forEach(([a, b, lat], ri) => {
            if (rwyIsHome(ri) !== isHome) return;
            for (let d = a; d <= b; d += 3) { lp.edge.push(lat - 1.7, LY, -d, lat + 1.7, LY, -d); }
            for (let d = a + 2; d <= b - 2; d += 4) lp.mid.push(lat, LY, -d);
            for (let x = -1.6; x <= 1.61; x += 0.4) { lp.green.push(lat + x, LY, -(a + 0.3)); lp.red.push(lat + x, LY, -(b - 0.3)); }
            for (let d = a - 48; d < a - 1; d += 3) { lp.appr.push(lat, LY, -d); if (Math.round((a - d) / 3) % 3 === 0) [-1.5, -0.8, 0.8, 1.5].forEach(x => lp.appr.push(lat + x, LY, -d)); }
        });
        taxiways.forEach(([a, b], ti) => { if ((ti === 0) !== isHome) return; for (let d = a; d <= b; d += 2) [-0.95, 0.95].forEach(x => lp.blue.push(pathLat(d) + x, LY, -d)); });
        lightPts(lp.edge, 0xfff2c0, 0.2); lightPts(lp.mid, 0xffffff, 0.17);
        lightPts(lp.green, 0x3bff6b, 0.26); lightPts(lp.red, 0xff3b3b, 0.26);
        lightPts(lp.appr, 0xffffff, 0.3, true); lightPts(lp.blue, 0x4aa8ff, 0.16);
    });
    taxiways.forEach(([a, b], ti) => { const TP = ti === 0 ? homeG : root; ribbon(a, b, 0.85, 0x5b6572, 0.03, pathLat, TP); ribbon(a, b, 0.05, 0xecc94b, 0.04, pathLat, TP); });
    // Vorfeld und Gate-Linien
    const domeGeo = new THREE.SphereGeometry(3.05, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshLambertMaterial({ color: 0xf4f6f8 });
    gates.forEach(gate => {
        const GP = gate.side < 0 ? homeG : root; // the start airport is the home airport
        const pad = new THREE.Mesh(new THREE.PlaneGeometry(8, 24), new THREE.MeshLambertMaterial({ color: 0x6b7686 }));
        pad.rotation.x = -Math.PI / 2;
        place(pad, gate.side * GATE_LAT, 0.025, gate.way);
        GP.add(pad);
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 10), new THREE.MeshBasicMaterial({ color: 0xecc94b }));
        line.rotation.x = -Math.PI / 2;
        place(line, gate.side * GATE_LAT, 0.04, gate.way);
        GP.add(line);
        // Terminalhalle mit Glasband und zwei geschwungenen Dächern
        const hall = new THREE.Group();
        const body = box(6, 2.2, 24, mat('#e2e8f0'));
        body.position.y = 1.1;
        hall.add(body);
        const glass = box(6.05, 0.7, 23.6, new THREE.MeshLambertMaterial({ map: glassTex, emissive: 0x112233 }));
        glass.material.map.repeat.set(2, 1);
        glass.position.y = 1.35;
        hall.add(glass);
        // the roof is made of square domes, like the terminal of Sabiha Gökçen
        [-9, -3, 3, 9].forEach(z => {
            const dome = new THREE.Mesh(domeGeo, domeMat);
            dome.scale.set(1, 0.32, 1);
            dome.position.set(0, 2.2, z);
            hall.add(dome);
        });
        const roofSlab = box(6.2, 0.12, 24, mat('#cfd6de'));
        roofSlab.position.y = 2.22;
        hall.add(roofSlab);
        const band = box(0.06, 0.25, 24, mat('#e30613'));
        band.position.set(-gate.side * 3.04, 1.95, 0);
        hall.add(band);
        place(hall, gate.side * 11, 0, gate.way);
        GP.add(hall);
        halls.push({ hall, side: gate.side });
        // Fluggastbrücke
        const bridge = box(2.6, 0.7, 0.8, mat('#cbd5e0'));
        place(bridge, gate.side * 6.6, 1.0, gate.way + 1.5);
        GP.add(bridge);
        const head = box(0.5, 0.9, 1.0, mat('#718096'));
        place(head, gate.side * (GATE_LAT + 1.0), 1.0, gate.way + 1.5);
        GP.add(head);
        if (gate.way === GATE_OUT || gate.way === GATE_IN) moveBridges.push({ gate, bridge, head });
    });
    // Main terminal behind the pier, a car park behind it and a big apron with parked planes on the other side
    const extraPlanes = [];
    [-1, 1].forEach(side => {
        const SP = side < 0 ? homeG : root;
        const row = gates.filter(g => g.side === side).map(g => g.way);
        if (!row.length) return;
        const from = Math.min(...row) - 12, to = Math.max(...row) + 12, mid = (from + to) / 2, len = to - from;
        const main = new THREE.Group();
        const mBody = box(12, 3.4, len * 0.6, mat('#e2e8f0'));
        mBody.position.y = 1.7;
        main.add(mBody);
        const mGlass = box(12.05, 1.2, len * 0.6 - 0.4, new THREE.MeshLambertMaterial({ map: glassTex, emissive: 0x112233 }));
        mGlass.position.y = 1.8;
        main.add(mGlass);
        const cols = 2, rows = Math.max(2, Math.round(len * 0.6 / 6));
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
            const dome = new THREE.Mesh(domeGeo, domeMat);
            dome.scale.set(1, 0.4, 1);
            dome.position.set((i - 0.5) * 6, 3.4, (j - (rows - 1) / 2) * (len * 0.6 / rows));
            main.add(dome);
        }
        place(main, side * 20.5, 0, mid);
        SP.add(main);
        halls.push({ hall: main, side, base: 20.5 });
        // multi-storey car park with stripes of cars
        const park = new THREE.Group();
        for (let level = 0; level < 4; level++) {
            const slab = box(7, 0.15, len * 0.35, mat('#a0aec0'));
            slab.position.y = level * 0.75;
            park.add(slab);
            for (let c = 0; c < 10; c++) {
                const car = box(0.5, 0.3, 0.9, mat(['#e53e3e', '#3182ce', '#f7fafc', '#2d3748', '#ecc94b'][(c + level) % 5]));
                car.position.set(-2.5 + (c % 5) * 1.25, level * 0.75 + 0.25, (c < 5 ? -1 : 1) * len * 0.08);
                park.add(car);
            }
        }
        place(park, side * 40, 0, mid);
        SP.add(park);
        // the big apron on the other side of the taxiway with planes parked at an angle (remote stands)
        const apron = new THREE.Mesh(new THREE.PlaneGeometry(9, len), new THREE.MeshLambertMaterial({ color: 0x737e8c }));
        apron.rotation.x = -Math.PI / 2;
        place(apron, -side * 11.5, 0.022, mid);
        SP.add(apron);
        for (let w = from + 8; w < to - 6; w += 13) {
            if (Math.abs(w - (side < 0 ? GATE_OUT + 12 : GATE_IN + 12)) < 7) continue; // room for the tower
            const p = makePlane('jet', window.flightColors[(Math.round(w) % 3) ? 'pegasus' : 'standard'] || window.flightColors.standard);
            p.group.scale.setScalar(0.8);
            place(p.group, -side * 11.5, 0.35, w);
            p.group.rotation.y = -side * 0.7;
            if (p.parts && p.parts.gear) p.parts.gear.scale.y = 1;
            SP.add(p.group);
            extraPlanes.push(p);
        }
    });
    // Kontrollturm(e): schlanker Schaft mit breitem Glaskopf
    scenery.filter(b => b.kind === 'tower').forEach(b => {
        const t = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, b.h, 14), mat('#cbd5e0'));
        shaft.position.y = b.h / 2;
        t.add(shaft);
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.75, 0.9, 14), new THREE.MeshLambertMaterial({ color: 0x7fd3f7, emissive: 0x112233 }));
        cab.position.y = b.h + 0.3;
        t.add(cab);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.18, 14), mat('#2d3748'));
        roof.position.y = b.h + 0.85;
        t.add(roof);
        place(t, b.lateral, 0, b.way);
        (b.home ? homeG : root).add(t);
        towers.push(t);
    });
    // Gebäude als Instanzen
    const instKinds = { block: 0, hangar: 0, house: 0, tree: 0 };
    scenery.forEach(b => { if (instKinds[b.kind] !== undefined) instKinds[b.kind]++; });
    const unitBox = new THREE.BoxGeometry(1, 1, 1); unitBox.translate(0, 0.5, 0);
    const unitRoof = new THREE.ConeGeometry(0.75, 1, 4); unitRoof.rotateY(Math.PI / 4); unitRoof.translate(0, 0.5, 0);
    const unitTrunk = new THREE.CylinderGeometry(0.12, 0.16, 1, 6); unitTrunk.translate(0, 0.5, 0);
    const unitCrown = new THREE.ConeGeometry(0.5, 1, 7); unitCrown.translate(0, 0.5, 0);
    const blockMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const hangarMat = new THREE.MeshLambertMaterial({ color: 0x8a97a8 });
    const houseMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0xa0522d });
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
    const crownMat = new THREE.MeshLambertMaterial({ color: 0x2f8a4c });
    const imBlock = new THREE.InstancedMesh(unitBox, blockMat, Math.max(1, instKinds.block));
    const imHangar = new THREE.InstancedMesh(unitBox, hangarMat, Math.max(1, instKinds.hangar));
    const imHouse = new THREE.InstancedMesh(unitBox, houseMat, Math.max(1, instKinds.house));
    const imRoof = new THREE.InstancedMesh(unitRoof, roofMat, Math.max(1, instKinds.house));
    const imTrunk = new THREE.InstancedMesh(unitTrunk, trunkMat, Math.max(1, instKinds.tree));
    const imCrown = new THREE.InstancedMesh(unitCrown, crownMat, Math.max(1, instKinds.tree));
    [imBlock, imHangar, imHouse, imRoof, imTrunk, imCrown].forEach(m => { m.count = 0; m.frustumCulled = false; root.add(m); });
    const tmp = new THREE.Object3D();
    const col = new THREE.Color();
    let curHome = false;
    const put = (mesh, x, y, z, sx, sy, sz, color) => {
        if (curHome && DELTA) { const [hx, hz] = hToR3(x, z); tmp.position.set(hx, y, hz); tmp.rotation.set(0, DELTA, 0); }
        else { tmp.position.set(x, y, z); tmp.rotation.set(0, 0, 0); }
        tmp.scale.set(sx, sy, sz); tmp.updateMatrix();
        mesh.setMatrixAt(mesh.count, tmp.matrix);
        if (color) mesh.setColorAt(mesh.count, col.set(color));
        mesh.count++;
    };
    const houseColors = ['#e8d5b0', '#d9a5a0', '#b8c9d9', '#f0e0a0'];
    function buildCity(L) {
        lastL = L;
        [imBlock, imHangar, imHouse, imRoof, imTrunk, imCrown].forEach(m => { m.count = 0; });
        scenery.forEach(b => {
            curHome = !!b.home;
            const depth = 1.2 + random(b.n + 17) * 1.6;
            const lx = b.lateral + Math.sign(b.lateral || 1) * (K - 1) * (b.w || 1) / 2; // grow away from the runway
            if (b.kind === 'block') put(imBlock, lx, 0, -b.way, b.w * K, b.h * K, depth * K, L.houses[Math.abs(Math.floor(b.n)) % 2]);
            else if (b.kind === 'hangar') put(imHangar, lx, 0, -b.way, b.w * K, b.h * 0.8 * K, depth * 1.8 * K);
            else if (b.kind === 'house') {
                put(imHouse, lx, 0, -b.way, b.w * K, b.h * 0.62 * K, b.w * K, houseColors[Math.abs(Math.floor(b.n)) % 4]);
                put(imRoof, lx, b.h * 0.62 * K, -b.way, b.w * 1.15 * K, b.h * 0.38 * K, b.w * 1.15 * K, random(b.n + 3) > 0.5 ? '#a0522d' : '#7a3b2e');
            } else if (b.kind === 'tree') {
                put(imTrunk, lx, 0, -b.way, K, b.h * 0.45 * K, K);
                put(imCrown, lx, b.h * 0.3 * K, -b.way, b.w * 0.9 * K, b.h * 0.8 * K, b.w * 0.9 * K, L.dark ? '#1f5a35' : '#2f8a4c');
            }
        });
        [imBlock, imHangar, imHouse, imRoof, imTrunk, imCrown].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    }

    // Berge und Wolken
    const hills = new THREE.Group();
    for (let i = 0; i < 40; i++) {
        const side = i % 2 ? 1 : -1;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(16 + random(i) * 20, 14 + random(i + 3) * 22, 6), new THREE.MeshLambertMaterial({ color: 0x7fa7c9, flatShading: true }));
        cone.position.set(side * (95 + random(i + 8) * 80), 6, -(random(i + 11) * (LENGTH + 260) - 100));
        hills.add(cone);
    }
    root.add(hills);
    const clouds = new THREE.Group();
    for (let i = 0; i < 26; i++) {
        const c = new THREE.Group();
        for (let k = 0; k < 4; k++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + random(i * 5 + k) * 1.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
            puff.position.set(k * 1.8 - 3, random(i + k) * 0.6, random(i + k + 9) * 1.5);
            puff.scale.y = 0.55;
            c.add(puff);
        }
        c.position.set((random(i + 21) - 0.5) * 110, 8 + random(i + 30) * 10, -(random(i + 40) * (LENGTH + 100) - 30));
        clouds.add(c);
    }
    root.add(clouds);

    // Himmelskuppel mit Farbverlauf, Sterne, Sonne oder Mond
    const skyGeo = new THREE.SphereGeometry(560, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true, fog: false, depthWrite: false });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    sky.renderOrder = -10;
    scene.add(sky);
    const starPts = (() => {
        const pos = [];
        for (let i = 0; i < 500; i++) {
            const a = random(i) * Math.PI * 2, e = Math.acos(1 - random(i + 700) * 1.0);
            pos.push(Math.sin(e) * Math.cos(a) * 520, Math.cos(e) * 520, Math.sin(e) * Math.sin(a) * 520);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
        p.renderOrder = -9;
        return p;
    })();
    scene.add(starPts);
    const sunBall = new THREE.Mesh(new THREE.SphereGeometry(26, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe066, fog: false }));
    scene.add(sunBall);
    const moonShade = new THREE.Mesh(new THREE.SphereGeometry(24, 20, 14), new THREE.MeshBasicMaterial({ color: 0x050b20, fog: false }));
    moonShade.position.set(-9, 6, 0);
    sunBall.add(moonShade);

    // ---------- Dinge, die sich bewegen ----------
    const player = makePlane('jet', 'standard|');
    root.add(player.group);
    let playerKey = '';
    let playerPaint = '';
    function setPlayer(kind, paint, scale) {
        if (playerKey === kind + paint) return;
        playerKey = kind + paint;
        root.remove(player.group);
        const p = makePlane(kind, paint);
        p.group.scale.setScalar(scale);
        root.add(p.group);
        player.group = p.group; player.parts = p.parts;
        const bb = new THREE.Box3().setFromObject(p.group);
        player.nose = Math.max(0.5, -bb.min.z);
    }
    const ambientObjs = new Map();
    const vehicles = new Map();
    const smokeSprites = [];
    for (let i = 0; i < 8; i++) { const s = emoji('💨', 1.6); s.visible = false; s.material.color = new THREE.Color(0x2d3748); root.add(s); smokeSprites.push(s); }
    const boom = emoji('💥', 4); boom.visible = false; root.add(boom);
    const warnSprite = emoji('⚠️', 1.4); warnSprite.visible = false; root.add(warnSprite);
    const trafficPlane = makePlane('jet', window.flightColors.camo);
    trafficPlane.group.visible = false;
    root.add(trafficPlane.group);
    const people = [];
    for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.18, 3, 6), mat(['#f56565', '#4299e1', '#ecc94b', '#48bb78'][i % 4])); p.visible = false; root.add(p); people.push(p); }
    const slides = [0, 1].map(() => { const s = box(0.7, 0.05, 2.2, mat('#dd6b20')); s.visible = false; root.add(s); return s; });
        // the fire truck is the same simple emoji as in the old 2D game
    const truckCanvas = document.createElement('canvas'); truckCanvas.width = truckCanvas.height = 128;
    const tctx = truckCanvas.getContext('2d'); tctx.font = '100px serif'; tctx.textAlign = 'center'; tctx.textBaseline = 'middle'; tctx.fillText('🚒', 64, 70);
    const truck = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(truckCanvas), transparent: true })); truck.scale.set(3.2, 3.2, 1); truck.visible = false; root.add(truck);
    const truckLight = { visible: true };

    // Fahrzeuge am Gate: Tankwagen, Gepäck, Catering, Schlepper, Personal
    function vehicle(kind) {
        const g = new THREE.Group();
        if (kind === 'fuel') { const b = box(0.8, 0.5, 1.5, mat('#f7fafc')); b.position.y = 0.4; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.2, 14), mat('#e53e3e')); t.rotation.x = Math.PI / 2; t.position.set(0, 0.85, 0.1); g.add(b, t); }
        if (kind === 'bag') { const b = box(0.6, 0.35, 0.9, mat('#ecc94b')); b.position.y = 0.3; const c = box(0.7, 0.3, 1.2, mat('#4a5568')); c.position.set(0, 0.28, 1.2); const l = box(0.3, 0.2, 0.3, mat('#2b6cb0')); l.position.set(0, 0.55, 1.2); g.add(b, c, l); }
        if (kind === 'cater') { const b = box(0.9, 0.7, 1.5, mat('#e2e8f0')); b.position.y = 0.6; const t = box(0.95, 0.5, 0.9, mat('#a0aec0')); t.position.set(0, 1.2, 0.2); g.add(b, t); }
        if (kind === 'tug') { const b = box(0.7, 0.4, 1.1, mat('#ed8936')); b.position.y = 0.3; const c = box(0.5, 0.35, 0.5, mat('#2d3748')); c.position.set(0, 0.65, -0.1); g.add(b, c); }
        if (kind === 'man') { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.4, 3, 8), mat('#f6ad55')); m.position.y = 0.4; g.add(m); }
        root.add(g);
        return g;
    }
    function vehicleAt(key, kind, lat, way, yaw, home) {
        let v = vehicles.get(key);
        if (!v) { v = vehicle(kind); vehicles.set(key, v); }
        const par = home ? homeG : root; if (v.parent !== par) par.add(v);
        v.visible = true;
        place(v, lat, 0, way);
        v.rotation.y = yaw || 0;
        v.userData.seen = true;
    }

    // ---------- Sammelobjekte ----------
    let starObjs = [], tankObjs = [], stormObjs = [];
    function clearList(list) { list.forEach(o => root.remove(o.obj)); list.length = 0; }
    function setCollectibles(stars, tanks, storms) {
        clearList(starObjs); clearList(tankObjs); clearList(stormObjs);
        stars.forEach(s => { const o = emoji('⭐', 1.5); root.add(o); starObjs.push({ s, obj: o }); });
        tanks.forEach(s => { const o = emoji('⛽', 1.6); root.add(o); tankObjs.push({ s, obj: o }); });
        storms.forEach(s => {
            const gr = new THREE.Group();
            [[0, 0, 0, 1.2], [-1, -0.2, 0.2, 0.9], [1, -0.1, 0.1, 1]].forEach(([x, y, z, r]) => {
                const c = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshLambertMaterial({ color: 0x4a2f7a }));
                c.position.set(x, y, z);
                gr.add(c);
            });
            const bolt = emoji('⚡', 1.6); bolt.position.set(0, -1.6, 0.8); gr.add(bolt);
            gr.userData.bolt = bolt;
            root.add(gr);
            stormObjs.push({ s, obj: gr });
        });
    }

    // ---------- Stufe (Tag, Abend, Nacht) ----------
    let lookKey = '';
    function setLook(L, key) {
        if (lookKey === key) return;
        lookKey = key;
        const dark = key !== 'day';
        const c = h => new THREE.Color(h);
        scene.fog = new THREE.Fog(c(L.sky[1]), 50, 230);
        scene.background = c(L.sky[1]);
        groundMat.color.set(L.ground);
        hemi.color.set(key === 'day' ? 0xffffff : key === 'dusk' ? 0xffc9a0 : 0x6677aa);
        hemi.groundColor.set(key === 'day' ? 0x557755 : key === 'dusk' ? 0x553355 : 0x112211);
        hemi.intensity = key === 'day' ? 0.68 : key === 'dusk' ? 0.55 : 0.4;
        sun.color.set(key === 'day' ? 0xffffff : key === 'dusk' ? 0xff9a55 : 0x8899cc);
        sun.intensity = key === 'day' ? 0.55 : key === 'dusk' ? 0.55 : 0.3;
        // Himmel-Farbverlauf
        const pos = skyGeo.attributes.position, colors = [];
        const top = c(L.sky[0]), low = c(L.sky[1]);
        for (let i = 0; i < pos.count; i++) {
            const t = Math.max(0, Math.min(1, pos.getY(i) / 560));
            const m = low.clone().lerp(top, Math.pow(t, 0.6));
            colors.push(m.r, m.g, m.b);
        }
        skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        starPts.visible = key === 'night';
        sunBall.material.color.set(L.sun);
        moonShade.visible = key === 'night';
        runwayLights.forEach(l => { l.visible = false; }); // the new point lights (airLights) replace the old balls
        lightMats.forEach(m => { m.opacity = dark ? 1 : 0.8; });
        hills.children.forEach(h => h.material.color.set(L.hill));
        clouds.children.forEach(cl => cl.children.forEach(p => { p.material.color.set(L.cloud); p.material.opacity = Math.min(0.9, L.cloudAlpha + 0.3); }));
        const wt = windowTex(dark);
        [blockMat, houseMat].forEach(m => { m.map = wt; m.emissiveMap = dark ? wt : null; m.emissive = new THREE.Color(dark ? 0xffffff : 0x000000); m.needsUpdate = true; });
        hangarMat.color.set(dark ? 0x4a5568 : 0x8a97a8);
        buildCity({ houses: L.houses, dark });
    }

    // ---------- das Cockpit: Armaturenbrett mit Bildschirmen, Schaltern, Lampen, Schubhebeln ----------
    // das Cockpit wird in einem eigenen Durchgang über die Welt gezeichnet, damit der Boden es nicht verdeckt
    const cockpitScene = new THREE.Scene();
    const cockCam = new THREE.PerspectiveCamera(66, 1, 0.05, 20);
    const cockpit = new THREE.Group();
    cockpitScene.add(cockpit);
    cockpitScene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const camLight = new THREE.PointLight(0xffffff, 0.5, 8);
    camLight.position.set(0, 0.6, 0.3);
    cockpitScene.add(camLight);
    const plastic = new THREE.MeshLambertMaterial({ color: 0x2b323c });
    const plasticDark = new THREE.MeshLambertMaterial({ color: 0x1a1f26 });
    const panel = new THREE.Group();
    panel.position.set(0, -0.6, -1.15);
    panel.rotation.x = -0.5;
    panel.scale.setScalar(0.85);
    cockpit.add(panel);
    const base = box(2.6, 0.9, 0.06, plastic);
    base.position.set(0, 0, -0.03);
    panel.add(base);
    const shield = box(2.8, 0.06, 0.4, plasticDark);
    shield.position.set(0, 0.47, 0.06);
    panel.add(shield);
    // Fensterrahmen und Dachfeld
    [-1.25, 1.25].forEach(x => { const p = box(0.26, 1.9, 0.12, plasticDark); p.position.set(x * 1.1, 0.1, -1.1); p.rotation.z = x < 0 ? -0.12 : 0.12; cockpit.add(p); });
    const roofPanel = box(3.4, 0.3, 0.2, plasticDark);
    roofPanel.position.set(0, 0.72, -1.0);
    cockpit.add(roofPanel);
    for (let i = 0; i < 12; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x55ff88 : 0xffb020 }));
        dot.position.set(-0.7 + i * 0.13, 0.6, -0.89);
        cockpit.add(dot);
    }

    // Bildschirme: eine Leinwand pro Bildschirm, wird jedes Bild neu gemalt
    function screen(x, y, w, h, px, py, name, shared) {
        const c = shared ? shared.c : document.createElement('canvas');
        c.width = px; c.height = py;
        const tex = shared ? shared.tex : new THREE.CanvasTexture(c);
        const bezel = box(w + 0.03, h + 0.03, 0.03, plasticDark);
        bezel.position.set(x, y, 0.01);
        panel.add(bezel);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
        m.position.set(x, y, 0.03);
        panel.add(m);
        const label = labelPlate(name, x, y - h / 2 - 0.03, w);
        return { ctx: c.getContext('2d'), tex, c, w: px, h: py, label };
    }
    function labelPlate(text, x, y, w) {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 32;
        const g = c.getContext('2d');
        g.fillStyle = 'rgba(0,0,0,0)';
        g.clearRect(0, 0, 256, 32);
        g.fillStyle = '#9ae6b4';
        g.font = 'bold 22px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(text, 128, 17);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w, 0.5), Math.min(w, 0.5) / 8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
        m.position.set(x, y, 0.025);
        panel.add(m);
        return m;
    }
    // two pilots: every instrument is doubled (captain on the left, first officer on the right), the systems screen is in the middle
    const pfd = screen(-0.98, 0.14, 0.44, 0.44, 256, 256, 'PFD');
    const nd = screen(-0.5, 0.14, 0.44, 0.44, 256, 256, 'RADAR');
    const ecam = screen(0, 0.14, 0.36, 0.44, 205, 256, 'SYSTEMS');
    screen(0.5, 0.14, 0.44, 0.44, 256, 256, 'RADAR', nd);
    screen(0.98, 0.14, 0.44, 0.44, 256, 256, 'PFD', pfd);
    const atcScr = screen(0, 0.4, 1.35, 0.09, 512, 40, '');
    atcScr.label.visible = false;

    // Schalter (Kippschalter), Lampen, Beschriftungen
    const toggles = [], lamps = [];
    const switchNames = ['PUMP', 'LIGHT', 'ENG 1', 'ENG 2', 'AUTO', 'FIRE'];
    const plate = box(0.42, 0.3, 0.02, plasticDark);
    plate.position.set(0, -0.31, 0.02);
    panel.add(plate);
    switchNames.forEach((name, i) => {
        const x = -0.13 + (i % 3) * 0.13, y = -0.26 - Math.floor(i / 3) * 0.12;
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.03, 10), new THREE.MeshLambertMaterial({ color: 0x555d68 }));
        sock.rotation.x = Math.PI / 2;
        sock.position.set(x, y, 0.045);
        panel.add(sock);
        const arm = new THREE.Group();
        arm.position.set(x, y, 0.05);
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.075, 8), new THREE.MeshLambertMaterial({ color: 0xd8dde3 }));
        stick.position.y = 0.036;
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe53e3e }));
        knob.position.y = 0.078;
        arm.add(stick, knob);
        panel.add(arm);
        toggles.push({ arm, knob });
        labelPlate(name, x, y - 0.055, 0.12);
    });
    const lampDefs = [['FIRE', 0xff3030], ['FUEL', 0xffb020], ['GEAR', 0x3bff6b], ['AP', 0x4aa8ff], ['WARN', 0xffb020]];
    lampDefs.forEach(([name, color], i) => {
        const x = -0.4 + i * 0.2, y = -0.12;
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0x222831 }));
        l.position.set(x, y, 0.05);
        panel.add(l);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16), plasticDark);
        ring.position.set(x, y, 0.045);
        panel.add(ring);
        labelPlate(name, x, y - 0.065, 0.14);
        lamps.push({ mesh: l, on: color });
    });
    // Schubhebel (vorn rechts) und Steuerknüppel (vorn links)
    const pedestal = box(0.42, 0.1, 0.5, plastic);
    pedestal.position.set(0, -0.72, -0.85);
    pedestal.scale.x = 1.35;
    cockpit.add(pedestal);
    const levers = [-0.06, 0.06].map(dx => {
        const pivot = new THREE.Group();
        pivot.position.set(dx, -0.66, -0.8);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), new THREE.MeshLambertMaterial({ color: 0xd8dde3 }));
        bar.position.y = 0.15;
        const knob = box(0.07, 0.06, 0.07, new THREE.MeshLambertMaterial({ color: 0x1a1f26 }));
        knob.position.y = 0.31;
        pivot.add(bar, knob);
        cockpit.add(pivot);
        return pivot;
    });
    const stickBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.07, 12), plasticDark);
    stickBase.position.set(-0.8, -0.7, -0.8);
    cockpit.add(stickBase);
    const stick = new THREE.Group();
    stick.position.set(-0.8, -0.66, -0.8);
    const sBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.24, 10), plasticDark);
    sBar.position.y = 0.12;
    const sGrip = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.08, 4, 8), plastic);
    sGrip.position.y = 0.27;
    stick.add(sBar, sGrip);
    cockpit.add(stick);
    // ---- zwei Piloten: Kapitän links, Co-Pilot rechts; man sitzt auf einem der beiden Sitze ----
    const SEAT_X = { captain: -0.38, copilot: 0.38 };
    const stick2 = new THREE.Group();
    stick2.position.set(0.8, -0.66, -0.8);
    stick2.add(sBar.clone(), sGrip.clone());
    const stickBase2 = stickBase.clone();
    stickBase2.position.set(0.8, -0.7, -0.8);
    cockpit.add(stickBase2, stick2);
    const matShirt = new THREE.MeshLambertMaterial({ color: 0xf2f4f7 });
    const matNavy = new THREE.MeshLambertMaterial({ color: 0x14213d });
    const matSkin = new THREE.MeshLambertMaterial({ color: 0xe0a982 });
    const matGold = new THREE.MeshBasicMaterial({ color: 0xf5c542 });
    const matSeat = new THREE.MeshLambertMaterial({ color: 0x3a3f48 });
    // eine Strecke zwischen zwei Punkten (Arm)
    function limb(a, b, r, m) {
        const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
        const len = va.distanceTo(vb);
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), m);
        mesh.position.copy(va).add(vb).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
        return mesh;
    }
    function makePilot(seatX, stripes, stickX) {
        const g = new THREE.Group();
        g.position.set(seatX, 0, -0.4);
        // Sitz
        const back = box(0.5, 0.8, 0.12, matSeat); back.position.set(0, -0.35, 0.38); g.add(back);
        const head = box(0.2, 0.12, 0.1, matSeat); head.position.set(0, 0.15, 0.4); g.add(head);
        const cushion = box(0.5, 0.1, 0.5, matSeat); cushion.position.set(0, -0.78, 0.1); g.add(cushion);
        // Oberkörper in weißem Hemd mit Krawatte
        const torso = box(0.44, 0.52, 0.24, matShirt); torso.position.set(0, -0.42, 0.12); g.add(torso);
        const tie = box(0.05, 0.3, 0.02, matNavy); tie.position.set(0, -0.36, -0.01); g.add(tie);
        // Streifen auf den Schulterklappen: Kapitän 4, Co-Pilot 3
        [-1, 1].forEach(side => {
            const strap = box(0.12, 0.02, 0.14, matNavy); strap.position.set(side * 0.18, -0.15, 0.12); g.add(strap);
            for (let i = 0; i < stripes; i++) { const bar = box(0.12, 0.012, 0.015, matGold); bar.position.set(side * 0.18, -0.135, 0.07 + i * 0.03); g.add(bar); }
        });
        // Kopf mit Mütze und Kopfhörer
        const headG = new THREE.Group();
        headG.position.set(0, -0.0, 0.12);
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), matSkin); headG.add(skull);
        const nose = box(0.03, 0.04, 0.04, matSkin); nose.position.set(0, -0.01, -0.12); headG.add(nose);
        [-0.04, 0.04].forEach(x => { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), matNavy); eye.position.set(x, 0.02, -0.105); headG.add(eye); });
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.06, 16), matNavy); cap.position.y = 0.09; headG.add(cap);
        const brim = box(0.2, 0.012, 0.09, matNavy); brim.position.set(0, 0.065, -0.13); headG.add(brim);
        const badge = box(0.04, 0.03, 0.01, matGold); badge.position.set(0, 0.095, -0.127); headG.add(badge);
        [-1, 1].forEach(side => { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), plasticDark); ear.position.set(side * 0.115, 0.0, 0.01); headG.add(ear); });
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 6, 16, Math.PI), plasticDark); band.rotation.set(0, 0, 0); band.position.y = 0.03; headG.add(band);
        g.add(headG);
        // beide Arme: einer am Steuerknüppel, der andere am Knie
        const sx = stickX - seatX;
        const shoulderX = Math.sign(sx) * 0.24;
        g.add(limb([shoulderX, -0.25, 0.12], [shoulderX + sx * 0.3, -0.45, -0.25], 0.045, matShirt));
        g.add(limb([shoulderX + sx * 0.3, -0.45, -0.25], [sx, -0.35, -0.42], 0.04, matShirt));
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), matSkin); hand.position.set(sx, -0.34, -0.43); g.add(hand);
        const other = -shoulderX;
        g.add(limb([other, -0.25, 0.12], [other * 1.1, -0.55, -0.1], 0.045, matShirt));
        g.userData.head = headG;
        return g;
    }
    const pilotCaptain = makePilot(SEAT_X.captain, 4, -0.8);
    const pilotCopilot = makePilot(SEAT_X.copilot, 3, 0.8);
    cockpit.add(pilotCaptain, pilotCopilot);
    // eigene Arme: man sieht seine Hand am eigenen Knüppel
    const myArm = new THREE.Group();
    cockpit.add(myArm);
    let myArmSeat = '';
    function placeMyArm(rank) {
        if (myArmSeat === rank) return;
        myArmSeat = rank;
        myArm.clear();
        const sx = rank === 'captain' ? -0.8 : 0.8;
        const sg = rank === 'captain' ? 1 : -1;
        myArm.add(limb([sx + 0.2 * sg, -0.95, 0.35], [sx + 0.06 * sg, -0.55, -0.5], 0.05, matShirt));
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), matSkin);
        hand.position.set(sx, -0.38, -0.7);
        myArm.add(hand);
        const cuff = limb([sx + 0.07 * sg, -0.52, -0.55], [sx + 0.03 * sg, -0.44, -0.65], 0.056, matGold);
        myArm.add(cuff);
    }
    let glanceNow = 0;

    // ---- mehr Details: Frontplatte, Autopilot-Feld, Zusatzinstrumente, Hebel, Dach, Armlehnen ----
    const panelTex = canvasTexture(1024, 512, (x, w, h) => {
        const g2 = x.createLinearGradient(0, 0, 0, h);
        g2.addColorStop(0, '#39414d'); g2.addColorStop(1, '#232930');
        x.fillStyle = g2; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.04) + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1); }
        x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 3;
        [-0.67, -0.17, 0.3, 0.74].forEach(px => { const X = (px + 1.3) / 2.6 * w; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); });
        x.fillStyle = '#9aa3ad';
        [-0.67, -0.17, 0.3, 0.74].forEach(px => [28, h - 28].forEach(py => { const X = (px + 1.3) / 2.6 * w; [-10, 10].forEach(dx => { x.beginPath(); x.arc(X + dx, py, 4, 0, 7); x.fill(); x.fillStyle = '#4a525c'; x.fillRect(X + dx - 3, py - 0.6, 6, 1.2); x.fillStyle = '#9aa3ad'; }); }));
    }, 1, 1);
    base.material = new THREE.MeshLambertMaterial({ map: panelTex });

    // Glasspiegelung über den Bildschirmen
    const glareTex = canvasTexture(64, 64, (x, w, h) => {
        const gr = x.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.08)');
        x.fillStyle = gr; x.fillRect(0, 0, w, h);
    });
    [[-0.42, 0.14, 0.44, 0.44], [0.07, 0.14, 0.44, 0.44], [0.52, 0.14, 0.36, 0.44]].forEach(([x, y, w, h]) => {
        const gl2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, depthWrite: false }));
        gl2.position.set(x, y, 0.04);
        panel.add(gl2);
    });

    // Autopilot-Feld (MCP) auf dem Blendschutz
    const mcpBody = box(1.25, 0.12, 0.06, plasticDark);
    mcpBody.position.set(0, 0.54, 0.16);
    mcpBody.rotation.x = 0.35;
    panel.add(mcpBody);
    const mcpC = document.createElement('canvas'); mcpC.width = 512; mcpC.height = 64;
    const mcpTex = new THREE.CanvasTexture(mcpC);
    const mcpFace = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.105), new THREE.MeshBasicMaterial({ map: mcpTex }));
    mcpFace.position.set(0, 0.545, 0.2);
    mcpFace.rotation.x = 0.35;
    panel.add(mcpFace);
    const mcpButton = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x333b45 }));
    mcpButton.position.set(0.5, 0.515, 0.215);
    mcpButton.rotation.x = 0.35;
    panel.add(mcpButton);
    [-0.4, 0, 0.4].forEach(x => {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xaab2bb }));
        knob.rotation.x = Math.PI / 2 - 0.35;
        knob.position.set(x, 0.49, 0.22);
        panel.add(knob);
    });

    // Zusatzinstrumente rechts: Geschwindigkeit und Stoppuhr
    function roundGauge(x, y, r, title) {
        const c = document.createElement('canvas'); c.width = c.height = 128;
        const tex = new THREE.CanvasTexture(c);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.013, 8, 28), new THREE.MeshLambertMaterial({ color: 0x8a939e }));
        ring.position.set(x, y, 0.04);
        panel.add(ring);
        const face = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ map: tex }));
        face.position.set(x, y, 0.035);
        panel.add(face);
        const gl2 = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, depthWrite: false }));
        gl2.position.set(x, y, 0.045);
        panel.add(gl2);
        labelPlate(title, x, y - r - 0.04, 0.2);
        return { ctx: c.getContext('2d'), tex };
    }
    const gSpeed = roundGauge(-0.98, -0.22, 0.11, 'KM/H');
    const gSpeed2 = roundGauge(0.98, -0.22, 0.11, 'KM/H');
    const gClock = { ctx: document.createElement('canvas').getContext('2d'), tex: { needsUpdate: false } };
    function dial2(c, frac, label, ticks) {
        c.fillStyle = '#080b10'; c.fillRect(0, 0, 128, 128);
        c.strokeStyle = '#fff'; c.lineWidth = 2;
        for (let i = 0; i <= ticks; i++) { const a = rad(135 + 270 * i / ticks); c.beginPath(); c.moveTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); c.lineTo(64 + Math.cos(a) * (i % 2 ? 58 : 48), 64 + Math.sin(a) * (i % 2 ? 58 : 48)); c.stroke(); }
        c.fillStyle = '#9ae6b4'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText(label, 64, 96);
        const a = rad(135 + 270 * Math.max(0, Math.min(1, frac)));
        c.strokeStyle = '#ffb020'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.stroke();
        c.fillStyle = '#ddd'; c.beginPath(); c.arc(64, 64, 5, 0, 7); c.fill();
    }
    // Hebel: Klappen und Fahrwerk neben den Schubhebeln
    const makeLever = (x, color, round) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, -0.66, -0.8);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), new THREE.MeshLambertMaterial({ color: 0xd8dde3 }));
        bar.position.y = 0.11;
        const knob = round ? new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshLambertMaterial({ color })) : box(0.08, 0.04, 0.05, new THREE.MeshLambertMaterial({ color }));
        knob.position.y = 0.23;
        pivot.add(bar, knob);
        cockpit.add(pivot);
        return pivot;
    };
    const flapsLever = makeLever(0.7, 0x2b6cb0, false);
    const gearLever = makeLever(0.84, 0xe5e5e5, true);
    // Armlehnen, Seitenpulte, Scheibenwischer
    [-1, 1].forEach(side => {
        const arm = box(0.28, 0.12, 0.6, plasticDark);
        arm.position.set(side * 1.0, -0.74, -0.4);
        cockpit.add(arm);
    });
    // Dach: viele kleine Kippschalter
    for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) {
        const t = box(0.012, 0.02, 0.012, new THREE.MeshLambertMaterial({ color: (i + r) % 3 ? 0xd8dde3 : 0xe5e5e5 }));
        t.position.set(-0.95 + i * 0.112, 0.6 - r * 0.03, -0.89);
        t.rotation.x = (i * 7 + r) % 3 ? 0.5 : -0.5;
        cockpit.add(t);
    }
    // Cockpit-Raum: Boden, Dach, Seitenwände mit Seitenfenstern und Rückwand mit Tür
    {
        const wallMat = new THREE.MeshLambertMaterial({ color: 0x8c96a2 });
        const roofMat2 = new THREE.MeshLambertMaterial({ color: 0x76808c });
        const floorMat = new THREE.MeshLambertMaterial({ color: 0x2a3038 });
        const trimMat = new THREE.MeshLambertMaterial({ color: 0x4a525c });
        const X = 1.6, Y0 = -0.95, Y1 = 0.88, Z0 = -1.15, Z1 = 1.5;
        const part = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); cockpit.add(b); return b; };
        // Boden mit Teppich und Dach
        part(X * 2, 0.04, Z1 - Z0, 0, Y0, (Z0 + Z1) / 2, floorMat);
        part(X * 2, 0.06, Z1 - Z0 + 0.1, 0, Y1, (Z0 + Z1) / 2 + 0.05, roofMat2);
        part(0.5, 0.05, Z1 - Z0, 0, Y1 - 0.05, (Z0 + Z1) / 2, trimMat); // Mittelkonsole im Dach
        [-1, 1].forEach(side => {
            const x = side * X;
            // Seitenwand mit einem Fenster (y 0.05..0.62, z -0.95..-0.05)
            const ZW = -0.15, wl = Z1 - ZW, wc = (ZW + Z1) / 2; // die ebene Wand beginnt hinter dem schrägen Seitenfenster
            part(0.05, 0.05 - Y0, wl, x, (Y0 + 0.05) / 2, wc, wallMat);          // unten
            part(0.05, Y1 - 0.62, wl, x, (0.62 + Y1) / 2, wc, wallMat);          // oben
            // zwei Fenster in jeder Seitenwand: vorn (z -0.95..-0.05) und hinten (z 0.12..0.55)
            part(0.05, 0.57, 0.27, x, 0.335, -0.015, wallMat);                                  // Steg zwischen den Fenstern
            part(0.05, 0.57, Z1 - 0.55, x, 0.335, (0.55 + Z1) / 2, wallMat);                    // hinter dem zweiten Fenster
            part(0.07, 0.04, 0.47, x - side * 0.01, 0.05, 0.335, trimMat);                       // Rahmen des zweiten Fensters
            part(0.07, 0.04, 0.47, x - side * 0.01, 0.62, 0.335, trimMat);
            [0.12, 0.55].forEach(z => part(0.07, 0.6, 0.04, x - side * 0.01, 0.335, z, trimMat)); // senkrechte Rahmen
            // Glas: leicht blau, man sieht hindurch
            [[0.335, 0.43]].forEach(([z, d]) => {
                const glass = new THREE.Mesh(new THREE.PlaneGeometry(d, 0.57), new THREE.MeshBasicMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }));
                glass.position.set(x, 0.335, z);
                glass.rotation.y = Math.PI / 2;
                cockpit.add(glass);
                // ein heller Streifen als Spiegelung
                const shine = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.12, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
                shine.position.set(x - side * 0.005, 0.34, z - d * 0.2);
                shine.rotation.set(0, Math.PI / 2, 0.35);
                cockpit.add(shine);
            });
            // wie im echten Flugzeug: die Wand neben den Piloten ist schräg nach vorn zur Frontscheibe, mit einem
            // trapezförmigen Schiebefenster (Rahmen, Griff, Dichtung) direkt neben dem Piloten
            {
                const XF = 1.3;
                const dirX = -side * (X - XF), dirZ = Z0 - ZW, L = Math.hypot(dirX, dirZ);
                const th = Math.atan2(-dirZ, dirX);
                const inward = Math.sin(th) * (-side) > 0 ? 1 : -1;  // welche Seite des Panels zum Piloten zeigt
                const grp = new THREE.Group();
                grp.position.set(x, 0, ZW);
                grp.rotation.y = th;
                cockpit.add(grp);
                const hole = [[0.1, 0.0], [L - 0.06, 0.02], [L - 0.06, 0.46], [0.1, 0.62]]; // das Fenster: vorn niedriger als hinten
                const ring = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([u, v]) => [cx + (u - cx) * k, cy + (v - cy) * k]); };
                const shapeOf = (pts, holePts) => {
                    const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
                    if (holePts) sh.holes.push(new THREE.Path(holePts.map(([u, v]) => new THREE.Vector2(u, v))));
                    return sh;
                };
                const mk = (shape, mat, off) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat); m.position.z = inward * off; grp.add(m); return m; };
                // Wand mit Loch
                mk(shapeOf([[0, Y0], [L, Y0], [L, Y1], [0, Y1]], hole), new THREE.MeshLambertMaterial({ color: 0x8c96a2, side: THREE.DoubleSide }), 0);
                // Rahmen (breiter als das Loch) und Gummidichtung
                mk(shapeOf(ring(hole, 1.12), hole), new THREE.MeshLambertMaterial({ color: 0x3b434d, side: THREE.DoubleSide }), 0.012);
                mk(shapeOf(ring(hole, 1.03), hole), new THREE.MeshLambertMaterial({ color: 0x15191f, side: THREE.DoubleSide }), 0.02);
                // Glas mit leichtem Schimmer
                mk(shapeOf(hole), new THREE.MeshBasicMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), 0.006);
                // Schiebegriff und Verriegelung unten am Fenster
                const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.07, 10), new THREE.MeshLambertMaterial({ color: 0xd8dde3 }));
                knob.rotation.x = Math.PI / 2; knob.position.set(0.3, 0.1, inward * 0.05); grp.add(knob);
                const latch = box(0.12, 0.025, 0.02, new THREE.MeshLambertMaterial({ color: 0xc9d0d8 })); latch.position.set(0.3, 0.1, inward * 0.025); grp.add(latch);
                // Schiene für das Schiebefenster
                const rail = box(L - 0.1, 0.015, 0.02, new THREE.MeshLambertMaterial({ color: 0x4a525c })); rail.position.set(L / 2, 0.66, inward * 0.02); grp.add(rail);
                // Sonnenblende (ein Rollo, halb heruntergezogen am oberen Rand)
                const shade = box(L - 0.35, 0.11, 0.01, new THREE.MeshLambertMaterial({ color: 0x2a3038 })); shade.position.set(L / 2 + 0.05, 0.585, inward * 0.025); grp.add(shade);
            }
        });
        // Rückwand mit Tür
        part(X * 2, Y1 - Y0, 0.05, 0, (Y0 + Y1) / 2, Z1, wallMat);
        part(0.62, 1.5, 0.03, 0, Y0 + 0.77, Z1 - 0.04, trimMat);
        const handle = part(0.08, 0.025, 0.04, 0.2, Y0 + 0.8, Z1 - 0.07, new THREE.MeshLambertMaterial({ color: 0xd8dde3 }));
        handle.name = 'doorHandle';

        // ---- viele Knöpfe: Dachpult (Overhead), Seitenwände und Sicherungen an der Rückwand ----
        const blinkers = [];
        const G = {
            box: new THREE.BoxGeometry(1, 1, 1),
            cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10)
        };
        const M = {
            panel: new THREE.MeshLambertMaterial({ color: 0x3a424d }),
            dark: new THREE.MeshLambertMaterial({ color: 0x15191f }),
            metal: new THREE.MeshLambertMaterial({ color: 0xc9d0d8 }),
            knob: new THREE.MeshLambertMaterial({ color: 0x0f1216 }),
            guard: new THREE.MeshLambertMaterial({ color: 0xd63a3a }),
            breaker: new THREE.MeshLambertMaterial({ color: 0x23282f })
        };
        const lit = {};
        const litMat = color => lit[color] || (lit[color] = new THREE.MeshBasicMaterial({ color }));
        const LAMP_COLORS = [0x3bff6b, 0xffb020, 0x4aa8ff, 0xff4040, 0xffffff];
        const add = (geo, mat, x, y, z, sx, sy, sz, rot) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(x, y, z); m.scale.set(sx, sy, sz);
            if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
            cockpit.add(m); return m;
        };
        const rnd = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };

        // Dachpult über den Piloten: Platten mit Kippschaltern, Drucktasten mit Licht und Drehknöpfen (zeigen nach unten)
        const oy = Y1 - 0.06;
        add(G.box, M.panel, 0, oy, -0.35, 1.5, 0.04, 1.3);
        for (let px = -1; px <= 1; px++) add(G.box, M.dark, px * 0.5, oy - 0.021, -0.35, 0.46, 0.005, 1.22);
        let n = 0;
        for (let row = 0; row < 9; row++) for (let col = 0; col < 12; col++) {
            const x = -0.66 + col * 0.12, z = -0.92 + row * 0.13, y = oy - 0.03;
            const kind = (row + col * 3) % 5;
            n++;
            if (kind === 0 || kind === 3) {
                // Kippschalter
                add(G.cyl, M.dark, x, y + 0.005, z, 0.03, 0.012, 0.03);
                add(G.cyl, M.metal, x, y - 0.02, z + 0.008, 0.01, 0.045, 0.01, [0.45, 0, 0]);
            } else if (kind === 1 || kind === 4) {
                // Drucktaste mit Lampe
                add(G.box, M.dark, x, y + 0.004, z, 0.07, 0.012, 0.05);
                const color = LAMP_COLORS[Math.floor(rnd(n) * LAMP_COLORS.length)];
                const on = rnd(n + 7) > 0.45;
                const lamp = add(G.box, on ? litMat(color) : M.breaker, x, y - 0.006, z, 0.055, 0.012, 0.035);
                if (on && rnd(n + 3) > 0.8) blinkers.push({ m: lamp, on: litMat(color), off: M.breaker, k: 200 + rnd(n) * 600 });
            } else {
                // Drehknopf
                add(G.cyl, M.knob, x, y - 0.012, z, 0.045, 0.03, 0.045);
                add(G.box, M.metal, x, y - 0.03, z, 0.008, 0.004, 0.035, [0, rnd(n) * 3, 0]);
            }
        }
        // Rote Schutzkappen (Feuerknöpfe) vorn am Dachpult
        [-0.3, -0.1, 0.1, 0.3].forEach((x, i) => {
            add(G.box, litMat(0xff3030), x, oy - 0.03, -1.02, 0.1, 0.02, 0.05);
            add(G.box, M.guard, x, oy - 0.05, -1.02, 0.11, 0.01, 0.06);
            if (i % 2 === 0) blinkers.push({ m: cockpit.children[cockpit.children.length - 2], on: litMat(0xff3030), off: M.breaker, k: 700 });
        });

        // Seitenwände: Pulte unter dem Fenster und Felder über dem Fenster
        [-1, 1].forEach(side => {
            const x = side * (X - 0.03);
            add(G.box, M.panel, x, -0.35, 0.4, 0.03, 0.55, 1.1);
            for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) {
                const y = -0.15 - row * 0.12, z = -0.07 + col * 0.13;
                n++;
                const k = (row * 2 + col) % 4;
                const xi = x - side * 0.02;
                if (k === 0) { add(G.cyl, M.knob, xi, y, z, 0.05, 0.03, 0.05, [0, 0, Math.PI / 2]); }
                else if (k === 1) { add(G.cyl, M.metal, xi - side * 0.02, y, z, 0.012, 0.05, 0.012, [0.4, 0, Math.PI / 2]); }
                else {
                    const color = LAMP_COLORS[Math.floor(rnd(n) * LAMP_COLORS.length)];
                    const on = rnd(n + 5) > 0.4;
                    const lamp = add(G.box, on ? litMat(color) : M.breaker, xi, y, z, 0.015, 0.05, 0.07);
                    if (on && rnd(n + 9) > 0.75) blinkers.push({ m: lamp, on: litMat(color), off: M.breaker, k: 300 + rnd(n) * 500 });
                }
            }
            // Funkgerät-Feld mit kleinen Displays über dem Fenster
            add(G.box, M.panel, x, 0.75, 0.3, 0.03, 0.2, 0.9);
            for (let i = 0; i < 4; i++) {
                add(G.box, litMat(0x0b3d1f), x - side * 0.016, 0.78, -0.1 + i * 0.23, 0.005, 0.06, 0.16);
                add(G.box, litMat(0x3bff6b), x - side * 0.019, 0.78, -0.1 + i * 0.23, 0.003, 0.02, 0.12);
                add(G.cyl, M.knob, x - side * 0.03, 0.7, -0.1 + i * 0.23, 0.04, 0.03, 0.04, [0, 0, Math.PI / 2]);
            }
            // Sauerstoffmaske-Kasten und Handgriff
            add(G.box, M.dark, x - side * 0.04, 0.3, 0.95, 0.08, 0.2, 0.25);
            add(G.box, M.metal, x - side * 0.05, 0.12, 0.95, 0.02, 0.03, 0.4);
        });

        // Rückwand: viele Sicherungen (Leistungsschalter)
        add(G.box, M.panel, -0.95, -0.05, Z1 - 0.04, 1.1, 1.3, 0.03);
        add(G.box, M.panel, 0.95, -0.05, Z1 - 0.04, 1.1, 1.3, 0.03);
        [-0.95, 0.95].forEach((cx, side) => {
            for (let r = 0; r < 14; r++) for (let c = 0; c < 12; c++) {
                n++;
                const x = cx - 0.47 + c * 0.085, y = 0.52 - r * 0.085;
                add(G.cyl, rnd(n) > 0.93 ? M.guard : M.breaker, x, y, Z1 - 0.07, 0.035, 0.04, 0.035, [Math.PI / 2, 0, 0]);
            }
        });
        cockpit.userData.blinkers = blinkers;
    }
    cockpit.visible = false;

    const rad = d => d * Math.PI / 180;
    function drawPFD(c, s) {
        const { flight } = s;
        const W = 256, H = 256;
        c.save();
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
        c.beginPath(); c.rect(24, 24, W - 48, H - 48); c.clip();
        c.translate(W / 2, H / 2);
        c.rotate(flight.roll * 1.5);
        const pitchPx = Math.max(-90, Math.min(90, flight.climb * 10 * 160));
        c.translate(0, pitchPx);
        c.fillStyle = '#2f8fd8'; c.fillRect(-300, -300, 600, 300);
        c.fillStyle = '#7a5230'; c.fillRect(-300, 0, 600, 300);
        c.strokeStyle = '#fff'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(-300, 0); c.lineTo(300, 0); c.stroke();
        c.lineWidth = 2; c.font = '14px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center';
        [-2, -1, 1, 2].forEach(k => { const y = -k * 36; c.beginPath(); c.moveTo(-26 - Math.abs(k) * 4, y); c.lineTo(26 + Math.abs(k) * 4, y); c.stroke(); c.fillText(String(Math.abs(k) * 10), 46 + Math.abs(k) * 4, y + 5); });
        c.restore();
        c.save();
        c.strokeStyle = '#ffd43b'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(70, 128); c.lineTo(112, 128); c.lineTo(128, 140); c.lineTo(144, 128); c.lineTo(186, 128); c.stroke();
        c.fillStyle = 'rgba(0,0,0,0.7)';
        c.fillRect(0, 0, 54, H); c.fillRect(W - 54, 0, 54, H); c.fillRect(0, 0, W, 26);
        c.fillStyle = '#0f0'; c.font = 'bold 22px monospace'; c.textAlign = 'center';
        const kmh = Math.round(flight.speed * 850 * s.model.speed);
        c.fillText(String(kmh), 27, 134);
        c.fillText(String(Math.round(flight.alt * 3280.8) * 10), W - 27, 134);
        c.font = 'bold 13px monospace'; c.fillStyle = '#9ae6b4';
        c.fillText('SPEED', 27, 40); c.fillText('ALT ft', W - 27, 40);
        c.fillStyle = '#fff'; c.font = 'bold 16px monospace';
        c.fillText('HDG ' + String(Math.round(((s.route || 270) + (s.yaw || 0) * 57.3 * 1.2 + 359) % 360 + 1)).padStart(3, '0'), W / 2, 18);
        c.fillStyle = flight.ap ? '#6f6' : '#aaa';
        c.fillText(flight.ap ? 'AP ON' : 'AP OFF', W / 2, H - 10);
        if (s.fog && s.ils && s.ils.dist < 90 && s.ils.dist > -30) { // Landehilfe: senkrechter Balken = Mittellinie der Piste
            const dev = Math.max(-1, Math.min(1, -s.ils.lat / 3)); // Piste links => Balken links
            c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(54, 200, W - 108, 22);
            c.strokeStyle = '#fff'; c.lineWidth = 2;
            [-1, -0.5, 0, 0.5, 1].forEach(k => { c.beginPath(); c.arc(W / 2 + k * 60, 211, 3, 0, 7); c.stroke(); });
            c.fillStyle = '#ff4fd8'; c.beginPath(); c.moveTo(W / 2 + dev * 60, 201); c.lineTo(W / 2 + dev * 60 + 7, 211); c.lineTo(W / 2 + dev * 60, 221); c.lineTo(W / 2 + dev * 60 - 7, 211); c.closePath(); c.fill();
            c.fillStyle = '#ff4fd8'; c.font = 'bold 12px monospace'; c.textAlign = 'center';
            c.fillText('ILS RWY ' + s.ils.rwy + '  ' + Math.max(0, Math.round(s.ils.dist * 3)) + ' km', W / 2, 196);
        }
        if (s.alarm) { // roter Balken auf dem Hauptanzeiger
            const on = Math.sin(s.time / 130) > 0;
            c.fillStyle = on ? '#e53e3e' : '#7b1d1d'; c.fillRect(0, 26, W, 30);
            c.fillStyle = '#fff'; c.font = 'bold 22px monospace'; c.textAlign = 'center';
            c.fillText(s.alarm === 'stall' ? 'STALL' : 'OVERSPEED', W / 2, 49);
        }
        if (s.apSet) { c.fillStyle = '#e9d5ff'; c.font = '13px monospace'; c.fillText('SEL ' + s.apSet.alt + ' ft', W - 27, 224); }
        c.restore();
    }
    function drawND(c, s) {
        const { stars, tanks, storms, runways: rw, scenery: sc } = s;
        const flight = s.vpos ? { ...s.flight, lat: s.vpos.lat, way: s.vpos.way, gyaw: s.vpos.gyaw } : s.flight;
        const W = 256, H = 256;
        c.fillStyle = '#04120f'; c.fillRect(0, 0, W, H);
        const px = W / 2, py = H - 36, k = 1.1;
        // the radar turns with the plane: up is always where the nose points
        const hg = flight.gyaw || 0, cg = Math.cos(hg), sg = Math.sin(hg);
        const P = (lat, way) => { const dl = lat - flight.lat, dw = way - flight.way; return [px + (dl * cg + dw * sg) * k, py - (-dl * sg + dw * cg) * k]; };
        c.strokeStyle = '#1c5a45'; c.lineWidth = 1;
        for (let r = 1; r <= 3; r++) { c.beginPath(); c.arc(px, py, r * 60, Math.PI, 0); c.stroke(); }
        c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
        rw.forEach(([a, b, lat = 0], ri) => { const A = ri === 0 && s.hToR ? s.hToR(lat, a) : [lat, a], B = ri === 0 && s.hToR ? s.hToR(lat, b) : [lat, b]; const [x1, y1] = P(A[0], A[1]), [x2, y2] = P(B[0], B[1]); c.strokeStyle = '#8a96a6'; c.lineWidth = 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); });
        const dot = (it, color, r) => { const [x, y] = P(it.lat, it.way); if (y < 0 || y > H || x < 0 || x > W) return; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
        stars.forEach(it => { if (!it.taken) dot(it, '#ffd43b', 4); });
        tanks.forEach(it => { if (!it.taken) dot(it, '#4aa8ff', 4); });
        storms.forEach(it => dot(it, '#b794f4', 7));
        const ph = 0.35 + vh(flight.alt);
        sc.forEach(b => { if (b.kind === 'terminal' || b.kind === 'bridge' || b.h + 0.1 <= ph) return; const bp = b.home && s.hToR ? s.hToR(b.lateral, b.way) : [b.lateral, b.way]; const [x, y] = P(bp[0], bp[1]); if (y < -6 || y > H + 6 || x < -6 || x > W + 6) return; c.fillStyle = 'rgba(229,62,62,0.75)'; c.fillRect(x - 2, y - 2, 4, 4); });
        // airports: name on the map, or at the edge with the direction if far away
        (s.airports || []).forEach(a => {
            let [x, y] = P(a.lat, a.way);
            const out = x < 14 || x > W - 14 || y < 22 || y > H - 8;
            if (out) { const dx = x - px, dy = y - py, f = Math.min(Math.abs((W / 2 - 18) / (dx || 1e-6)), Math.abs((py - 26) / (dy || 1e-6))); x = px + dx * Math.min(1, f); y = py + dy * Math.min(1, f); }
            c.fillStyle = a.main ? '#ffd43b' : '#9ae6b4'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
            c.fillText((out ? '➤ ' : '✈ ') + a.name + ' ' + a.hdg, Math.max(40, Math.min(W - 40, x)), Math.max(30, Math.min(H - 10, y)));
        });
        c.restore();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px, py - 12); c.lineTo(px - 9, py + 8); c.lineTo(px + 9, py + 8); c.closePath(); c.fill();
        c.fillStyle = '#9ae6b4'; c.font = 'bold 14px monospace'; c.textAlign = 'left'; if (s.fog) c.fillText('🌫️ FOG – instruments', 8, 18);
    }
    function drawECAM(c, s) {
        const { flight } = s;
        const W = 205, H = 256;
        c.fillStyle = '#05080f'; c.fillRect(0, 0, W, H);
        c.font = 'bold 15px monospace'; c.textAlign = 'left';
        const row = (y, label, value, color) => { c.fillStyle = '#9ae6b4'; c.fillText(label, 10, y); c.fillStyle = color || '#fff'; c.fillText(value, 90, y); };
        const bar = (y, frac, color) => { c.fillStyle = '#1b2430'; c.fillRect(10, y, W - 20, 12); c.fillStyle = color; c.fillRect(10, y, (W - 20) * Math.max(0, Math.min(1, frac)), 12); };
        row(20, 'FUEL', Math.round(flight.fuel * 100) + ' %', flight.fuel > 0.2 ? '#6f6' : '#f55');
        bar(28, flight.fuel, flight.fuel > 0.4 ? '#48bb78' : flight.fuel > 0.2 ? '#ecc94b' : '#e53e3e');
        row(64, 'ENG 1', Math.round(flight.speed * 100) + ' %', flight.dry ? '#f55' : '#6f6');
        bar(72, flight.dry ? 0 : flight.speed, '#4299e1');
        row(106, 'ENG 2', Math.round(flight.speed * 100) + ' %', flight.dry ? '#f55' : '#6f6');
        bar(114, flight.dry ? 0 : flight.speed, '#4299e1');
        row(148, 'PAX', flight.pax + '  ' + Math.max(0, Math.round(flight.mood)) + '%', flight.mood > 60 ? '#fff' : '#fc8181');
        row(172, 'LEVEL', s.levelName, '#fff');
        const secs = Math.floor(flight.time);
        row(196, 'TIME', Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), '#fff');
        row(220, 'GEAR', flight.gear ? 'DOWN' : 'UP', flight.gear ? '#6f6' : '#aaa');
        const blink = Math.sin(s.time / 150) > 0;
        if (flight.fire && blink) { c.fillStyle = '#e53e3e'; c.fillRect(0, 232, W, 24); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('ENGINE FIRE', W / 2, 250); }
        else if (flight.dry && blink) { c.fillStyle = '#dd6b20'; c.fillRect(0, 232, W, 24); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('FUEL EMPTY', W / 2, 250); }
    }
    function drawATC(c, s) {
        c.fillStyle = '#06101a'; c.fillRect(0, 0, 512, 40);
        c.fillStyle = '#7fd3f7'; c.font = 'bold 16px monospace'; c.textAlign = 'left';
        const text = '🗼 ' + (s.atcText || '');
        const words = text.split(' ');
        let line = '';
        const lines = [];
        words.forEach(w => { if ((line + w).length > 60) { lines.push(line); line = ''; } line += w + ' '; });
        lines.push(line);
        lines.slice(-2).forEach((l, i, a) => c.fillText(l, 8, (a.length === 1 ? 26 : 16 + i * 17)));
    }
    function drawMCP(c, s) {
        const { flight, apSet } = s;
        c.fillStyle = '#10141a'; c.fillRect(0, 0, 512, 64);
        c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#9aa3ad';
        [['HDG', 80], ['ALT', 256], ['SPD', 432]].forEach(([t, x]) => c.fillText(t, x, 14));
        c.font = 'bold 30px monospace'; c.fillStyle = flight.ap ? '#ffb020' : '#7a5a1a';
        c.fillText(apSet ? String(apSet.heading).padStart(3, '0') : '---', 80, 50);
        c.fillText(apSet ? String(apSet.alt) : '----', 256, 50);
        c.fillText(apSet ? String(apSet.speed) : '---', 432, 50);
        c.fillStyle = flight.ap ? '#3bff6b' : '#334';
        c.fillRect(472, 8, 36, 14);
        c.fillStyle = '#000'; c.font = 'bold 11px sans-serif'; c.fillText('AP', 490, 19);
    }
    function updateCockpit(s) {
        const { flight, time, view } = s;
        cockpit.visible = view === 'cockpit';
        if (!cockpit.visible) return;
        (cockpit.userData.blinkers || []).forEach(b => { b.m.material = Math.sin(time / b.k) > 0 ? b.on : b.off; });
        drawPFD(pfd.ctx, s); pfd.tex.needsUpdate = true;
        drawND(nd.ctx, s); nd.tex.needsUpdate = true;
        drawECAM(ecam.ctx, s); ecam.tex.needsUpdate = true;
        drawATC(atcScr.ctx, s); atcScr.tex.needsUpdate = true;
        drawMCP(mcpC.getContext('2d'), s); mcpTex.needsUpdate = true;
        dial2(gSpeed.ctx, flight.speed * s.model.speed / 1.25, 'km/h', 10); gSpeed.tex.needsUpdate = true;
        dial2(gSpeed2.ctx, flight.speed * s.model.speed / 1.25, 'km/h', 10); gSpeed2.tex.needsUpdate = true;
        const secs = flight.time % 60;
        dial2(gClock.ctx, secs / 60, Math.floor(flight.time / 60) + ' min', 12); gClock.tex.needsUpdate = true;
        mcpButton.material.color.set(flight.ap ? 0x3bff6b : 0x333b45);
        gearLever.rotation.x = flight.gear ? 0.35 : -0.35;
        flapsLever.rotation.x = flight.alt < 0.15 ? 0.2 : -0.1;
        cockpit.position.set(Math.sin(time / 37) * 0.0012 * flight.speed + (Math.random() - 0.5) * 0.02 * s.shake, Math.cos(time / 41) * 0.0012 * flight.speed + (Math.random() - 0.5) * 0.02 * s.shake, 0);
        cockpit.position.x -= SEAT_X[s.rank === 'captain' ? 'captain' : 'copilot'];
        const dark = s.lookName !== 'day';
        const sw = [true, dark, !flight.dry, !flight.dry && s.model.engines.length > 1, flight.auto, flight.fire];
        toggles.forEach((t, i) => { t.arm.rotation.x = sw[i] ? -0.5 : 0.5; t.knob.material.color.set(sw[i] ? (i === 5 ? 0xff4040 : 0x48bb78) : 0xe53e3e); });
        const blink = Math.sin(time / 150) > 0;
        const lampOn = [flight.fire && blink, (flight.fuel < 0.2 || flight.dry) && blink, flight.gear, flight.auto || flight.ap, flight.fire || flight.dry || (s.alarm && Math.sin(s.time / 130) > 0)];
        lamps.forEach((l, i) => l.mesh.material.color.set(lampOn[i] ? l.on : 0x222831));
        levers.forEach(l => { l.rotation.x = -(0.1 + flight.speed * 0.8); });
        stick.rotation.set(-flight.climb * 10 * 0.6, 0, -flight.latVel * 0.08);
        stick2.rotation.copy(stick.rotation);
        const rank = s.rank === 'captain' ? 'captain' : 'copilot';
        pilotCaptain.visible = rank !== 'captain';
        pilotCopilot.visible = rank !== 'copilot';
        placeMyArm(rank);
        glanceNow += ((s.glance ? 1 : 0) - glanceNow) * 0.15;
        const ai = rank === 'captain' ? pilotCopilot : pilotCaptain;
        // der Pilot neben dir schaut nach vorn und dreht den Kopf, wenn du ihn ansiehst
        ai.userData.head.rotation.y = (rank === 'captain' ? -1 : 1) * (Math.sin(time / 1300) * 0.12 + glanceNow * 0.9);
        camLight.intensity = s.lookName === 'day' ? 0.4 : 0.9;
    }

    // ---------- ein Bild ----------
    const tmpV = new THREE.Vector3();
    function sizeTo(W, H) {
        if (gl.width !== Math.round(W * renderer.getPixelRatio()) || gl.height !== Math.round(H * renderer.getPixelRatio())) renderer.setSize(W, H, false);
        gl.style.width = '100%'; gl.style.height = '100%';
        camera.aspect = W / H;
    }
    function frame(s) {
        const { flight: flightRaw, view, time, W, H, stars, tanks, storms, ambient, model, plane, paint, L, lookName, shake, stormSee, ramp } = s;
        // while the plane is still in the home frame (taxi, takeoff roll) it is drawn turned like the home airport
        const flight = s.vpos ? { ...flightRaw, lat: s.vpos.lat, way: s.vpos.way, gyaw: s.vpos.gyaw } : flightRaw;
        s.runways = runwayList; s.scenery = scenery;
        sizeTo(W, H);
        setLook(L, lookName);
        if (s.pivot !== undefined) { homePivot.position.z = -s.pivot; homeG.position.z = s.pivot; }
        apprMats.forEach(m => { m.opacity = (time / 90 % 1) < 0.35 ? 1 : 0.3; }); // the approach lights flash in a row
        if (view === 'cabin') { renderCabin(s); return; } // in der Kabine sieht man nur die Kabine
        setPlayer(plane, paint, model.scale);
        const dark = lookName !== 'day';
        const alt = flight.alt;
        const eye = 0.35 + vh(alt);
        if (scene.fog) { scene.fog.near = 50 + eye * 1.5; scene.fog.far = 230 + eye * 4; } // high up you see farther
        const fogF = s.fog ? Math.max(0, Math.min(1, 1 - (flight.alt - 0.3) / 0.2)) : 0; // Nebel und Wolken unter ca. 10000 ft
        if (fogF > 0 && scene.fog) { scene.fog.near = scene.fog.near * (1 - fogF) + 0.1 * fogF; scene.fog.far = scene.fog.far * (1 - fogF) + 2.5 * fogF; }
        const yaw = Math.max(-1, Math.min(1, flight.latVel / 2.6)) * 0.42; // in der Kurve dreht die Nase mit
        s.yaw = yaw;
        const planeY = player.parts.bottom * model.scale * 0.92 + vh(alt);

        // Spieler
        const pg = player.group;
        pg.visible = view !== 'cockpit';
        place(pg, flight.lat, planeY, flight.way);
        const gyaw = flight.gyaw || 0;
        pg.rotation.set(flight.crashed ? -0.55 : flight.climb * 10 * 0.5, -yaw + gyaw, -flight.roll * 1.5 - yaw * 0.5, 'YXZ');
        // gate bridges: drive out to the door, and back again before the pushback
        const nose = (player.nose || 2) * 0.72;
        moveBridges.forEach(({ gate, bridge, head }) => {
            let reach = 1, end, side = gate.side, z = gate.way + 1.5;
            if (gate.way === GATE_OUT) {
                const atGate = !flight.airborne && !flight.landed && (flight.leg === 'service' || flight.leg === 'push');
                reach = !atGate ? 0 : flight.leg === 'service' ? Math.min(1, flight.legTime / 1.8) : Math.max(0, 1 - flight.legTime / 1.2);
                end = GATE_LAT + nose - 0.2;            // next to the door behind the cockpit
                z = gate.way + 0.75 * K;
            } else {
                reach = flight.arrived ? Math.min(1, flight.arriveTime / 1.2) : 0;
                end = GATE_LAT + 0.8;
            }
            end = Math.min(7.4, end);
            const tip = 7.4 + (end - 7.4) * reach;      // the bridge comes out of the terminal at 8
            const len = 8 - tip;
            bridge.scale.x = len / 2.6;
            place(bridge, side * (8 - len / 2), 1.0, z);
            place(head, side * (tip - 0.25), 1.0, z);
        });
        setGear(player, flight.gearAnim === undefined ? Math.max(0, Math.min(1, (0.25 - alt) * 8)) : flight.gearAnim);
        if (player.parts.rainbow) player.parts.rainbow.color.setHSL((time / 1500) % 1, 0.9, 0.55);
        player.parts.props.forEach(p => { p.rotation.z = time / 25; });
        const burning = flight.fire || flight.crashed;
        player.parts.flames.forEach((f, i) => { f.visible = flight.fire && !flight.crashed && i === 0; f.scale.setScalar(0.9 + 0.3 * Math.sin(time / 60)); });
        smokeSprites.forEach((sp, i) => {
            sp.visible = burning && view !== 'cockpit';
            if (!sp.visible) return;
            const age = ((time / 600) + i / smokeSprites.length) % 1;
            place(sp, flight.lat + Math.sin(i) * 0.2, planeY + 0.2 + age * 1.8, flight.way + 1.2 + age * 3.5);
            sp.material.opacity = 1 - age;
            sp.scale.setScalar(1 + age * 2);
        });
        boom.visible = flight.crashed && flight.crashTime < 1.6;
        if (boom.visible) { place(boom, flight.lat, planeY + 0.6, flight.way - 1.5); boom.scale.setScalar(2 + flight.crashTime * 5); }

        // andere Flugzeuge
        const seen = new Set();
        ambient.forEach(a => {
            if (a.mode === 'gone') return;
            seen.add(a);
            let o = ambientObjs.get(a);
            if (!o) { o = makePlane('jet', a.color); o.group.scale.setScalar(0.85); ambientObjs.set(a, o); }
            const apar = a.home ? homeG : root; if (o.group.parent !== apar) apar.add(o.group);
            const y = o.parts.bottom * 0.85 * 0.92 + vh(a.alt);
            place(o.group, a.lat, y, a.way);
            const slope = a.mode === 'taxi' && a.path === 'out' ? pathLat(a.way + 0.5) - pathLat(a.way - 0.5) : a.mode === 'taxi' ? (a.lat - pathLat(a.way - 1)) * 0.5 : 0;
            o.group.rotation.set(a.alt > 0 ? 0.3 : 0, a.mode === 'park' ? -Math.sign(a.lat) * Math.PI / 2 : -Math.atan(slope), 0, 'YXZ');
            setGear(o, a.alt > 0.02 ? 0 : 1);
        });
        ambientObjs.forEach((o, a) => { if (!seen.has(a)) { o.group.parent && o.group.parent.remove(o.group); ambientObjs.delete(a); } });
        // das Flugzeug auf der Bahn
        trafficPlane.group.visible = !!flight.traffic;
        if (flight.traffic) place(trafficPlane.group, 0, trafficPlane.parts.bottom * 0.92, LANDING_FROM + 10);
        warnSprite.visible = !!flight.traffic && Math.sin(time / 130) > 0;
        if (warnSprite.visible) place(warnSprite, 0, 4, LANDING_FROM + 10);

        // Bodenpersonal am Gate
        vehicles.forEach(v => { v.userData.seen = false; v.visible = false; });
        const servicing = !flight.airborne && !flight.landed && (flight.leg === 'service' || flight.leg === 'push');
        if (servicing || flight.arrived) {
            const gw = servicing ? GATE_OUT : GATE_IN, gl = servicing ? -GATE_LAT : GATE_LAT;
            const k = servicing ? 'o' : 'i';
            const g0 = servicing ? Math.PI / 2 : 0, sn = Math.sin(g0), cs = Math.cos(g0);
            // r = to the right of the plane, f = forward
            const at = (key, kind, r, f, yaw) => vehicleAt(k + key, kind, gl + r * cs - f * sn, gw + r * sn + f * cs, (yaw || 0) + g0, servicing);
            if (flight.leg !== 'push') {
                at('fuel', 'fuel', -2.2, 0.3, Math.PI / 2);
                at('bag', 'bag', 2.4, -1.2, 0);
                at('cat', 'cater', 2.3, 2.2, Math.PI / 2);
            }
            at('man', 'man', 1.2, 4, 0);
            if (servicing && flight.leg === 'push') {
                const g = flight.gyaw || 0, d = 1.2 + nose / 0.72;
                vehicleAt('tug', 'tug', flightRaw.lat - Math.sin(g) * d, flightRaw.way + Math.cos(g) * d, g, true);
            }
        }
        ambient.forEach((a, i) => { if (a.mode === 'park') vehicleAt('p' + i, i % 2 ? 'bag' : 'fuel', a.lat - Math.sign(a.lat) * 2.4, a.way + 0.3, Math.PI / 2, a.home); });
        vehicles.forEach(v => { if (!v.userData.seen) v.visible = false; });

        // Notlandung und Absturz: Feuerwehr, Krankenwagen, Rutschen, Menschen
        const crashRescue = flight.crashed && flight.crashTime > 1.2;
        const rescue = (flight.landed && flight.emergency && flight.emergency !== 'divert') || crashRescue;
        truck.visible = rescue;
        slides.forEach(sl => { sl.visible = false; });
        people.forEach(p => { p.visible = false; });
        if (rescue) {
            const t = crashRescue ? flight.crashTime - 1.2 : flight.rest;
            const arrive = d => Math.max(0, Math.min(1, (t - d) / 1.6));
            place(truck, flight.lat + 9 - 6 * arrive(0), 1.4, flight.way + 2);
            truckLight.visible = Math.sin(time / 120) > 0;
            const open = Math.max(0, Math.min(1, (t - 1.9) / 0.6));
            if (open > 0 && !crashRescue) {
                [-1.6, 1.6].forEach((z, i) => {
                    const sl = slides[i];
                    sl.visible = true;
                    place(sl, flight.lat + 0.9 + open * 0.5, planeY - 0.5 * open, flight.way + z + 0.3);
                    sl.rotation.set(0, 0, -0.6 * open);
                });
                people.forEach((p, i) => {
                    const door = i % 2, tt = Math.max(0, Math.min(1, (t - 2.5 - i * 0.18) / 1.6));
                    if (tt <= 0 || tt >= 1) return;
                    p.visible = true;
                    place(p, flight.lat + 1.0 + tt * 1.3, planeY - 0.2 - tt * 0.9, flight.way + (door ? 1.9 : -1.3) + 0.3);
                });
            }
        }

        // Sterne, Sprit und Gewitter
        const lane = it => (Math.abs(it.lat - flight.lat) < 1.1 ? 1 : 0.4);
        starObjs.forEach(({ s: it, obj }) => {
            obj.visible = !it.taken && it.way - flight.way > -2 && it.way - flight.way < 90;
            if (obj.visible) { place(obj, it.lat, 0.35 + vh(it.alt), it.way); obj.material.opacity = lane(it); obj.scale.setScalar(1.5 + 0.15 * Math.sin(time / 200 + it.way)); }
        });
        tankObjs.forEach(({ s: it, obj }) => {
            obj.visible = !it.taken && it.way - flight.way > -2 && it.way - flight.way < 90;
            if (obj.visible) { place(obj, it.lat, 0.35 + vh(it.alt), it.way); obj.material.opacity = lane(it); }
        });
        stormObjs.forEach(({ s: it, obj }) => {
            const see = stormSee(it);
            obj.visible = it.way - flight.way > -3 && it.way - flight.way < 90 && see > 0.02;
            if (!obj.visible) return;
            place(obj, it.lat, 0.35 + vh(it.alt), it.way);
            obj.children.forEach(c => { if (c.material && c.material.opacity !== undefined && !c.isSprite) { c.material.transparent = true; c.material.opacity = see; } });
            obj.userData.bolt.visible = Math.sin(time / 150 + it.way) > 0.3;
        });

        // Himmel, Sonne und Licht folgen der Kamera
        let cam;
        if (view === 'cockpit') {
            cam = tmpV.set(flight.lat, eye, -flight.way);
            camera.position.copy(cam);
            const glanceYaw = glanceNow * (s.rank === 'captain' ? -1 : 1) * 1.05;
            const lk = s.look || { yaw: 0, pitch: 0 };
            const lyaw = Math.max(-1.9, Math.min(1.9, lk.yaw));
            camera.rotation.set(flight.climb * 10 * 0.4 + lk.pitch, -yaw + gyaw + glanceYaw - lyaw, -flight.roll * 1.2 - yaw * 0.4, 'YXZ');
            cockCam.rotation.order = 'YXZ';
            cockCam.rotation.set(lk.pitch, glanceYaw - lyaw, 0);
            camera.fov = 66;
            camera.clearViewOffset();
        } else {
            camera.clearViewOffset();
            camera.fov = 58;
            const back = 7.5 + model.scale * 2;
            // behind the plane, also when it has turned
            const cg = Math.cos(gyaw), sg = Math.sin(gyaw);
            const off = (x, z) => [x * cg + z * sg, -x * sg + z * cg];
            const [ox, oz] = off(-3.2, back), [tx, tz] = off(0, -3);
            camera.position.set(flight.lat + ox, planeY + 2.6 + Math.min(alt, 1) * 0.5, -flight.way + oz);
            const target = tmpV.set(flight.lat + tx, planeY + 0.2, -flight.way + tz);
            const lk = s.look || { yaw: 0, pitch: 0 };
            if (lk.yaw || lk.pitch) {
                const rel = camera.position.clone().sub(target);
                const c = Math.cos(lk.yaw), sn = Math.sin(lk.yaw);
                rel.set(rel.x * c + rel.z * sn, rel.y + lk.pitch * back, -rel.x * sn + rel.z * c);
                camera.position.copy(target).add(rel);
                camera.position.y = Math.max(0.6, camera.position.y);
            }
            camera.lookAt(target);
        }
        const sh = calm3(shake);
        camera.position.x += (Math.random() - 0.5) * sh;
        camera.position.y += (Math.random() - 0.5) * sh;
        camera.near = 0.05;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        updateCockpit(s);
        sky.position.copy(camera.position);
        starPts.position.copy(camera.position);
        const space = Math.max(0, Math.min(1, (flight.alt - 1) / 5));
        skyMat.color.setScalar(1 - space * 0.92);
        starPts.visible = lookName === 'night' || space > 0.1;
        starPts.material.opacity = lookName === 'night' ? 1 : space;
        sunBall.position.set(camera.position.x + 220, camera.position.y + 130 + (lookName === 'dusk' ? -90 : 0), camera.position.z - 330);
        sun.position.set(camera.position.x + 40, camera.position.y + 80, camera.position.z + 30);
        sun.target.position.copy(camera.position);
        scene.fog.color.copy(scene.background).multiplyScalar(1 - space * 0.9);
        sky.visible = fogF < 0.97; starPts.visible = starPts.visible && fogF < 0.5;
        if (fogF > 0) { scene.fog.color.lerp(new THREE.Color(lookName === 'night' ? 0x1a1d24 : 0x9aa3ad), fogF); skyMat.color.multiplyScalar(1 - fogF * 0.45); scene.background = scene.fog.color.clone(); } else if (scene.background && s.fog !== undefined) scene.background = new THREE.Color(L.sky[1]);
        const fl = ramp ? ramp : 0;
        hemi.intensity = (lookName === 'day' ? 0.68 : lookName === 'dusk' ? 0.55 : 0.4) + fl * 0.8;
        renderer.autoClear = true;
        renderer.render(scene, camera);
        if (cockpit.visible) {
            cockCam.fov = camera.fov;
            cockCam.aspect = camera.aspect;
            cockCam.updateProjectionMatrix();
            renderer.autoClear = false;
            renderer.clearDepth();
            renderer.render(cockpitScene, cockCam);
        }
    }
    const calm3 = v => v * 0.2;

    // ---------- die Kabine: Sitzreihen mit Fluggästen, Fenster, Gepäckfächer ----------
    const cabinScene = new THREE.Scene();
    const cabinCam = new THREE.PerspectiveCamera(70, 1, 0.05, 80);
    const cabinWinMat = new THREE.MeshBasicMaterial({ color: 0x9fd3ff });
    let cabin = null;
    function buildCabin(rows) {
        const g = new THREE.Group();
        cabinScene.add(g);
        cabinScene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const dl = new THREE.DirectionalLight(0xffffff, 0.45);
        dl.position.set(0.6, 3, 1);
        cabinScene.add(dl);
        const ROW = 0.86, Z0 = 1.6, len = Z0 + rows * ROW + 1.2, R = 1.95, CY = 1.0;
        const lam = color => new THREE.MeshLambertMaterial({ color });
        const put = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); g.add(b); return b; };
        // Rumpf von innen, Boden mit Teppich, Gang
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, len, 40, 1, true), new THREE.MeshLambertMaterial({ color: 0xeef1f5, side: THREE.BackSide }));
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, CY, len / 2);
        g.add(tube);
        put(3.5, 0.06, len, 0, -0.03, len / 2, lam(0x2c3e66));
        put(0.62, 0.01, len, 0, 0.005, len / 2, lam(0x22305a));
        // Vorderwand mit Tür zum Cockpit, Rückwand mit Küche
        put(1.4, 2.4, 0.06, -1.0, 1.2, 0, lam(0xd5dae1));
        put(1.4, 2.4, 0.06, 1.0, 1.2, 0, lam(0xd5dae1));
        put(0.6, 0.35, 0.06, 0, 2.2, 0, lam(0xd5dae1));
        put(3.6, 3.2, 0.06, 0, 1.2, len, lam(0xd5dae1));
        put(2.4, 1.0, 0.5, 0, 0.5, len - 0.3, lam(0xb8c0ca)); // Küche hinten
        // Gepäckfächer und Lichtband
        [-1, 1].forEach(side => put(0.72, 0.42, len - 1.4, side * 1.28, 2.05, len / 2 + 0.3, lam(0xf4f6f9)));
        put(0.34, 0.03, len - 1.4, 0, 2.5, len / 2 + 0.3, new THREE.MeshBasicMaterial({ color: 0xfff8e0 }));
        // Fenster (zeigen den Himmel)
        const winGeo = new THREE.PlaneGeometry(0.24, 0.34);
        const wx = Math.sqrt(R * R - 0.25 * 0.25) - 0.03;
        for (let i = 0; i < rows; i++) [-1, 1].forEach(side => {
            const w = new THREE.Mesh(winGeo, cabinWinMat);
            w.position.set(side * wx, 1.25, Z0 + i * ROW + 0.15);
            w.rotation.y = -side * Math.PI / 2;
            g.add(w);
        });
        // Sitze und Fluggäste (viele gleiche Teile: InstancedMesh)
        const seatXs = [-1.54, -1.08, -0.62, 0.62, 1.08, 1.54];
        const seatCount = rows * seatXs.length;
        const cushion = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.12, 0.46), lam(0x1f4e8c), seatCount);
        const back = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.72, 0.1), lam(0x1f4e8c), seatCount);
        const head = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.14, 0.12), lam(0xeef1f5), seatCount);
        const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.5, 0.26), lam(0xffffff), seatCount);
        const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 10), lam(0xffffff), seatCount);
        const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshBasicMaterial({ color: 0x111111 }), seatCount * 2);
        const hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xffffff), seatCount);
        const m4 = new THREE.Matrix4(), col = new THREE.Color();
        const shirts = [0xe53e3e, 0x3182ce, 0x38a169, 0xd69e2e, 0x805ad5, 0xdd6b20, 0x2d3748, 0xed64a6, 0x319795];
        const skins = [0xf6d3b3, 0xe8b48f, 0xc68a5e, 0x8d5a3b, 0x5c3a24];
        const hairs = [0x2b1a10, 0x4a2c17, 0xc9a25a, 0x1a1a1a, 0x8a4a22, 0xb0b0b0];
        const people = [];
        let k = 0, p = 0;
        for (let r = 0; r < rows; r++) seatXs.forEach((x, c) => {
            const z = Z0 + r * ROW;
            m4.makeTranslation(x, 0.42, z); cushion.setMatrixAt(k, m4);
            m4.makeTranslation(x, 0.82, z + 0.22); back.setMatrixAt(k, m4);
            m4.makeTranslation(x, 1.2, z + 0.22); head.setMatrixAt(k, m4);
            k++;
            if (random(r * 7 + c * 13 + 5) < 0.86) { // die meisten Plätze sind besetzt
                const n = r * 6 + c;
                people.push({ x, z, n });
                m4.makeTranslation(x, 0.73, z - 0.02); bodies.setMatrixAt(p, m4); bodies.setColorAt(p, col.set(shirts[Math.floor(random(n + 1) * shirts.length)]));
                m4.makeTranslation(x, 1.1, z - 0.04); heads.setMatrixAt(p, m4); heads.setColorAt(p, col.set(skins[Math.floor(random(n + 2) * skins.length)]));
                [-1, 1].forEach(e => { m4.makeTranslation(x + e * 0.05, 1.12, z - 0.16); eyes.setMatrixAt(p * 2 + (e > 0 ? 1 : 0), m4); });
                m4.makeTranslation(x, 1.14, z - 0.02); hair.setMatrixAt(p, m4); hair.setColorAt(p, col.set(hairs[Math.floor(random(n + 3) * hairs.length)]));
                p++;
            }
        });
        eyes.count = p * 2;
        [bodies, heads, hair].forEach(m => { m.count = p; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
        [cushion, back, head, bodies, heads, hair, eyes].forEach(m => { m.instanceMatrix.needsUpdate = true; g.add(m); });
        // eine Flugbegleiterin hinten im Gang
        const fa = new THREE.Group();
        const faTop = box(0.34, 0.9, 0.24, lam(0x1a365d)); faTop.position.y = 0.95; fa.add(faTop);
        const faSkirt = box(0.36, 0.6, 0.26, lam(0x1a365d)); faSkirt.position.y = 0.35; fa.add(faSkirt);
        const faHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), lam(0xf6d3b3));
        faHead.position.y = 1.55; fa.add(faHead);
        const faHat = box(0.2, 0.06, 0.2, lam(0xe53e3e)); faHat.position.y = 1.68; fa.add(faHat);
        fa.position.set(0, 0, len - 1.2);
        g.add(fa);
        // Klatschen nach einer Durchsage
        const claps = [];
        for (let i = 0; i < 14 && people.length; i++) {
            const who = people[Math.floor(random(i * 31 + 7) * people.length)];
            const sp = emoji(i % 3 ? '👏' : '😀', 0.32);
            sp.visible = false;
            sp.userData = { x: who.x, z: who.z, ph: random(i + 50) * 6 };
            g.add(sp);
            claps.push(sp);
        }
        return { len, claps, fa };
    }
    function renderCabin(s) {
        const { flight, time, L, lookName, W, H } = s;
        const c = s.cabin || { z: 0.7, rows: 20 };
        if (!cabin) cabin = buildCabin(c.rows);
        cockpit.visible = false;
        cabinWinMat.color.set(L.sky[0]);
        if (lookName === 'night') cabinWinMat.color.multiplyScalar(0.35);
        const lk = s.look || { yaw: 0, pitch: 0 };
        const bob = c.moving ? Math.abs(Math.sin(time / 140)) * 0.035 : 0;
        const sh = calm3(s.shake || 0) * 0.5;
        cabinCam.position.set((Math.random() - 0.5) * sh, 1.62 + bob + (Math.random() - 0.5) * sh, Math.max(0.5, Math.min(cabin.len - 0.7, c.z)));
        cabinCam.rotation.set(lk.pitch + flight.climb * 10 * 0.25, Math.PI - lk.yaw, -flight.roll * 0.5, 'YXZ');
        cabinCam.aspect = W / H;
        cabinCam.updateProjectionMatrix();
        // nach einer Durchsage klatschen die Leute
        const since = performance.now() - (s.announceAt || -1e9);
        cabin.claps.forEach(sp => {
            sp.visible = since < 4000;
            if (sp.visible) sp.position.set(sp.userData.x, 1.45 + Math.abs(Math.sin(time / 120 + sp.userData.ph)) * 0.12, sp.userData.z - 0.05);
        });
        cabin.fa.position.x = Math.sin(time / 2500) * 0.12;
        renderer.autoClear = true;
        renderer.render(cabinScene, cabinCam);
    }

    return {
        frame,
        setLook,
        setCollectibles,
        setWorldScale(k) {
            K = Math.max(1, k);
            halls.forEach(({ hall, side, base }) => { hall.scale.set(K, K, 1); hall.position.x = side * ((base || 11) + (base ? 6 : 3) * (K - 1)); });
            towers.forEach(t => t.scale.setScalar(K));
            buildCity(lastL);
        },
        resetWorld() { ambientObjs.forEach(o => root.remove(o.group)); ambientObjs.clear(); vehicles.forEach(v => root.remove(v)); vehicles.clear(); },
        dispose() {
            try { renderer.dispose(); } catch (e) { /* schon weg */ }
            if (gl.parentNode) gl.parentNode.removeChild(gl);
        }
    };
};
