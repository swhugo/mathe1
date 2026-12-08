// Seite "Flugzeuge erkennen": zu jedem Flugzeug ein Foto, ein Merkmal (planes.js) und mehr Text
(function () {
    const SECTIONS = [
        { id: 'airbus', title: 'Airbus', planes: {
            a220: 'Der kleinste Airbus im Quiz. In jeder Reihe sitzen nur 5 Leute. Er wurde in Kanada als „CSeries“ von Bombardier entwickelt und später von Airbus übernommen.',
            a320: 'Eines der häufigsten Flugzeuge der Welt. Es hat nur einen Gang in der Mitte und fliegt vor allem kurze und mittlere Strecken, zum Beispiel in den Urlaub ans Mittelmeer.',
            a330: 'Ein großes Flugzeug mit zwei Gängen für lange Strecken. Rumpf und Flügel sehen fast genauso aus wie bei der A340, darum musst du die Triebwerke zählen.',
            a340: 'Der Bruder der A330 mit vier Triebwerken. Weil vier Triebwerke viel Treibstoff brauchen, wird er heute nicht mehr gebaut.',
            a350: 'Ein moderner Langstrecken-Airbus. Große Teile von Rumpf und Flügeln sind aus Carbon, das ist leicht und stabil. Die Flügelspitzen biegen sich elegant nach oben.',
            a380: 'Das größte Passagierflugzeug der Welt. Es hat zwei komplette Stockwerke und Platz für mehr als 500 Menschen.'
        } },
        { id: 'boeing', title: 'Boeing', planes: {
            b707: 'Eines der ersten erfolgreichen Passagierflugzeuge mit Düsentriebwerken. Es flog zum ersten Mal 1957 und machte Reisen über den Ozean viel schneller.',
            b727: 'Leicht zu erkennen, weil die Flügel „leer“ sind: Alle drei Triebwerke sitzen hinten. Das Höhenleitwerk oben auf der Flosse sieht wie ein T aus.',
            b737: 'Das meistgebaute Passagierflugzeug von Boeing. Es fliegt seit den 1960er-Jahren und wurde immer wieder verbessert.',
            b747: 'Der berühmte „Jumbo Jet“. Im Buckel vorne ist ein zweites Stockwerk mit dem Cockpit. Er hat 18 Räder.',
            b757: 'Wirkt wie ein langer, dünner Bleistift mit großen Triebwerken. Er wird seit 2004 nicht mehr gebaut.',
            b767: 'Ein Langstreckenflugzeug mit zwei Gängen. Er ist breiter als die 757, auch wenn beide auf Fotos ähnlich aussehen.',
            b777: 'Eines der größten Flugzeuge mit nur zwei Triebwerken. Die Triebwerke sind so dick, dass sie fast so breit sind wie der Rumpf einer 737.',
            b787: 'Der „Dreamliner“. Er besteht zu einem großen Teil aus Carbon und hat besonders große Fenster für die Passagiere.'
        } },
        { id: 'cessna', title: 'Cessna', planes: {
            c152: 'Ein kleines Schulflugzeug mit zwei Sitzen nebeneinander. Viele Pilotinnen und Piloten haben darin fliegen gelernt.',
            cessna: 'Das meistgebaute Flugzeug der Geschichte. Es hat vier Sitze und ist sehr gutmütig zu fliegen.',
            c182: 'Die stärkere Schwester der 172. Sie kann mehr Gepäck mitnehmen und schneller fliegen. Auf Fotos sind die beiden schwer zu unterscheiden.',
            c208: 'Die „Caravan“ hat einen Turboprop-Motor, also eine Turbine, die den Propeller dreht. Sie wird für Pakete, Fallschirmspringer und abgelegene Orte benutzt.',
            c337: 'Ein ungewöhnliches Flugzeug: Ein Propeller zieht vorne, der andere schiebt hinten. Das Leitwerk sitzt auf zwei dünnen Armen.'
        } },
        { id: 'militaer', title: 'Militär', planes: {
            eurofighter: 'Ein Kampfjet, den Deutschland, Großbritannien, Italien und Spanien zusammen bauen. Er hat zwei Triebwerke und nur eine Seitenflosse.',
            f16: 'Ein kleiner, sehr wendiger Kampfjet aus den USA. Viele Länder benutzen ihn.',
            f14: 'Ein Jet für Flugzeugträger. Beim langsamen Flug stehen die Flügel weit ab, beim schnellen Flug klappen sie nach hinten.',
            f22: 'Ein Tarnkappenjet: Seine schrägen, kantigen Flächen sorgen dafür, dass das Radar ihn schlecht sieht.',
            f35: 'Ein moderner Tarnkappenjet mit einem Triebwerk. Eine Version, die F-35B, kann senkrecht landen.',
            a10: 'Er wurde gebaut, um Ziele am Boden anzugreifen. In der Nase sitzt eine sehr große Kanone.',
            sr71: 'Ein Aufklärungsflugzeug, das mehr als dreimal so schnell wie der Schall flog.',
            b2: 'Ein Tarnkappenbomber, der wie ein riesiger Bumerang aussieht. An Bord sind nur zwei Personen.',
            b52: 'Ein riesiger Bomber, der schon 1952 zum ersten Mal flog und heute noch benutzt wird.',
            v22: 'Halb Hubschrauber, halb Flugzeug: Er startet senkrecht und kippt dann die Propeller nach vorne.'
        } },
        { id: 'fracht', title: 'Fracht (Cargo)', planes: {
            an225: 'Das schwerste Flugzeug, das je gebaut wurde. Es gab nur eines, und es wurde 2022 im Krieg in der Ukraine zerstört. Es hatte 32 Räder.',
            an124: 'Ein riesiger Frachter. Seine Nase lässt sich nach oben klappen, damit große Ladung hineinfahren kann.',
            c5: 'Einer der größten Transporter der US-Luftwaffe. Auch hier kann man die Nase hochklappen.',
            c17: 'Ein Transporter, der auch auf kurzen Pisten landen kann. Hinten hat er eine große Laderampe.',
            c130: 'Die „Hercules“ fliegt schon seit den 1950er-Jahren. Sie kann sogar auf Wiesen und Sandpisten landen.',
            a400m: 'Der Militärtransporter von Airbus. Die Propeller an einem Flügel drehen sich gegeneinander.'
        } },
        { id: 'besondere', title: 'Berühmte Flugzeuge', planes: {
            wright: 'Mit diesem Flugzeug gelang den Brüdern Wright am 17. Dezember 1903 der erste Motorflug. Er dauerte nur 12 Sekunden.',
            ju52: 'Die „Tante Ju“ aus den 1930er-Jahren. Das Wellblech macht die dünne Außenhaut stabiler.',
            spitfire: 'Ein britisches Jagdflugzeug aus dem Zweiten Weltkrieg. Von unten erkennt man es sofort an den ovalen Flügeln.',
            concorde: 'Ein Passagierflugzeug, das doppelt so schnell wie der Schall flog, von London nach New York in etwa 3,5 Stunden. Bei Start und Landung wurde die Nase nach unten geklappt. Seit 2003 fliegt sie nicht mehr.'
        } }
    ];

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    const planeById = id => window.planes.find(plane => plane.id === id);

    // Foto mit Bildnachweis; die Bilder laden erst, wenn man hinscrollt
    function photo(id) {
        const plane = planeById(id);
        const img = element('img');
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.alt = plane.answers[0];
        img.src = plane.url;
        return [img, element('small', 'photo-credit', `Foto: ${plane.credit}, Wikimedia Commons`)];
    }

    document.querySelectorAll('[data-plane]').forEach(figure => figure.prepend(...photo(figure.dataset.plane)));

    const nav = document.getElementById('guideNav');
    const content = document.getElementById('guidePlanes');
    [{ id: 'duell', title: 'Airbus oder Boeing?' }, ...SECTIONS].forEach(({ id, title }) => {
        const link = element('a', '', title);
        link.href = '#' + id;
        nav.appendChild(link);
    });

    SECTIONS.forEach(({ id, title, planes }) => {
        const section = element('section');
        section.id = id;
        section.appendChild(element('h2', '', title));
        Object.entries(planes).forEach(([planeId, text]) => {
            const card = element('article', 'guide-card');
            const tip = element('p', 'plane-tip', `💡 So erkennst du es: ${window.planeTips[planeId]}`);
            card.append(element('h3', '', planeById(planeId).answers[0]), ...photo(planeId), tip, element('p', '', text));
            section.appendChild(card);
        });
        content.appendChild(section);
    });
})();
