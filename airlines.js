// Leitwerk-Quiz "Welche Fluglinie?": Fotos von Wikimedia Commons (braucht Internet).
// Ausschnitte liegen im Ordner "leitwerke".
// Muss nach planes.js geladen werden.
(function () {
    const BASE = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';

    // Was der Name und das Zeichen bedeuten: [Name, Zeichen]
    const MEANINGS = {
        lufthansa: ['"Luft" and "Hanse": "Luft" is German for air, and the Hanse was an old league of trading cities.',
            'The crane is a lucky bird. It flies far and with stamina, which is how the airline wants to be. It was drawn as early as 1918.'],
        swiss: ['"Swiss" means from Switzerland. It is the successor of Swissair.',
            'The white cross on red comes from the Swiss flag. It shows the homeland and stands for Swiss quality.'],
        british: ['"British Airways" means the airways of Britain.',
            'The waving band is a piece of the "Union Jack", the British flag.'],
        emirates: ['Named after the United Arab Emirates: seven emirates that together form one country. The airline is from Dubai.',
            'The waves have the colors of the national flag, like a flag in the wind.'],
        qatar: ['The airline of the country of Qatar.',
            'The oryx antelope is the national animal of Qatar. It lives in the desert and stands for the homeland.'],
        turkish: ['"Turkish Airlines" means airlines of Turkey.',
            'The wild goose stands for long journeys, because it flies very high and very far.'],
        ryanair: ['Named after Tony Ryan, one of the founders.',
            'The harp is the symbol of Ireland, the airline\'s home country. The figure on it has wings, which fits flying.'],
        delta: ['From the Mississippi Delta in the USA. That is where the company started by spraying fields from the air.',
            'The triangle looks like the Greek letter delta (Δ) and reminds you of swept plane wings.'],
        american: ['"American Airlines" means airlines of America.',
            'The stripes in red, white and blue stand for the flag of the USA.'],
        qantas: ['Short for "Queensland and Northern Territory Aerial Services", air services for two regions of Australia.',
            'The kangaroo is a symbol of Australia. It can jump far, so the airline is also called the "flying kangaroo".'],
        iberia: ['Named after the Iberian Peninsula, where Spain and Portugal lie.',
            'Red and yellow are the colors of Spain. On the old logo "IB" stands for Iberia and the crown shows that Spain is a kingdom.'],
        etihad: ['"Etihad" is Arabic and means "union". The airline is from Abu Dhabi.',
            'The falcon comes from the coat of arms of the United Arab Emirates. It stands for strength and pride, and falconry has an old tradition there.'],
        airnz: ['"Air New Zealand" means air of New Zealand.',
            'The koru is a fern frond that is just unrolling. For the Maori it means new life, growth and a new beginning.'],
        cathay: ['"Cathay" is an old name for China, "Pacific" is the Pacific Ocean. The airline is from Hong Kong.',
            'The brush stroke looks like a bird\'s wing and reminds you of Chinese calligraphy.'],
        sas: ['"SAS" stands for "Scandinavian Airlines System". Sweden, Denmark and Norway founded the airline together in 1946.',
            'The logo is simply the three initials, big and white on blue.'],
        pegasus: ['Named after Pegasus, the winged horse from Greek myths. It is a low-cost airline from Turkey.',
            'It used to be the winged horse, an animal that can fly. Today the name is written in red on yellow.'],
        ajet: ['The "A" comes from AnadoluJet, the airline\'s old name. Anadolu means Anatolia. It belongs to Turkish Airlines.',
            'The white shapes form an "A", the first letter of AJet.'],
        airfrance: ['"Air France" means air of France.',
            'The stripes have the colors of the French flag: blue, white, red.'],
        klm: ['"Koninklijke Luchtvaart Maatschappij" means "Royal Aviation Company". It was founded in 1919.',
            'The crown shows that the airline is "royal". The Netherlands is a kingdom.'],
        united: ['"United" means joined together. The airline is from the USA.',
            'The globe shows that the airline flies all over the world. It came from the former airline Continental.'],
        aircanada: ['"Air Canada" means air of Canada.',
            'The maple leaf is the symbol of Canada and is also on the flag.'],
        easyjet: ['"Easy" means simple: flying should be easy and cheap.',
            'Orange is the company\'s signature color. It should stand out and look cheerful.'],
        aerlingus: ['Comes from the Irish "aer loingeas", which means "air fleet".',
            'The three-leaf clover (shamrock) is a symbol of Ireland.'],
        korean: ['"Korean Air" means air of Korea.',
            'The circle (taegeuk) is also on the flag of South Korea and means balance, like yin and yang.'],
        elal: ['"El Al" is Hebrew and means roughly "upward" or "skyward".',
            'The star and stripes come from the flag of Israel.'],
        airchina: ['"Air China" means air of China.',
            'It is a phoenix, a mythical bird that brings luck. It also looks like the letters "VIP".'],
        chinaairlines: ['Despite the name, the airline is from Taiwan.',
            'The plum blossom is the national flower of Taiwan. It also blooms in winter and stands for perseverance.'],
        eurowings: ['"Euro" for Europe and "wings" for wings. It belongs to Lufthansa.',
            'The shapes look like parts of a wing in motion.'],
        tui: ['TUI stood for "Touristik Union International", a travel company.',
            'The "smile" looks like a smile (and also like a T): holidays should make you happy.'],
        jetblue: ['"Jet" for jet plane and "Blue" for the color blue. It is from the USA.',
            'Blue is the company color. Every tail pattern is a little different.'],
        wizzair: ['"Wizz" sounds like something that whizzes past quickly. A low-cost airline from Hungary.',
            'The strong colors are meant to stand out and look modern.'],
        singapore: ['The airline of the city-state of Singapore.',
            'The bird is called the "Silver Kris". It comes from the kris, a traditional dagger of the region.'],
        edelweiss: ['A holiday airline from Switzerland, named after the flower.',
            'The edelweiss is a famous flower of the Alps, and red and white are the Swiss colors.'],
        icelandair: ['"Iceland" is the country in the North Atlantic.',
            'These are curved wings. The color reminds you of the midnight sun.'],
        finnair: ['"Finn" for Finland and "air" for air.',
            'Blue and white are the colors of Finland: snow and lakes.'],
        thai: ['The airline of Thailand.',
            'It reminds you of an orchid, of silk and of the roofs of temples in Thailand.'],
        chinasouthern: ['"Southern" means from the south: the airline is from southern China.',
            'It is the blossom of the kapok tree, the symbol of the city of Guangzhou.'],
        garuda: ['The garuda is a big mythical bird and the heraldic animal of Indonesia.',
            'The stripes are the wings of the garuda. They also remind you of ocean waves.'],
        malaysia: ['The airline of Malaysia.',
            'It is the "wau", a traditional moon kite that people fly in Malaysia.'],
        hawaiian: ['The airline from Hawaii.',
            'The woman is called "Pualani", which means "flower of the sky".'],
        alaska: ['Named after Alaska, the northernmost state of the USA.',
            'It shows a native person of Alaska and stands for the people there.'],
        aeromexico: ['"Aero" for flight and "México" for Mexico.',
            'It is an Aztec eagle warrior. The elite warriors wore helmets like eagle heads.'],
        egyptair: ['"Egypt Air" means air of Egypt.',
            'It is Horus, the sky god of the ancient Egyptians, with the head of a falcon.'],
        saudia: ['The airline of Saudi Arabia.',
            'This is the coat of arms of Saudi Arabia: the palm tree stands for life and growth, the swords for strength.'],
        southwest: ['"Southwest" is a direction: it began in Texas.',
            'The warm colors are meant to remind you of the south and good mood.'],
        aegean: ['Named after the Aegean Sea, the sea between Greece and Turkey.',
            'The birds are seagulls, like you see over the sea in Greece.'],
        jal: ['"JAL" is short for "Japan Airlines".',
            'In Japan the crane stands for luck and long life. The red arc reminds you of the rising sun.'],
        lot: ['"Lot" is Polish and means "flight".',
            'The flying crane has been the logo since about 1930 and stands for safe, far flying.'],
        ethiopian: ['"Ethiopian" means from Ethiopia.',
            'The colors are those of the flag of Ethiopia, and the lion is an old symbol of the country.'],
        airindia: ['"Air India" means air of India.',
            'The rays are meant to remind you of the wheel on the Indian flag and of the sun.'],
        vietnam: ['The airline of Vietnam.',
            'The lotus is the national flower of Vietnam.'],
        austrian: ['"Austrian" means from Austria.',
            'Red-white-red are the colors of Austria. The arrow stands for flying and speed.'],
        westjet: ['"West" for west: the airline is from Calgary in western Canada.',
            'The stripes are meant to show movement and lift-off.'],
        frontier: ['"Frontier" means border land, like the Wild West.',
            'The animals live in America, and every plane has its own one with its own name.'],
        norwegian: ['"Norwegian" means from Norway.',
            'The portraits honor famous people, mostly from Scandinavia.'],
        latam: ['Created from two airlines: LAN (Chile) and TAM (Brazil).',
            'The shape looks like South America, folded.'],
        avianca: ['Short for "Aerovías del Continente Americano". From Colombia.',
            'The warm colors remind you of a bird and of Colombia.'],
        copa: ['Short for "Compañía Panameña de Aviación". From Panama.',
            'The lines show the globe and the many flight connections.'],
        aerolineas: ['"Aerolíneas Argentinas" means Argentine airlines.',
            'The bird is a condor. Light blue and white are the colors of Argentina.'],
        fiji: ['The airline of Fiji in the South Pacific.',
            'These are traditional "masi" patterns from the Fiji Islands.'],
        airtahiti: ['"Nui" means "big" in Tahitian.',
            'The tiare blossom is the symbol of Tahiti.'],
        philippine: ['The airline of the Philippines.',
            'The sun comes from the flag of the Philippines, and the triangles look like sails or wings.'],
        asiana: ['Comes from "Asia". From South Korea.',
            'The stripes remind you of the colorful sleeves of traditional Korean clothing.'],
        hainan: ['Named after Hainan, an island in the south of China.',
            'The logo reminds you of a mythical bird that brings luck.'],
        srilankan: ['The airline of the island of Sri Lanka.',
            'It is the tail of a peacock.'],
        pakistan: ['"PIA" stands for "Pakistan International Airlines".',
            'The patterns show traditional art from the regions of Pakistan.'],
        oman: ['The airline of the country of Oman.',
            'It reminds you of the smoke of frankincense and of wings. Oman is famous for frankincense.'],
        kuwait: ['The airline of the country of Kuwait.',
            'The flying bird is the airline\'s old logo.'],
        jordan: ['"Royal Jordanian" means belonging to the king of Jordan.',
            'The crown stands for the Kingdom of Jordan.'],
        mea: ['"Middle East" is a region in Asia. The airline is from Lebanon.',
            'The Lebanese cedar is also on the flag of Lebanon.'],
        maroc: ['"Royal Air Maroc" means royal air of Morocco.',
            'The green five-pointed star is also on the flag of Morocco.'],
        kenya: ['"Kenya" is the country in East Africa.',
            'The K stands for Kenya, and the colors come from the flag.'],
        southafrican: ['"South African" means from South Africa.',
            'This is the South African flag with a sun.'],
        mauritius: ['The airline of the island of Mauritius.',
            'The stripes remind you of the tail of a tropicbird.'],
        mongolian: ['"MIAT" is the Mongolian abbreviation for "Mongolian Civil Aviation".',
            'The horse is very important in Mongolia. It stands for freedom and speed.'],
        uzbekistan: ['The airline of Uzbekistan.',
            'It is the Humo, a mythical bird that brings luck.'],
        aeroflot: ['Russian for "air fleet".',
            'It is the flag of Russia, waving in the wind.'],
        airbaltic: ['Named after the Baltic region. The airline is from Latvia.',
            'The striking green is the signature color.'],
        airserbia: ['"Air Serbia" means air of Serbia.',
            'The double-headed eagle is on the coat of arms of Serbia.'],
        croatia: ['"Croatia" is the country in southeast Europe.',
            'The checkerboard pattern is the symbol of Croatia.'],
        brussels: ['The airline from Brussels in Belgium.',
            'The dots form a "b" like Brussels.'],
        condor: ['The condor is a huge bird from South America. A German holiday airline.',
            'The stripes remind you of beach umbrellas, beach towels and deck chairs on holiday.'],
        tunisair: ['The airline of Tunisia.',
            'The gazelle stands for speed and grace.']
    };
    window.airlineMeanings = {};

    // Kennung, richtige Namen, woran man es erkennt, Fotos
    window.airlines = [
        ["lufthansa", ["Lufthansa"],
            "A crane in a circle on a dark blue tail (earlier: a yellow circle with a blue stripe).",
            [
                ["a/a1/D-ABVH_Boeing_747_Lufthansa_Tail_%288634801352%29.jpg/500px-D-ABVH_Boeing_747_Lufthansa_Tail_%288634801352%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/3b/D-AIDV_Airbus_A321_Lufthansa_in_Retro_Colours_Tail_%288634611360%29.jpg/500px-D-AIDV_Airbus_A321_Lufthansa_in_Retro_Colours_Tail_%288634611360%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["swiss", ["Swiss","Swiss Air","Swissair"],
            "A white cross on red, like the Swiss flag.",
            [
                ["1/11/Swiss_International_Air_Lines_%28SWISS%29_Airplane_Tail_-_Feb_2013.jpg/500px-Swiss_International_Air_Lines_%28SWISS%29_Airplane_Tail_-_Feb_2013.jpg", "WestportWiki (CC BY-SA 3.0)"]
            ]],
        ["british", ["British Airways","British","BA"],
            "A curved band in red, white and blue, like a piece of the British flag.",
            [
                ["e/e2/British_Airways_tail_fin_-_geograph.org.uk_-_3994296.jpg/500px-British_Airways_tail_fin_-_geograph.org.uk_-_3994296.jpg", "Thomas Nugent (CC BY-SA 2.0)"],
                ["c/cf/Uk_nov_2010_037_%285219780832%29.jpg/500px-Uk_nov_2010_037_%285219780832%29.jpg", "Tim  Pearce (CC BY 2.0)"],
                ["3/32/G-EUPM_Airbus_A319_British_Airways_Tail_%2812291135223%29.jpg/500px-G-EUPM_Airbus_A319_British_Airways_Tail_%2812291135223%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["emirates", ["Emirates"],
            "Waves in the colors of the flag of the United Arab Emirates: red, green, white and black.",
            [
                ["0/02/Airbus_A380_%28Emirates%29_%285651291768%29.jpg/500px-Airbus_A380_%28Emirates%29_%285651291768%29.jpg", "Craig Sunter (CC BY 2.0)"]
            ]],
        ["qatar", ["Qatar Airways","Qatar","Katar"],
            "The head of an oryx antelope in maroon.",
            [
                ["1/19/A7-HHH_Airbus_A345_Qatar_Airways_Tail_%2812699111583%29.jpg/500px-A7-HHH_Airbus_A345_Qatar_Airways_Tail_%2812699111583%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/bc/A7-BCB_Boeing_788_QATAR_Tail_%2812992463765%29.jpg/500px-A7-BCB_Boeing_788_QATAR_Tail_%2812992463765%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["8/8c/A7-ABY_A300F_Qatar_Cargo_tail_%284543161233%29_%283%29.jpg/500px-A7-ABY_A300F_Qatar_Cargo_tail_%284543161233%29_%283%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["turkish", ["Turkish Airlines","Turkish","Türkisch Airlines"],
            "A white wild goose in a circle on a red background.",
            [
                ["d/d7/TC-JJG_Boeing_777_Turkish_Airlines_Tail_%288185281678%29.jpg/500px-TC-JJG_Boeing_777_Turkish_Airlines_Tail_%288185281678%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["5/54/TC-JRN_Airbus_A321_Turkish_Airlines_Tail_%288633650011%29.jpg/500px-TC-JRN_Airbus_A321_Turkish_Airlines_Tail_%288633650011%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/63/TC-JGH_Boeing_737_Turkish_Airlines_Tail_%287979392311%29.jpg/500px-TC-JGH_Boeing_737_Turkish_Airlines_Tail_%287979392311%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ryanair", ["Ryanair"],
            "A yellow harp as a figure with wings on a dark blue background. The harp stands for Ireland.",
            [
                ["6/6e/EI-DPC_Boeing_737_Ryanair_in_%22Comunitat_Valenciana%22_Colours_Tail_%288557265947%29.jpg/500px-EI-DPC_Boeing_737_Ryanair_in_%22Comunitat_Valenciana%22_Colours_Tail_%288557265947%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["delta", ["Delta","Delta Air Lines","Delta Airlines"],
            "A big triangle in two shades of red on blue.",
            [
                ["c/c2/N842MH_Boeing_767_DELTA_Tail_%287976222769%29.jpg/500px-N842MH_Boeing_767_DELTA_Tail_%287976222769%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["2/25/2_x_Delta_A330_tail_%284535564116%29.jpg/500px-2_x_Delta_A330_tail_%284535564116%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["american", ["American Airlines","American"],
            "Red, white and blue stripes like the flag of the USA.",
            [
                ["4/40/Tailfin_AA_B787-9_%28N836AA%29.jpg/500px-Tailfin_AA_B787-9_%28N836AA%29.jpg", "Radomianin (CC BY-SA 4.0)"]
            ]],
        ["qantas", ["Qantas"],
            "A white kangaroo on a red background. Qantas is from Australia.",
            [
                ["c/c8/Qantas_tail%2C_with_a_Cathay_Pacific_in_the_background.jpg/500px-Qantas_tail%2C_with_a_Cathay_Pacific_in_the_background.jpg", "Matt Blank (CC BY 2.0)"]
            ]],
        ["iberia", ["Iberia"],
            "Red and yellow, the colors of Spain (older: the letters \"IB\" with a crown).",
            [
                ["a/ac/EC-LEV_Airbus_A340_Iberia_Tail_%288164230163%29.jpg/500px-EC-LEV_Airbus_A340_Iberia_Tail_%288164230163%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b3/EC-IXD_Airbus_A321_Iberia_Tail_%2813892991963%29.jpg/500px-EC-IXD_Airbus_A321_Iberia_Tail_%2813892991963%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/38/EC-JAZ_Airbus_A319_Iberia_Tail_%2812291354954%29.jpg/500px-EC-JAZ_Airbus_A319_Iberia_Tail_%2812291354954%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["etihad", ["Etihad","Etihad Airways"],
            "The coat of arms with the falcon and fine stripes.",
            [
                ["3/39/A6-EII_Airbus_A320_Etihad_Tail_%287955209826%29.jpg/500px-A6-EII_Airbus_A320_Etihad_Tail_%287955209826%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["9/9e/Etihad_Tail_Line_Up_%287922111798%29.jpg/500px-Etihad_Tail_Line_Up_%287922111798%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airnz", ["Air New Zealand","Neuseeland"],
            "The \"koru\", a curled-up fern, a Maori symbol.",
            [
                ["6/67/Auckland_airport_-_the_hub_of_Air_New_Zealand%2C_July_11%2C_2012_%287840311130%29.jpg/500px-Auckland_airport_-_the_hub_of_Air_New_Zealand%2C_July_11%2C_2012_%287840311130%29.jpg", "Aero Icarus (CC BY-SA 2.0)"]
            ]],
        ["cathay", ["Cathay Pacific","Cathay"],
            "A white brush stroke that looks like a bird's wing, on dark green.",
            [
                ["3/35/B-HKU_Boeing_747_Cathay_Pacific_Tail_%289328188533%29.jpg/500px-B-HKU_Boeing_747_Cathay_Pacific_Tail_%289328188533%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/4a/B-LIF_Boeing_B744F_Cathay_Pacific_Cargo_Tail_%2812243272136%29.jpg/500px-B-LIF_Boeing_B744F_Cathay_Pacific_Cargo_Tail_%2812243272136%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["sas", ["SAS","Scandinavian Airlines"],
            "The white letters \"SAS\" on a dark blue tail.",
            [
                ["e/ef/SE-DTH_Boeing_737_SAS_Scandinavian_Airlines_Tail_%289563917953%29.jpg/500px-SE-DTH_Boeing_737_SAS_Scandinavian_Airlines_Tail_%289563917953%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["0/02/SAS_A330-300_tail_crop.jpg/500px-SAS_A330-300_tail_crop.jpg", "Jhz94, Lämpel (CC BY 3.0)"],
                ["9/91/SAS_tailfin.jpg/500px-SAS_tailfin.jpg", "Flygklubben (CC BY-SA 4.0)"]
            ]],
        ["pegasus", ["Pegasus","Pegasus Airlines"],
            "A yellow tail, today with the red lettering, earlier with a winged horse.",
            [
                ["leitwerke/pegasus-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), cropped"],
                ["3/39/TC-AEP_Boeing_738WL_Pegasus_Tail_%2812325856885%29.jpg/500px-TC-AEP_Boeing_738WL_Pegasus_Tail_%2812325856885%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ajet", ["AJet","A Jet","AnadoluJet"],
            "A light blue tail with a white \"A\" made of three stripes.",
            [
                ["leitwerke/ajet-1.jpg", "MarcelX42 (CC BY-SA 4.0), cropped"],
                ["leitwerke/ajet-2.jpg", "MarcelX42 (CC BY-SA 4.0), cropped"]
            ]],
        ["airfrance", ["Air France"],
            "Slanted stripes in blue and red on white.",
            [
                ["leitwerke/airfrance-1.jpg", "Alf van Beem (public domain), cropped"],
                ["leitwerke/airfrance-2.jpg", "Alf van Beem (public domain), cropped"],
                ["leitwerke/airfrance-3.jpg", "Aero Icarus (CC BY-SA 2.0), cropped"]
            ]],
        ["klm", ["KLM"],
            "A blue crown above the letters \"KLM\".",
            [
                ["leitwerke/klm-1.jpg", "MarcelX42 (CC BY-SA 4.0), cropped"],
                ["leitwerke/klm-2.jpg", "Alf van Beem (CC0), cropped"],
                ["leitwerke/klm-3.jpg", "Alf van Beem (CC0), cropped"]
            ]],
        ["united", ["United","United Airlines"],
            "A globe made of lines on blue.",
            [
                ["leitwerke/united-1.jpg", "Acroterion (CC BY-SA 4.0), cropped"],
                ["leitwerke/united-2.jpg", "Acroterion (CC BY-SA 4.0), cropped"]
            ]],
        ["aircanada", ["Air Canada"],
            "A red maple leaf, today on black in a circle.",
            [
                ["leitwerke/aircanada-1.jpg", "Brian (CC BY-SA 2.0), cropped"],
                ["leitwerke/aircanada-2.jpg", "John Davies - CYOW Airport Watch (GFDL 1.2), cropped"],
                ["leitwerke/aircanada-3.jpg", "Johnny Bin (CC BY-SA 4.0), cropped"]
            ]],
        ["easyjet", ["easyJet","Easy Jet"],
            "A bright orange tail with white lettering.",
            [
                ["leitwerke/easyjet-1.jpg", "MarcelX42 (CC BY-SA 4.0), cropped"]
            ]],
        ["aerlingus", ["Aer Lingus"],
            "A light green shamrock on dark green.",
            [
                ["leitwerke/aerlingus-1.jpg", "Alf van Beem (public domain), cropped"],
                ["leitwerke/aerlingus-2.jpg", "Alf van Beem (public domain), cropped"],
                ["leitwerke/aerlingus-3.jpg", "Chris Lofting (GFDL 1.2), cropped"]
            ]],
        ["korean", ["Korean Air","Koreanair"],
            "A red and blue circle with a swirl on light blue.",
            [
                ["leitwerke/korean-1.jpg", "Bill Larkins (CC BY-SA 2.0), cropped"],
                ["leitwerke/korean-2.jpg", "Bahnfrend (CC BY-SA 4.0), cropped"],
                ["leitwerke/korean-3.jpg", "111 Emergency (CC BY 2.0), cropped"]
            ]],
        ["elal", ["El Al","Elal"],
            "A blue Star of David and blue stripes on white.",
            [
                ["leitwerke/elal-1.jpg", "LLHZ2805 (CC BY-SA 4.0), cropped"],
                ["leitwerke/elal-2.jpg", "LLHZ2805 (CC BY-SA 4.0), cropped"],
                ["leitwerke/elal-3.jpg", "LLHZ2805 (CC BY-SA 4.0), cropped"]
            ]],
        ["airchina", ["Air China"],
            "A red bird made of curved lines on white.",
            [
                ["leitwerke/airchina-1.jpg", "Grahame Hutchison (GFDL 1.2), cropped"],
                ["leitwerke/airchina-2.jpg", "Aleksandr Markin (CC BY-SA 2.0), cropped"]
            ]],
        ["chinaairlines", ["China Airlines"],
            "A big pink blossom.",
            [
                ["leitwerke/chinaairlines-1.jpg", "Ltdccba (CC BY-SA 4.0), cropped"],
                ["leitwerke/chinaairlines-2.jpg", "湯小沅 (CC0), cropped"]
            ]],
        ["eurowings", ["Eurowings"],
            "Big arcs in light blue and maroon.",
            [
                ["leitwerke/eurowings-1.jpg", "Alf van Beem (public domain), cropped"],
                ["leitwerke/eurowings-2.jpg", "Alf van Beem (public domain), cropped"]
            ]],
        ["tui", ["TUI","TUIfly","TUI fly"],
            "A red smile with a dot on light blue.",
            [
                ["leitwerke/tui-1.jpg", "Jon Kolbert (CC BY-SA 3.0), cropped"],
                ["leitwerke/tui-2.jpg", "Jon Kolbert (CC BY-SA 3.0), cropped"]
            ]],
        ["jetblue", ["JetBlue","Jet Blue"],
            "Patterns in many shades of blue.",
            [
                ["leitwerke/jetblue-1.jpg", "Acroterion (CC BY-SA 4.0), cropped"],
                ["leitwerke/jetblue-2.jpg", "Acroterion (CC BY-SA 4.0), cropped"]
            ]],
        ["wizzair", ["Wizz Air","Wizzair","Wizz"],
            "Slanted areas in pink and violet.",
            [
                ["leitwerke/wizzair-1.jpg", "André Gerwing (CC BY-SA 4.0), cropped"],
                ["leitwerke/wizzair-2.jpg", "André Gerwing (CC BY-SA 4.0), cropped"]
            ]],
        ["singapore", ["Singapore Airlines","Singapore","Singapur"],
            "A golden bird on dark blue.",
            [
                ["leitwerke/singapore-1.jpg", "BrokenSphere (CC BY-SA 3.0), cropped"]
            ]],
        ["edelweiss", ["Edelweiss","Edelweiss Air","Edelweiß"],
            "A white alpine flower on red.",
            [
                ["0/03/HB-IHZ_Airbus_A320_edelweiss_Tail_%2812291105013%29.jpg/500px-HB-IHZ_Airbus_A320_edelweiss_Tail_%2812291105013%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["icelandair", ["Icelandair","Island"],
            "A golden-yellow sign like a waving flag on dark blue.",
            [
                ["leitwerke/icelandair-1.jpg", "Eluveitie (CC BY-SA 3.0), cropped"],
                ["leitwerke/icelandair-2.jpg", "Aeroprints.com (CC BY-SA 3.0), cropped"]
            ]],
        ["finnair", ["Finnair"],
            "A big \"F\" in blue (earlier a blue cross).",
            [
                ["2/2a/Tail_of_Finnair_Airbus_A321_OH-LZA.jpg/500px-Tail_of_Finnair_Airbus_A321_OH-LZA.jpg", "Markus Säynevirta (CC BY-SA 4.0)"],
                ["5/56/OH-LZF_tail_at_ARN.jpg/500px-OH-LZF_tail_at_ARN.jpg", "VynedJ (CC BY 4.0)"],
                ["4/40/Embraer_190_%28Finnair%29_%285698039509%29.jpg/500px-Embraer_190_%28Finnair%29_%285698039509%29.jpg", "Craig Sunter (CC BY 2.0)"]
            ]],
        ["thai", ["Thai","Thai Airways"],
            "A shape in gold, pink and violet.",
            [
                ["0/00/Tail_of_Thai_Airways_HS-TJR_%28Boeing_777_-_MSN_34586%29_%289461041688%29.jpg/500px-Tail_of_Thai_Airways_HS-TJR_%28Boeing_777_-_MSN_34586%29_%289461041688%29.jpg", "Umedha Hettigoda (CC BY-SA 2.0)"],
                ["3/37/HS-TGZ_Boeing_744_THAI_Tail_%2812248805813%29.jpg/500px-HS-TGZ_Boeing_744_THAI_Tail_%2812248805813%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b1/Thai_Airbus_A340_tail_and_the_infamous_Conviasa_A340-200_in_the_SR_Technics_hangar%2C_June_15%2C_2012_%287189882973%29.jpg/500px-Thai_Airbus_A340_tail_and_the_infamous_Conviasa_A340-200_in_the_SR_Technics_hangar%2C_June_15%2C_2012_%287189882973%29.jpg", "Aero Icarus (CC BY-SA 2.0)"]
            ]],
        ["chinasouthern", ["China Southern","China Southern Airlines"],
            "A red blossom on blue.",
            [
                ["3/34/B-6139_Airbus_A380_China_Southern_Tail_%2811115491946%29.jpg/500px-B-6139_Airbus_A380_China_Southern_Tail_%2811115491946%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["0/08/B-6136_Airbus_A380_China_Southern_Tail_%2811228277875%29.jpg/500px-B-6136_Airbus_A380_China_Southern_Tail_%2811228277875%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["1/1a/B-6042_Airbus_A319_China_Southern_Tail_%2812189696976%29.jpg/500px-B-6042_Airbus_A319_China_Southern_Tail_%2812189696976%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["garuda", ["Garuda","Garuda Indonesia"],
            "Blue stripes like feathers.",
            [
                ["9/9f/PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287590249008%29.jpg/500px-PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287590249008%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/70/PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287588724338%29.jpg/500px-PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287588724338%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/78/Garuda_Indonesia_Tail.jpg/500px-Garuda_Indonesia_Tail.jpg", "Andi Bibby pradipta (CC BY-SA 4.0)"]
            ]],
        ["malaysia", ["Malaysia Airlines","Malaysia"],
            "A blue (earlier also red) kite as the logo.",
            [
                ["a/a3/9M-MNF_Airbus_A380_Malaysia_Airlines_With_100th_A380_Titles_Tail_%2813892585585%29.jpg/500px-9M-MNF_Airbus_A380_Malaysia_Airlines_With_100th_A380_Titles_Tail_%2813892585585%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["hawaiian", ["Hawaiian Airlines","Hawaiian","Hawaii"],
            "A woman with a red flower in her hair on violet.",
            [
                ["b/bf/N382HA_Airbus_A330_Hawaiian_Tail_%289083360311%29.jpg/500px-N382HA_Airbus_A330_Hawaiian_Tail_%289083360311%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/42/Starr_080207-2256_Hawaiian_Airlines_logo%2C_Kahului_Airport.jpg/500px-Starr_080207-2256_Hawaiian_Airlines_logo%2C_Kahului_Airport.jpg", "Forest &amp; Kim Starr (CC BY 3.0)"]
            ]],
        ["alaska", ["Alaska Airlines","Alaska"],
            "The face of a smiling man with a fur hood.",
            [
                ["5/52/N779AS_Boeing_737_Alaska_Tail_%288911512963%29.jpg/500px-N779AS_Boeing_737_Alaska_Tail_%288911512963%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/6d/N320AS_Boeing_737_Alaska_Tail_%288979892540%29.jpg/500px-N320AS_Boeing_737_Alaska_Tail_%288979892540%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["c/cc/N303AS_Boeing_737_Alaska_Tail_%288979588564%29.jpg/500px-N303AS_Boeing_737_Alaska_Tail_%288979588564%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["aeromexico", ["Aeromexico","Aero Mexico","Aeroméxico"],
            "A head in profile on dark blue.",
            [
                ["c/c3/N851AM_Boeing_737_Aero_Mexico_Tail_%289067875722%29.jpg/500px-N851AM_Boeing_737_Aero_Mexico_Tail_%289067875722%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["egyptair", ["EgyptAir","Egypt Air"],
            "A falcon head in shades of blue.",
            [
                ["3/32/SU-GBU_Airbus_A321_Egypt_Air_Tail_%287955326484%29.jpg/500px-SU-GBU_Airbus_A321_Egypt_Air_Tail_%287955326484%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["saudia", ["Saudia","Saudi Arabian Airlines"],
            "A palm tree and two crossed swords in gold.",
            [
                ["2/24/HZ-SPAG_Dassault_Falcon_F.7X_Saudia_Private_Aviation_Tail_%288559938339%29.jpg/500px-HZ-SPAG_Dassault_Falcon_F.7X_Saudia_Private_Aviation_Tail_%288559938339%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/saudia-1.jpg", "Ken Fielding (CC BY-SA 3.0), cropped"]
            ]],
        ["southwest", ["Southwest","Southwest Airlines"],
            "Stripes in blue, red and orange with the lettering.",
            [
                ["8/87/N618WN_Boeing_737_Southwest_Tail_%288902938779%29.jpg/500px-N618WN_Boeing_737_Southwest_Tail_%288902938779%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b5/N206WN_Boeing_737_Southwest_Tail_%289065198593%29.jpg/500px-N206WN_Boeing_737_Southwest_Tail_%289065198593%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["aegean", ["Aegean","Aegean Airlines"],
            "Two birds as dark swooshes.",
            [
                ["e/ec/Aegean_Air_Tail_%28194527641%29.jpeg/500px-Aegean_Air_Tail_%28194527641%29.jpeg", "Georgios Liakopoulos (CC BY-SA 3.0)"]
            ]],
        ["jal", ["Japan Airlines","JAL"],
            "Red on white: a crane in a circle or a big red arc.",
            [
                ["d/d4/JA306J_Boeing_737_JAL_Japan_Airlines_Tail_%287581413572%29.jpg/500px-JA306J_Boeing_737_JAL_Japan_Airlines_Tail_%287581413572%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["a/ae/JAL_Japan_Airlines_Boeing_737s_Tail_to_Tail_%287581414632%29.jpg/500px-JAL_Japan_Airlines_Boeing_737s_Tail_to_Tail_%287581414632%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["lot", ["LOT","LOT Polish Airlines"],
            "A crane in a circle on dark blue.",
            [
                ["b/b1/SP-LDE_Embraer_170_LOT_Polish_Airlines_Tail_%288634708882%29.jpg/500px-SP-LDE_Embraer_170_LOT_Polish_Airlines_Tail_%288634708882%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ethiopian", ["Ethiopian","Ethiopian Airlines"],
            "Stripes in green, yellow and red with a lion.",
            [
                ["leitwerke/ethiopian-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), cropped"]
            ]],
        ["airindia", ["Air India"],
            "Red and orange sun rays.",
            [
                ["8/8e/VT-ANL_Boeing_788_Air_India_Tail_%2813895269084%29.jpg/500px-VT-ANL_Boeing_788_Air_India_Tail_%2813895269084%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/67/VT-ANJ_Boeing_788_Air_India_Tail_%2813910105624%29.jpg/500px-VT-ANJ_Boeing_788_Air_India_Tail_%2813910105624%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["vietnam", ["Vietnam Airlines","Vietnam"],
            "A golden lotus blossom on blue.",
            [
                ["f/f6/A_Vietnam_Airlines_and_JAL_tail_at_Narita_International_Airport_%28NRT-RJAA%29.jpg/500px-A_Vietnam_Airlines_and_JAL_tail_at_Narita_International_Airport_%28NRT-RJAA%29.jpg", "Hideyuki KAMON (CC BY-SA 2.0)"]
            ]],
        ["austrian", ["Austrian","Austrian Airlines","AUA"],
            "Red-white-red, sometimes with a red arrow.",
            [
                ["leitwerke/austrian-1.jpg", "Anna Zvereva (CC BY-SA 2.0), cropped"],
                ["leitwerke/austrian-2.jpg", "Anna Zvereva (CC BY-SA 2.0), cropped"]
            ]],
        ["westjet", ["WestJet","West Jet"],
            "Slanted stripes in turquoise and dark blue.",
            [
                ["7/7e/C-FIBW_Boeing_737WL_Westjet_Tail_%289076290290%29.jpg/500px-C-FIBW_Boeing_737WL_Westjet_Tail_%289076290290%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["e/eb/WestJet_737-800_C-GJWS_Tail.jpeg/500px-WestJet_737-800_C-GJWS_Tail.jpeg", "RAF-YYC (CC BY-SA 2.0)"],
                ["5/50/WestJet_737-700_C-FWAO_Tail.jpeg/500px-WestJet_737-700_C-FWAO_Tail.jpeg", "RAF-YYC (CC BY-SA 2.0)"]
            ]],
        ["frontier", ["Frontier","Frontier Airlines"],
            "Every tail shows a different animal.",
            [
                ["c/c7/N929FR_Airbus_A319_Frontier_Tail_%287425185584%29.jpg/500px-N929FR_Airbus_A319_Frontier_Tail_%287425185584%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/6e/N919FR_Airbus_A319_Frontier_Tail_%287427775424%29.jpg/500px-N919FR_Airbus_A319_Frontier_Tail_%287427775424%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["9/9e/N904FR_Airbus_A319_Frontier_Tail_%287427151304%29.jpg/500px-N904FR_Airbus_A319_Frontier_Tail_%287427151304%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["norwegian", ["Norwegian"],
            "A red tip and the portrait of a famous person.",
            [
                ["leitwerke/norwegian-1.jpg", "MercerMJ (CC BY-SA 2.0), cropped"]
            ]],
        ["latam", ["LATAM","Latam Airlines"],
            "Big areas in dark blue and red.",
            [
                ["leitwerke/latam-1.jpg", "Anna Zvereva (CC BY-SA 2.0), cropped"],
                ["leitwerke/latam-2.jpg", "Maurice Becker (CC BY-SA 4.0), cropped"]
            ]],
        ["avianca", ["Avianca"],
            "Red, orange and yellow in triangles or a red wing.",
            [
                ["0/07/PR-AVU_Airbus_A320_Avianca_Tail_%288167195972%29.jpg/500px-PR-AVU_Airbus_A320_Avianca_Tail_%288167195972%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/30/PR-ONJ_Airbus_A319_Avianca_Tail_%288141988712%29.jpg/500px-PR-ONJ_Airbus_A319_Avianca_Tail_%288141988712%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["1/18/PR-OCG_-_Airbus_A330-200_-_Avianca_-_Tail_%26_Winglet_view.jpg/500px-PR-OCG_-_Airbus_A330-200_-_Avianca_-_Tail_%26_Winglet_view.jpg", "Dylan Agbagni (CC0)"]
            ]],
        ["copa", ["Copa","Copa Airlines"],
            "A globe made of lines on blue, with gold stripes.",
            [
                ["leitwerke/copa-1.jpg", "Charles (CC BY 2.0), cropped"]
            ]],
        ["aerolineas", ["Aerolineas Argentinas","Aerolíneas","Argentinas"],
            "A stylized bird (condor) or light blue stripes.",
            [
                ["b/b8/LV-CBG_Boeing_737_Aerolineas_Argentinas_Tail_%288164043979%29.jpg/500px-LV-CBG_Boeing_737_Aerolineas_Argentinas_Tail_%288164043979%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/70/LV-CMK_Boeing_737_Aerolineas_Argentinas_Tail_%288163994843%29.jpg/500px-LV-CMK_Boeing_737_Aerolineas_Argentinas_Tail_%288163994843%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/4c/LV-CEK_Airbus_A340_Aerolineas_Argentinas_Tail_%287462595640%29.jpg/500px-LV-CEK_Airbus_A340_Aerolineas_Argentinas_Tail_%287462595640%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["fiji", ["Fiji Airways","Fiji","Fidschi"],
            "Brown and black patterns.",
            [
                ["e/e0/Tail_of_DQ-FJW_at_Sydney_airport_2019.11.16.jpg/500px-Tail_of_DQ-FJW_at_Sydney_airport_2019.11.16.jpg", "DS28 (CC BY-SA 4.0)"]
            ]],
        ["airtahiti", ["Air Tahiti Nui","Air Tahiti","Tahiti"],
            "A white blossom on blue and turquoise.",
            [
                ["leitwerke/airtahiti-1.jpg", "New York-air (CC BY-SA 4.0), cropped"],
                ["leitwerke/airtahiti-2.jpg", "New York-air (CC BY-SA 4.0), cropped"]
            ]],
        ["philippine", ["Philippine Airlines","Philippinen","Philippine"],
            "A blue and red triangle with sun rays.",
            [
                ["d/d7/Philippine_Airlines_tail_logo_%286240416184%29.jpg/500px-Philippine_Airlines_tail_logo_%286240416184%29.jpg", "Michael Coghlan (CC BY-SA 2.0)"]
            ]],
        ["asiana", ["Asiana","Asiana Airlines"],
            "Colorful stripes.",
            [
                ["f/fa/HL7514_Boeing_767_Asiana_Airlines_Tail_%287590728900%29.jpg/500px-HL7514_Boeing_767_Asiana_Airlines_Tail_%287590728900%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["hainan", ["Hainan Airlines","Hainan"],
            "Golden swirls on red.",
            [
                ["9/9a/B-5138_Boeing_738WL_China_Xinhua_Airlines_Tail_%2812188756975%29.jpg/500px-B-5138_Boeing_738WL_China_Xinhua_Airlines_Tail_%2812188756975%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/hainan-1.jpg", "byeangel (CC BY-SA 2.0), cropped"]
            ]],
        ["srilankan", ["SriLankan Airlines","Sri Lanka","SriLankan"],
            "Curved feathers in red, orange and green.",
            [
                ["8/89/4R-ABN_Airbus_A320_SriLankan_Tail_%2812242571593%29.jpg/500px-4R-ABN_Airbus_A320_SriLankan_Tail_%2812242571593%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["pakistan", ["PIA","Pakistan International Airlines","Pakistan"],
            "Colorful patterns, different on every plane.",
            [
                ["8/80/%22Natures_Orchard%22_Pakistan_International_B777_%283456123253%29.jpg/500px-%22Natures_Orchard%22_Pakistan_International_B777_%283456123253%29.jpg", "RHL Images (CC BY-SA 2.0)"]
            ]],
        ["oman", ["Oman Air","Oman"],
            "A white and gold swoosh on turquoise.",
            [
                ["3/37/Oman_Air_tail.JPG/500px-Oman_Air_tail.JPG", "Prateek Karandikar (CC BY-SA 4.0)"]
            ]],
        ["kuwait", ["Kuwait Airways","Kuwait"],
            "A white bird on blue.",
            [
                ["leitwerke/kuwait-1.jpg", "Aeroprints.com (CC BY-SA 3.0), cropped"]
            ]],
        ["jordan", ["Royal Jordanian","Jordanien"],
            "A golden crown on dark grey.",
            [
                ["d/d1/JY-AYP_Airbus_A319_Royal_Jordanian_In_OneWorld_Colours_Tail_%2812292977694%29.jpg/500px-JY-AYP_Airbus_A319_Royal_Jordanian_In_OneWorld_Colours_Tail_%2812292977694%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["mea", ["Middle East Airlines","MEA"],
            "A green tree between red stripes.",
            [
                ["c/cb/Tail_of_MEA_airbus.JPG/500px-Tail_of_MEA_airbus.JPG", "Elie Abi Antoun (CC BY-SA 3.0)"],
                ["b/b4/OD-MED_Airbus_A330_MEA_Tail_%2812255163995%29.jpg/500px-OD-MED_Airbus_A330_MEA_Tail_%2812255163995%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["maroc", ["Royal Air Maroc","Marokko"],
            "A red arc and a green star.",
            [
                ["leitwerke/maroc-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), cropped"],
                ["leitwerke/maroc-2.jpg", "Robin Webster (CC BY-SA 2.0), cropped"]
            ]],
        ["kenya", ["Kenya Airways","Kenia"],
            "A \"K\" in a circle with red and green stripes.",
            [
                ["c/c6/5Y-KQT_B777_Kenya_Airways_tail_%284469744064%29_%283%29.jpg/500px-5Y-KQT_B777_Kenya_Airways_tail_%284469744064%29_%283%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["southafrican", ["South African Airways","South African","Südafrika","SAA"],
            "Colorful triangles like an arrow and a yellow sun.",
            [
                ["c/c3/Airbus_A340-642%2C_South_African_Airways_AN0332990.jpg/500px-Airbus_A340-642%2C_South_African_Airways_AN0332990.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"],
                ["d/d5/South_African_Airways_tail_and_wing_%286017626803%29.jpg/500px-South_African_Airways_tail_and_wing_%286017626803%29.jpg", "Michael Coghlan (CC BY-SA 2.0)"]
            ]],
        ["mauritius", ["Air Mauritius","Mauritius"],
            "Red and white stripes.",
            [
                ["leitwerke/mauritius-1.jpg", "N509FZ (CC BY-SA 4.0), cropped"]
            ]],
        ["mongolian", ["MIAT","Mongolian Airlines","MIAT Mongolian Airlines"],
            "A horse in a yellow circle.",
            [
                ["leitwerke/mongolian-1.jpg", "Nikiforov Konstantin (GFDL 1.2), cropped"]
            ]],
        ["uzbekistan", ["Uzbekistan Airways","Usbekistan","Uzbekistan"],
            "A green bird in a yellow circle.",
            [
                ["6/6c/UK31003_Airbus_A310_Uzbekistan_Tail_%287955202930%29.jpg/500px-UK31003_Airbus_A310_Uzbekistan_Tail_%287955202930%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/uzbekistan-1.jpg", "MarcelX42 (CC BY-SA 4.0), cropped"]
            ]],
        ["aeroflot", ["Aeroflot"],
            "Waving stripes in white, blue and red on dark blue.",
            [
                ["1/19/VP-BAZ_Boeing_767_Aeroflot_Tail_%287976204242%29.jpg/500px-VP-BAZ_Boeing_767_Aeroflot_Tail_%287976204242%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/35/VQ-BOI_Airbus_A321_Aeroflot_Tail_%287976198548%29.jpg/500px-VQ-BOI_Airbus_A321_Aeroflot_Tail_%287976198548%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airbaltic", ["airBaltic","Air Baltic"],
            "A light green tail with the word \"Baltic\".",
            [
                ["0/0c/YL-BBQ_Boeing_B.735_airBaltic.com_Tail_%2812993348164%29.jpg/500px-YL-BBQ_Boeing_B.735_airBaltic.com_Tail_%2812993348164%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airserbia", ["Air Serbia","Serbien"],
            "A white double-headed eagle on red and blue.",
            [
                ["3/31/YU-APC_Airbus_A319_Air_Serbia_Tail_%2813923123103%29.jpg/500px-YU-APC_Airbus_A319_Air_Serbia_Tail_%2813923123103%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["croatia", ["Croatia Airlines","Kroatien"],
            "Red and blue checks.",
            [
                ["9/91/Croatia_Airlines_9A-CQF_tail_at_Zagreb_Airport.jpg/500px-Croatia_Airlines_9A-CQF_tail_at_Zagreb_Airport.jpg", "07 (CC BY-SA 4.0)"],
                ["leitwerke/croatia-1.jpg", "Branko Radovanović (CC BY-SA 4.0), cropped"]
            ]],
        ["brussels", ["Brussels Airlines","Brussels","Brüssel"],
            "Red dots on dark blue.",
            [
                ["2/2d/OO-DWG_BAe.146_Brussels_Airlines_Tail_%289533350264%29.jpg/500px-OO-DWG_BAe.146_Brussels_Airlines_Tail_%289533350264%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["condor", ["Condor"],
            "Wide stripes across the whole plane.",
            [
                ["c/c3/Aussichtspunkt_Ost%2C_Frankfurt_%28P1033491%29.jpg/500px-Aussichtspunkt_Ost%2C_Frankfurt_%28P1033491%29.jpg", "Matti Blume (CC BY-SA 4.0)"]
            ]],
        ["tunisair", ["Tunisair"],
            "A red gazelle made of fine lines.",
            [
                ["c/c2/Tunisair_Express_2.jpg/500px-Tunisair_Express_2.jpg", "TN DIVISION IVAO (CC BY-SA 3.0)"]
            ]]
    ].map(([key, answers, tip, files]) => {
        const id = 'al-' + key;
        window.planeTips[id] = tip;
        const [name, sign] = MEANINGS[key];
        window.airlineMeanings[id] = `🔣 The logo: ${sign}
📖 The name: ${name}`;
        const photos = files.map(([path, credit]) => ({ url: path.startsWith('leitwerke/') ? path : BASE + path, credit }));
        return { id, answers, photos, url: photos[0].url, credit: photos[0].credit };
    });

    // Flugzeug oder Fluglinie mit dieser Kennung
    window.findPlane = id => window.planes.concat(window.airlines).find(entry => entry.id === id);
})();
