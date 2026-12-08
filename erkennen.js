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

    // Viele Fakten zu jedem Flugzeug (Zahlen sind ungefähr)
    const FACTS = {
        a220: ['Erstflug: 2013', 'Platz für etwa 100 bis 160 Menschen', 'Zwei Versionen: A220-100 (kürzer) und A220-300 (länger)', 'In einer Reihe sitzen 2 auf der einen und 3 auf der anderen Seite', 'Gebaut in Kanada und in den USA', 'Die Fluglinie Swiss hat ihn 2016 als erste eingesetzt', 'Seine Triebwerke haben ein Getriebe und sind besonders leise'],
        a320: ['Erstflug: 1987', 'Platz für etwa 150 bis 190 Menschen', 'Zur Familie gehören A318, A319, A320 und A321: je höher die Zahl, desto länger', 'Eines der ersten Passagierflugzeuge, bei dem Computer die Steuerbefehle weitergeben („Fly-by-Wire“)', 'Wird unter anderem in Toulouse und Hamburg gebaut', '„neo“ bedeutet: neue, sparsamere Triebwerke', '2009 landete eine A320 nach Vogelschlag sicher auf dem Hudson River in New York', 'Reisetempo: etwa 830 km/h'],
        a330: ['Erstflug: 1992', 'Etwa 60 Meter lang und 60 Meter Spannweite', 'Platz für etwa 250 bis 300 Menschen', 'Sitze meistens 2 – 4 – 2', 'Es gibt ihn auch als Tankflugzeug, das andere in der Luft betankt', 'Der riesige Transporter „Beluga XL“ wurde aus der A330 gebaut'],
        a340: ['Erstflug: 1991', 'Die längste Version, die A340-600, ist etwa 75 Meter lang', 'Hat in der Mitte unter dem Bauch ein zusätzliches Fahrwerk', 'Die A340-500 konnte etwa 18 Stunden ohne Pause fliegen', 'Wurde bis 2011 gebaut'],
        a350: ['Erstflug: 2013', 'Mehr als die Hälfte besteht aus Verbundstoffen wie Carbon', 'Triebwerke von Rolls-Royce', 'Zwei Versionen: A350-900 und die längere A350-1000', 'Platz für etwa 300 bis 400 Menschen', 'Eine Sonderversion fliegt von Singapur nach New York, rund 18 Stunden am Stück', 'Qatar Airways hat ihn 2015 als erste eingesetzt'],
        a380: ['Erstflug: 2005', 'Spannweite etwa 80 Meter, Länge 73 Meter, Höhe 24 Meter (wie ein Haus mit 8 Stockwerken)', 'Beim Start bis zu 575 Tonnen schwer', '22 Räder', 'Zugelassen für bis zu 853 Menschen', 'Die meisten gehören der Fluglinie Emirates', 'Der letzte wurde 2021 ausgeliefert'],
        b707: ['Erstflug: 1957', 'Die Fluglinie Pan Am setzte sie 1958 ein', 'Platz für etwa 140 bis 190 Menschen', 'Vier Triebwerke unter den schrägen Flügeln', 'Auch US-Präsidenten flogen damit', 'Mit ihr begann die berühmte Reihe der Boeing-Namen 707, 727, 737 …'],
        b727: ['Erstflug: 1963', 'Drei Triebwerke am Heck', 'Hat hinten eine eigene Treppe zum Ausklappen', 'Mehr als 1800 Stück gebaut', 'Konnte auch auf kürzeren Pisten landen', 'Wurde bis 1984 gebaut'],
        b737: ['Erstflug: 1967', 'Mehr als 11 000 Stück ausgeliefert', 'Die Lufthansa war 1968 eine der ersten Fluglinien mit der 737', 'Vier Generationen: Original, Classic, NG und MAX', 'Platz für etwa 100 bis 230 Menschen, je nach Version', 'Viele haben hochgebogene Flügelspitzen (Winglets), das spart Treibstoff'],
        b747: ['Erstflug: 1969', 'Mehr als 1500 Stück gebaut, der letzte wurde 2023 ausgeliefert', 'Die längste Version, die 747-8, ist 76 Meter lang', 'Platz für etwa 400 bis 500 Menschen', 'Die „Air Force One“ des US-Präsidenten war jahrzehntelang eine 747', 'Eine umgebaute 747 trug das Space Shuttle huckepack', 'Beim Frachter kann man oft die Nase hochklappen'],
        b757: ['Erstflug: 1982', 'Etwa 1050 Stück gebaut', 'Platz für etwa 200 bis 280 Menschen', 'Sehr hohe Fahrwerksbeine', 'Sehr kräftig: er steigt besonders schnell', 'Piloten der 757 dürfen mit derselben Ausbildung auch die 767 fliegen'],
        b767: ['Erstflug: 1981', 'Sitze meistens 2 – 3 – 2', 'Eines der ersten Flugzeuge mit zwei Triebwerken, das regelmäßig über den Atlantik flog', '1983 ging einer 767 der Treibstoff aus, und die Piloten landeten sie im Segelflug („Gimli Glider“)', 'Aus ihm wurde das Tankflugzeug KC-46 entwickelt'],
        b777: ['Erstflug: 1994', 'Die 777-300ER ist etwa 74 Meter lang', 'Ein Fan beim größten Triebwerk ist über 3 Meter breit', 'An jedem Hauptfahrwerk sitzen 6 Räder', 'Wurde komplett am Computer entworfen', 'Bei der neuen 777X kann man die Flügelspitzen am Boden hochklappen'],
        b787: ['Erstflug: 2009', 'Etwa die Hälfte des Gewichts sind Verbundstoffe wie Carbon', 'Die Fenster werden auf Knopfdruck dunkel, es gibt keine Rollos', 'Die Zacken hinten an den Triebwerken machen sie leiser', 'Versionen: 787-8, 787-9 und 787-10', 'Die japanische Fluglinie ANA setzte sie 2011 als erste ein'],
        c152: ['Erstflug: 1977', 'Etwa 7500 Stück gebaut', 'Nachfolgerin der Cessna 150', 'Reisetempo etwa 200 km/h', 'Zwei Sitze: Flugschüler und Fluglehrer', 'Flügel oben, darum sieht man gut nach unten'],
        cessna: ['Erstflug: 1955', 'Mehr als 44 000 Stück gebaut', 'Reisetempo etwa 220 km/h', '1958/59 blieb eine 172 fast 65 Tage lang in der Luft, getankt wurde von einem fahrenden Lastwagen aus', '1987 landete der junge Pilot Mathias Rust mit einer 172 mitten in Moskau', 'Hat meistens ein festes Fahrwerk, das nicht einklappt'],
        c182: ['Erstflug: 1956', 'Mehr als 23 000 Stück gebaut', 'Spitzname „Skylane“', 'Hat einen verstellbaren Propeller', 'Vier Sitze', 'Beliebt bei Fallschirmspringern'],
        c208: ['Erstflug: 1982', 'Platz für etwa 9 bis 14 Menschen', 'Mit Schwimmern kann sie auf dem Wasser landen', 'Der Paketdienst FedEx hat sehr viele davon', 'Reisetempo etwa 340 km/h', 'Unter dem Bauch hängt oft ein großer Gepäckbehälter'],
        c337: ['Spitzname „Skymaster“', 'Das erste Modell dieser Bauart flog 1961', 'Fällt ein Motor aus, zieht das Flugzeug nicht zur Seite', 'Das Militär nannte seine Version O-2 und nutzte sie zum Beobachten', 'Das Fahrwerk kann eingeklappt werden'],
        eurofighter: ['Erstflug: 1994 in Manching (Bayern)', 'Mehr als doppelte Schallgeschwindigkeit', 'Dreiecksflügel und zwei kleine Flügel vorne („Canards“)', 'Es gibt ihn mit einem oder zwei Sitzen', 'Bei der Luftwaffe in Deutschland seit etwa 2003'],
        f16: ['Erstflug: 1974', 'Mehr als 4600 Stück gebaut', 'Spitzname „Fighting Falcon“ (kämpfender Falke)', 'Die Kanzel ist aus einem Stück, so hat der Pilot eine super Sicht', 'Gesteuert wird mit einem Hebel an der Seite', 'Die Kunstflugstaffel „Thunderbirds“ fliegt damit'],
        f14: ['Erstflug: 1970', 'Spitzname „Tomcat“ (Kater)', 'Zwei Personen an Bord', 'Berühmt durch den Film „Top Gun“ (1986)', 'Mehr als doppelte Schallgeschwindigkeit', 'Die US Navy hat sie 2006 ausgemustert'],
        f22: ['Erstflug: 1997', 'Spitzname „Raptor“ (Raubvogel)', 'Nur die US-Luftwaffe hat ihn', 'Weniger als 200 Stück gebaut', 'Kann ohne Nachbrenner schneller als der Schall fliegen', 'Die Schubdüsen sind schwenkbar, dadurch ist er extrem wendig'],
        f35: ['Erstflug: 2006', 'Spitzname „Lightning II“', 'F-35A: normale Piste, F-35B: kurzer Start und senkrechte Landung, F-35C: für Flugzeugträger', 'Der Helm zeigt dem Piloten Bilder von Kameras rund ums Flugzeug', 'Mehr als 1000 Stück gebaut'],
        a10: ['Erstflug: 1972', 'Spitzname „Warzenschwein“', 'Die Triebwerke sitzen hoch hinten, geschützt vor Dreck', 'Der Pilot sitzt in einer schützenden Wanne aus Titan', 'Kann auch mit starken Schäden noch weiterfliegen'],
        sr71: ['Erstflug: 1964', 'Über 3000 km/h schnell', 'Flog in etwa 25 Kilometern Höhe', 'Die Außenhaut wurde mehrere hundert Grad heiß, darum besteht er vor allem aus Titan', '1974 von New York nach London in knapp 2 Stunden', 'Die Besatzung trug Anzüge wie Astronauten', 'Nur 32 Stück gebaut'],
        b2: ['Erstflug: 1989', 'Spannweite etwa 52 Meter', 'Kein Rumpf wie sonst und keine Seitenflosse: ein „Nurflügler“', 'Nur 21 Stück gebaut', 'Eines der teuersten Flugzeuge der Welt'],
        b52: ['Erstflug: 1952', 'Acht Triebwerke in vier Paaren', 'Spannweite etwa 56 Meter', 'Der letzte wurde 1962 gebaut', 'Soll noch bis in die 2050er-Jahre fliegen, dann ist er rund 100 Jahre im Dienst'],
        v22: ['Erstflug: 1989', 'Spitzname „Osprey“ (Fischadler)', 'Etwa 500 km/h schnell, viel schneller als ein Hubschrauber', 'Flügel und Rotoren lassen sich auf Schiffen zusammenfalten'],
        an225: ['Erstflug: 1988', 'Name: „Mrija“, das heißt „Traum“', 'Sechs Triebwerke', 'Spannweite etwa 88 Meter, fast so lang wie ein Fußballfeld', 'Durfte beim Start bis zu 640 Tonnen wiegen', 'Gebaut, um die sowjetische Raumfähre „Buran“ zu tragen'],
        an124: ['Erstflug: 1982', 'Spitzname „Ruslan“', 'Trägt weit über 100 Tonnen', 'Kann vorne „in die Knie gehen“, damit man leichter einladen kann', 'Rampe vorne und hinten', '24 Räder'],
        c5: ['Erstflug: 1968', 'Spitzname „Galaxy“', 'Spannweite etwa 68 Meter', 'Trägt über 100 Tonnen, sogar große Panzer', '28 Räder', 'Oben gibt es ein eigenes Deck für Menschen'],
        c17: ['Erstflug: 1991', 'Spitzname „Globemaster III“', 'Trägt etwa 77 Tonnen', 'Kann mit Schubumkehr sogar rückwärts rollen', 'Winglets an den Flügelspitzen'],
        c130: ['Erstflug: 1954', 'Mehr als 2500 Stück gebaut', 'Vier Propellerturbinen', 'Mit Skiern landet sie in der Antarktis', '1963 landete eine sogar auf einem Flugzeugträger', 'Wird seit über 70 Jahren gebaut'],
        a400m: ['Erstflug: 2009', 'Trägt etwa 37 Tonnen', 'Jede Propellerturbine hat etwa 11 000 PS', 'Jeder Propeller hat 8 Blätter', 'Endmontage in Sevilla (Spanien)', 'In Deutschland steht er in Wunstorf', 'Kann auch andere Flugzeuge in der Luft betanken'],
        wright: ['Ort: Kitty Hawk in den USA', 'Der erste Flug war etwa 37 Meter weit, Orville flog', 'Am selben Tag schaffte Wilbur etwa 260 Meter in 59 Sekunden', 'Der Pilot lag auf dem Bauch', 'Motor mit nur etwa 12 PS', 'Ein Stückchen Holz und Stoff davon war 1969 mit Apollo 11 auf dem Mond', 'Heute steht das Original in einem Museum in Washington'],
        ju52: ['Erstflug: 1930, zuerst mit nur einem Motor', 'Berühmt wurde die Version mit drei Motoren', 'Platz für etwa 17 Passagiere', 'Etwa 4800 Stück gebaut', 'Gebaut von der Firma Junkers in Dessau'],
        spitfire: ['Erstflug: 1936', 'Entworfen von Reginald Mitchell', 'Etwa 20 000 Stück gebaut', 'Motor: meistens der „Merlin“ von Rolls-Royce', 'Etwa 600 km/h schnell'],
        concorde: ['Erstflug: 1969', 'Gebaut von Großbritannien und Frankreich zusammen', 'Nur 20 Stück gebaut', 'Platz für etwa 100 Menschen', 'Flog in etwa 18 Kilometern Höhe: man sah die Krümmung der Erde', 'Durch die Hitze wurde sie im Flug bis zu etwa 25 Zentimeter länger', 'Schnellster Flug New York – London: unter 3 Stunden']
    };

    // Allgemeines Wissen rund ums Fliegen
    const KNOWLEDGE = [
        ['Warum fliegt ein Flugzeug?', ['Vier Kräfte wirken: Auftrieb (nach oben), Gewicht (nach unten), Schub (nach vorne) und Luftwiderstand (nach hinten)', 'Die Flügel lenken die Luft nach unten, dadurch wird das Flugzeug nach oben gedrückt', 'Oben auf dem Flügel ist der Luftdruck niedriger als unten', 'Gestartet und gelandet wird am liebsten gegen den Wind']],
        ['Die Teile eines Flugzeugs', ['Rumpf: der „Körper“, in dem Menschen und Fracht sind', 'Querruder (außen am Flügel): das Flugzeug neigt sich zur Seite', 'Höhenruder (hinten, waagerecht): Nase hoch oder runter', 'Seitenruder (hinten, senkrecht): Nase nach links oder rechts', 'Landeklappen: mehr Auftrieb, damit man langsam landen kann', 'Spoiler: Klappen oben auf dem Flügel, die nach der Landung bremsen', 'Winglets: hochgebogene Flügelspitzen, sie sparen Treibstoff']],
        ['Kennzeichen: Woher kommt das Flugzeug?', ['D- = Deutschland', 'OE- = Österreich', 'HB- = Schweiz (und Liechtenstein)', 'F- = Frankreich', 'G- = Großbritannien', 'I- = Italien', 'EC- = Spanien', 'N = USA', 'C- = Kanada', 'JA = Japan', 'VH- = Australien']],
        ['Kurze Namen verstehen', ['Bei Airbus beginnen die Namen mit A3.. oder A2..', 'Bei Boeing heißen die Verkehrsflugzeuge 7?7', 'US-Militär: F = Kampfflugzeug (Fighter), B = Bomber, C = Transport (Cargo), A = Erdkampf (Attack), V = senkrecht startend']],
        ['Erstaunliches', ['Die „Black Box“ ist in Wirklichkeit orange, damit man sie besser findet', 'Verkehrsflugzeuge werden ab und zu vom Blitz getroffen und halten das aus', 'Fenster sind rund, weil sich an Ecken leichter Risse bilden', 'Das kleine Loch im Fenster gleicht den Luftdruck zwischen den Scheiben aus', 'Pilot und Copilot bekommen oft verschiedene Essen, damit nicht beide krank werden', 'In 10 Kilometern Höhe ist es draußen etwa −50 °C kalt', 'Kondensstreifen sind vor allem Eiskristalle aus dem Wasserdampf der Triebwerke', 'Funkalphabet: Alfa, Bravo, Charlie, Delta, Echo, Foxtrot …']]
    ];

    function list(items) {
        const ul = element('ul');
        items.forEach(item => ul.appendChild(element('li', '', item)));
        return ul;
    }

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    const planeById = id => window.findPlane(id);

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
    [{ id: 'duell', title: 'Airbus oder Boeing?' }, ...SECTIONS,
        { id: 'leitwerke', title: 'Leitwerke' }, { id: 'wissen', title: 'Flug-Wissen' }].forEach(({ id, title }) => {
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
            card.append(element('h3', '', planeById(planeId).answers[0]), ...photo(planeId), tip, element('p', '', text),
                element('h4', '', '📋 Fakten'), list(FACTS[planeId]));
            section.appendChild(card);
        });
        content.appendChild(section);
    });

    // Die Leitwerke aus dem Quiz "Welche Fluglinie?"
    const tails = element('section');
    tails.id = 'leitwerke';
    tails.appendChild(element('h2', '', '🛫 Leitwerke der Fluglinien'));
    window.airlines.forEach(({ id, answers }) => {
        const card = element('article', 'guide-card');
        card.append(element('h3', '', answers[0]), ...photo(id), element('p', 'plane-tip', `💡 ${window.planeTips[id]}`),
            element('p', 'airline-meaning', window.airlineMeanings[id]));
        tails.appendChild(card);
    });

    const knowledge = element('section');
    knowledge.id = 'wissen';
    knowledge.appendChild(element('h2', '', '🧠 Flug-Wissen'));
    KNOWLEDGE.forEach(([title, items]) => {
        const card = element('article', 'guide-card');
        card.append(element('h3', '', title), list(items));
        knowledge.appendChild(card);
    });
    const quiz = element('a', 'guide-back', '→ Zum Fluglinien-Quiz');
    quiz.href = 'index.html?app=flugzeug#fluglinien';
    tails.appendChild(quiz);
    content.append(tails, knowledge);
})();
