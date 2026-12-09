// Seite "Flugzeuge erkennen": zu jedem Flugzeug ein Foto, ein Merkmal (planes.js) und mehr Text
(function () {
    const SECTIONS = [
        { id: 'airbus', title: 'Airbus', planes: {
            a220: 'The smallest Airbus in the quiz. Only 5 people sit in each row. It was developed in Canada as the "CSeries" by Bombardier and later taken over by Airbus.',
            a320: 'One of the most common planes in the world. It has only one aisle in the middle and flies mostly short and medium routes, for example on holiday to the Mediterranean.',
            a330: 'A big plane with two aisles for long routes. Body and wings look almost the same as on the A340, so you have to count the engines.',
            a340: 'The brother of the A330 with four engines. Because four engines use a lot of fuel, it is no longer built today.',
            a350: 'A modern long-distance Airbus. Large parts of the body and wings are made of carbon, which is light and strong. The wing tips curve up elegantly.',
            a380: 'The biggest passenger plane in the world. It has two complete floors and room for more than 500 people.'
        } },
        { id: 'boeing', title: 'Boeing', planes: {
            b707: 'One of the first successful passenger planes with jet engines. It first flew in 1957 and made trips across the ocean much faster.',
            b727: 'Easy to recognize because the wings are "empty": all three engines are at the back. The tailplane on top of the fin looks like a T.',
            b737: 'The most-built passenger plane from Boeing. It has been flying since the 1960s and has been improved again and again.',
            b747: 'The famous "Jumbo Jet". In the hump at the front is a second floor with the cockpit. It has 18 wheels.',
            b757: 'Looks like a long, thin pencil with big engines. It has not been built since 2004.',
            b767: 'A long-distance plane with two aisles. It is wider than the 757, even if both look similar in photos.',
            b777: 'One of the biggest planes with only two engines. The engines are so thick that they are almost as wide as the body of a 737.',
            b787: 'The "Dreamliner". A large part of it is made of carbon and it has especially big windows for the passengers.'
        } },
        { id: 'cessna', title: 'Cessna', planes: {
            c152: 'A small training plane with two seats side by side. Many pilots learned to fly in it.',
            cessna: 'The most-built plane in history. It has four seats and is very gentle to fly.',
            c182: 'The stronger sister of the 172. It can carry more luggage and fly faster. In photos the two are hard to tell apart.',
            c208: 'The "Caravan" has a turboprop engine, which is a turbine that turns the propeller. It is used for parcels, skydivers and remote places.',
            c337: 'An unusual plane: one propeller pulls at the front, the other pushes at the back. The tail sits on two thin arms.'
        } },
        { id: 'militaer', title: 'Military', planes: {
            eurofighter: 'A fighter jet that Germany, Great Britain, Italy and Spain build together. It has two engines and only one tail fin.',
            f16: 'A small, very agile fighter jet from the USA. Many countries use it.',
            f14: 'A jet for aircraft carriers. In slow flight the wings stick out wide, in fast flight they swing back.',
            f22: 'A stealth jet: its slanted, angular surfaces make it hard for radar to see.',
            f35: 'A modern stealth jet with one engine. One version, the F-35B, can land vertically.',
            a10: 'It was built to attack targets on the ground. In the nose there is a very big cannon.',
            sr71: 'A reconnaissance plane that flew more than three times as fast as sound.',
            b2: 'A stealth bomber that looks like a giant boomerang. Only two people are on board.',
            b52: 'A huge bomber that first flew in 1952 and is still used today.',
            v22: 'Half helicopter, half plane: it takes off vertically and then tilts the propellers forward.'
        } },
        { id: 'fracht', title: 'Cargo planes', planes: {
            an225: 'The heaviest plane ever built. There was only one, and it was destroyed in 2022 in the war in Ukraine. It had 32 wheels.',
            an124: 'A huge freighter. Its nose can be lifted up so that big cargo can drive in.',
            c5: 'One of the biggest transporters of the US Air Force. Here, too, the nose can be lifted up.',
            c17: 'A transporter that can also land on short runways. At the back it has a big loading ramp.',
            c130: 'The "Hercules" has been flying since the 1950s. It can even land on meadows and sand strips.',
            a400m: 'The military transporter from Airbus. The propellers on one wing turn against each other.'
        } },
        { id: 'besondere', title: 'Famous planes', planes: {
            wright: 'With this plane the Wright brothers made the first powered flight on 17 December 1903. It lasted only 12 seconds.',
            ju52: 'The "Tante Ju" from the 1930s. The corrugated metal makes the thin outer skin stronger.',
            spitfire: 'A British fighter plane from the Second World War. From below you can recognize it right away by the oval wings.',
            concorde: 'A passenger plane that flew twice as fast as sound, from London to New York in about 3.5 hours. For takeoff and landing the nose was tilted down. It has not flown since 2003.'
        } }
    ];

    // Viele Fakten zu jedem Flugzeug (Zahlen sind ungefähr)
    const FACTS = {
        a220: ['First flight: 2013', 'Room for about 100 to 160 people', 'Two versions: A220-100 (shorter) and A220-300 (longer)', 'In one row 2 people sit on one side and 3 on the other', 'Built in Canada and in the USA', 'The airline Swiss was the first to use it, in 2016', 'Its engines have a gearbox and are especially quiet'],
        a320: ['First flight: 1987', 'Room for about 150 to 190 people', 'The family includes A318, A319, A320 and A321: the higher the number, the longer', 'One of the first passenger planes where computers pass on the control commands ("fly-by-wire")', 'Built in Toulouse and Hamburg, among other places', '"neo" means: new, more economical engines', 'In 2009 an A320 landed safely on the Hudson River in New York after a bird strike', 'Cruising speed: about 830 km/h'],
        a330: ['First flight: 1992', 'About 60 meters long and 60 meters wingspan', 'Room for about 250 to 300 people', 'Seats mostly 2 – 4 – 2', 'There is also a tanker version that refuels others in the air', 'The huge transporter "Beluga XL" was built from the A330'],
        a340: ['First flight: 1991', 'The longest version, the A340-600, is about 75 meters long', 'Has an extra landing gear in the middle under the belly', 'The A340-500 could fly about 18 hours without a break', 'Was built until 2011'],
        a350: ['First flight: 2013', 'More than half is made of composites like carbon', 'Engines from Rolls-Royce', 'Two versions: A350-900 and the longer A350-1000', 'Room for about 300 to 400 people', 'A special version flies from Singapore to New York, around 18 hours in one go', 'Qatar Airways was the first to use it, in 2015'],
        a380: ['First flight: 2005', 'Wingspan about 80 meters, length 73 meters, height 24 meters (like a house with 8 floors)', 'Up to 575 tons at takeoff', '22 wheels', 'Approved for up to 853 people', 'Most belong to the airline Emirates', 'The last one was delivered in 2021'],
        b707: ['First flight: 1957', 'The airline Pan Am put it into service in 1958', 'Room for about 140 to 190 people', 'Four engines under the swept wings', 'US presidents flew in it too', 'With it began the famous series of Boeing names 707, 727, 737 …'],
        b727: ['First flight: 1963', 'Three engines at the tail', 'Has its own fold-out stairs at the back', 'More than 1800 built', 'Could also land on shorter runways', 'Was built until 1984'],
        b737: ['First flight: 1967', 'More than 11,000 delivered', 'Lufthansa was one of the first airlines with the 737, in 1968', 'Four generations: Original, Classic, NG and MAX', 'Room for about 100 to 230 people, depending on the version', 'Many have upturned wing tips (winglets), which saves fuel'],
        b747: ['First flight: 1969', 'More than 1500 built, the last one was delivered in 2023', 'The longest version, the 747-8, is 76 meters long', 'Room for about 400 to 500 people', 'The "Air Force One" of the US president was a 747 for decades', 'A converted 747 carried the Space Shuttle on its back', 'On the freighter the nose can often be lifted up'],
        b757: ['First flight: 1982', 'About 1050 built', 'Room for about 200 to 280 people', 'Very tall landing gear legs', 'Very powerful: it climbs especially fast', 'Pilots of the 757 may fly the 767 with the same training'],
        b767: ['First flight: 1981', 'Seats mostly 2 – 3 – 2', 'One of the first two-engine planes to fly regularly across the Atlantic', 'In 1983 a 767 ran out of fuel and the pilots landed it as a glider ("Gimli Glider")', 'The KC-46 tanker was developed from it'],
        b777: ['First flight: 1994', 'The 777-300ER is about 74 meters long', 'A fan on the biggest engine is over 3 meters wide', 'Each main landing gear has 6 wheels', 'Was designed completely on the computer', 'On the new 777X the wing tips can be folded up on the ground'],
        b787: ['First flight: 2009', 'About half of the weight is composites like carbon', 'The windows go dark at the push of a button, there are no blinds', 'The zigzags at the back of the engines make them quieter', 'Versions: 787-8, 787-9 and 787-10', 'The Japanese airline ANA was the first to use it, in 2011'],
        c152: ['First flight: 1977', 'About 7500 built', 'Successor of the Cessna 150', 'Cruising speed about 200 km/h', 'Two seats: student and instructor', 'Wings on top, so you can see down well'],
        cessna: ['First flight: 1955', 'More than 44,000 built', 'Cruising speed about 220 km/h', 'In 1958/59 a 172 stayed in the air for almost 65 days, refueled from a moving truck', 'In 1987 the young pilot Mathias Rust landed a 172 in the middle of Moscow', 'Mostly has fixed landing gear that does not fold up'],
        c182: ['First flight: 1956', 'More than 23,000 built', 'Nickname "Skylane"', 'Has an adjustable propeller', 'Four seats', 'Popular with skydivers'],
        c208: ['First flight: 1982', 'Room for about 9 to 14 people', 'With floats it can land on water', 'The parcel service FedEx has a great many of them', 'Cruising speed about 340 km/h', 'Under the belly there often hangs a big luggage pod'],
        c337: ['Nickname "Skymaster"', 'The first model of this design flew in 1961', 'If one engine fails, the plane does not pull to the side', 'The military called its version O-2 and used it for observing', 'The landing gear can be folded up'],
        eurofighter: ['First flight: 1994 in Manching (Bavaria)', 'More than twice the speed of sound', 'Delta wings and two small wings at the front ("canards")', 'There is a one-seat and a two-seat version', 'With the air force in Germany since about 2003'],
        f16: ['First flight: 1974', 'More than 4600 built', 'Nickname "Fighting Falcon"', 'The canopy is one piece, so the pilot has a great view', 'It is flown with a stick on the side', 'The aerobatic team "Thunderbirds" flies it'],
        f14: ['First flight: 1970', 'Nickname "Tomcat"', 'Two people on board', 'Famous from the film "Top Gun" (1986)', 'More than twice the speed of sound', 'The US Navy retired it in 2006'],
        f22: ['First flight: 1997', 'Nickname "Raptor" (bird of prey)', 'Only the US Air Force has it', 'Fewer than 200 built', 'Can fly faster than sound without afterburner', 'The nozzles can swivel, which makes it extremely agile'],
        f35: ['First flight: 2006', 'Nickname "Lightning II"', 'F-35A: normal runway, F-35B: short takeoff and vertical landing, F-35C: for aircraft carriers', 'The helmet shows the pilot images from cameras all around the plane', 'More than 1000 built'],
        a10: ['First flight: 1972', 'Nickname "Warthog"', 'The engines sit high at the back, protected from dirt', 'The pilot sits in a protective titanium tub', 'Can keep flying even with heavy damage'],
        sr71: ['First flight: 1964', 'Over 3000 km/h fast', 'Flew at about 25 kilometers altitude', 'The outer skin got several hundred degrees hot, so it is made mostly of titanium', 'In 1974 from New York to London in just under 2 hours', 'The crew wore suits like astronauts', 'Only 32 built'],
        b2: ['First flight: 1989', 'Wingspan about 52 meters', 'No body like other planes and no tail fin: a "flying wing"', 'Only 21 built', 'One of the most expensive planes in the world'],
        b52: ['First flight: 1952', 'Eight engines in four pairs', 'Wingspan about 56 meters', 'The last one was built in 1962', 'Is meant to fly until the 2050s, then it will have been in service for about 100 years'],
        v22: ['First flight: 1989', 'Nickname "Osprey"', 'About 500 km/h fast, much faster than a helicopter', 'Wings and rotors can be folded together on ships'],
        an225: ['First flight: 1988', 'Name: "Mriya", which means "dream"', 'Six engines', 'Wingspan about 88 meters, almost as long as a football field', 'Was allowed to weigh up to 640 tons at takeoff', 'Built to carry the Soviet space shuttle "Buran"'],
        an124: ['First flight: 1982', 'Nickname "Ruslan"', 'Carries well over 100 tons', 'Can "kneel down" at the front to make loading easier', 'Ramp at the front and at the back', '24 wheels'],
        c5: ['First flight: 1968', 'Nickname "Galaxy"', 'Wingspan about 68 meters', 'Carries over 100 tons, even big tanks', '28 wheels', 'Up top there is a separate deck for people'],
        c17: ['First flight: 1991', 'Nickname "Globemaster III"', 'Carries about 77 tons', 'With reverse thrust it can even taxi backwards', 'Winglets at the wing tips'],
        c130: ['First flight: 1954', 'More than 2500 built', 'Four turboprop engines', 'With skis it lands in Antarctica', 'In 1963 one even landed on an aircraft carrier', 'Has been built for over 70 years'],
        a400m: ['First flight: 2009', 'Carries about 37 tons', 'Each turboprop has about 11,000 horsepower', 'Each propeller has 8 blades', 'Final assembly in Seville (Spain)', 'In Germany it is based in Wunstorf', 'Can also refuel other planes in the air'],
        wright: ['Place: Kitty Hawk in the USA', 'The first flight was about 37 meters long, Orville flew', 'On the same day Wilbur managed about 260 meters in 59 seconds', 'The pilot lay on his stomach', 'Engine with only about 12 horsepower', 'A small piece of its wood and cloth was on the Moon with Apollo 11 in 1969', 'Today the original is in a museum in Washington'],
        ju52: ['First flight: 1930, at first with only one engine', 'The version with three engines became famous', 'Room for about 17 passengers', 'About 4800 built', 'Built by the company Junkers in Dessau'],
        spitfire: ['First flight: 1936', 'Designed by Reginald Mitchell', 'About 20,000 built', 'Engine: mostly the "Merlin" from Rolls-Royce', 'About 600 km/h fast'],
        concorde: ['First flight: 1969', 'Built by Great Britain and France together', 'Only 20 built', 'Room for about 100 people', 'Flew at about 18 kilometers altitude: you could see the curve of the Earth', 'Because of the heat it became up to about 25 centimeters longer in flight', 'Fastest flight New York – London: under 3 hours']
    };

    // Allgemeines Wissen rund ums Fliegen
    const KNOWLEDGE = [
        ['Why does a plane fly?', ['Four forces act: lift (up), weight (down), thrust (forward) and drag (backward)', 'The wings push the air down, which pushes the plane up', 'On top of the wing the air pressure is lower than below', 'Takeoff and landing are best done into the wind']],
        ['The parts of a plane', ['Fuselage: the "body" with the people and cargo inside', 'Ailerons (on the outside of the wing): the plane tilts to the side', 'Elevator (at the back, horizontal): nose up or down', 'Rudder (at the back, vertical): nose to the left or right', 'Flaps: more lift, so you can land slowly', 'Spoilers: panels on top of the wing that brake after landing', 'Winglets: upturned wing tips, they save fuel']],
        ['Registration: where does the plane come from?', ['D- = Germany', 'OE- = Austria', 'HB- = Switzerland (and Liechtenstein)', 'F- = France', 'G- = Great Britain', 'I- = Italy', 'EC- = Spain', 'N = USA', 'C- = Canada', 'JA = Japan', 'VH- = Australia']],
        ['Understanding the short names', ['Airbus names start with A3.. or A2..', 'Boeing airliners are called 7?7', 'US military: F = fighter, B = bomber, C = transport (cargo), A = attack, V = vertical takeoff']],
        ['Amazing facts', ['The "black box" is actually orange so that it is easier to find', 'Airliners are struck by lightning every now and then and can take it', 'Windows are round because cracks form more easily at corners', 'The small hole in the window balances the air pressure between the panes', 'Pilot and co-pilot often get different meals so that they do not both get sick', 'At 10 kilometers altitude it is about −50 °C outside', 'Contrails are mostly ice crystals from the water vapor of the engines', 'Radio alphabet: Alfa, Bravo, Charlie, Delta, Echo, Foxtrot …']]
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
        return [img, element('small', 'photo-credit', `Photo: ${plane.credit}, Wikimedia Commons`)];
    }

    document.querySelectorAll('[data-plane]').forEach(figure => figure.prepend(...photo(figure.dataset.plane)));

    const nav = document.getElementById('guideNav');
    const content = document.getElementById('guidePlanes');
    [{ id: 'duell', title: 'Airbus or Boeing?' }, ...SECTIONS,
        { id: 'leitwerke', title: 'Tails' }, { id: 'wissen', title: 'Flight knowledge' }].forEach(({ id, title }) => {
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
            const tip = element('p', 'plane-tip', `💡 How to recognize it: ${window.planeTips[planeId]}`);
            card.append(element('h3', '', planeById(planeId).answers[0]), ...photo(planeId), tip, element('p', '', text),
                element('h4', '', '📋 Facts'), list(FACTS[planeId]));
            section.appendChild(card);
        });
        content.appendChild(section);
    });

    // Die Leitwerke aus dem Quiz "Welche Fluglinie?"
    const tails = element('section');
    tails.id = 'leitwerke';
    tails.appendChild(element('h2', '', '🛫 Airline tails'));
    window.airlines.forEach(({ id, answers }) => {
        const card = element('article', 'guide-card');
        card.append(element('h3', '', answers[0]), ...photo(id), element('p', 'plane-tip', `💡 ${window.planeTips[id]}`),
            element('p', 'airline-meaning', window.airlineMeanings[id]));
        tails.appendChild(card);
    });

    const knowledge = element('section');
    knowledge.id = 'wissen';
    knowledge.appendChild(element('h2', '', '🧠 Flight knowledge'));
    KNOWLEDGE.forEach(([title, items]) => {
        const card = element('article', 'guide-card');
        card.append(element('h3', '', title), list(items));
        knowledge.appendChild(card);
    });
    const quiz = element('a', 'guide-back', '→ To the airline quiz');
    quiz.href = 'index.html?app=flugzeug#fluglinien';
    tails.appendChild(quiz);
    content.append(tails, knowledge);
})();
