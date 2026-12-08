// Leitwerk-Quiz "Welche Fluglinie?": Fotos von Wikimedia Commons (braucht Internet).
// Ausschnitte liegen im Ordner "leitwerke".
// Muss nach planes.js geladen werden.
(function () {
    const BASE = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';

    // Was der Name und das Zeichen bedeuten: [Name, Zeichen]
    const MEANINGS = {
        lufthansa: ["„Luft“ und „Hanse“, ein alter Bund von Handelsstädten.",
            "Der Kranich ist ein Glücksvogel. Er fliegt weit und ausdauernd, so soll auch die Fluglinie sein. Gezeichnet wurde er schon 1918."],
        swiss: ["„Swiss“ ist Englisch für „schweizerisch“. Sie ist die Nachfolgerin der Swissair.",
            "Das weiße Kreuz auf Rot kommt von der Schweizer Flagge. Es zeigt die Heimat und steht für Schweizer Qualität."],
        british: ["„British Airways“ heißt „Britische Luftwege“.",
            "Das wehende Band ist ein Ausschnitt des „Union Jack“, der britischen Flagge."],
        emirates: ["Nach den Vereinigten Arabischen Emiraten: sieben Fürstentümer, die zusammen ein Land bilden. Die Fluglinie kommt aus Dubai.",
            "Die Wellen haben die Farben der Landesflagge, wie eine Fahne im Wind."],
        qatar: ["Die Fluglinie des Landes Katar.",
            "Die Oryx-Antilope ist das Nationaltier von Katar. Sie lebt in der Wüste und steht für die Heimat."],
        turkish: ["„Turkish Airlines“ heißt „Türkische Fluglinien“.",
            "Die Wildgans steht für weite Reisen, denn sie fliegt sehr hoch und sehr weit."],
        ryanair: ["Benannt nach Tony Ryan, einem der Gründer.",
            "Die Harfe ist das Wahrzeichen von Irland, dem Heimatland der Fluglinie. Die Figur daran hat Flügel, passend zum Fliegen."],
        delta: ["Vom Mississippi-Delta in den USA. Dort begann die Firma damit, Felder aus der Luft zu besprühen.",
            "Das Dreieck sieht aus wie der griechische Buchstabe Delta (Δ) und erinnert an schräge Flugzeugflügel."],
        american: ["„American Airlines“ heißt „Amerikanische Fluglinien“.",
            "Die Streifen in Rot, Weiß und Blau stehen für die Flagge der USA."],
        qantas: ["Abkürzung für „Queensland and Northern Territory Aerial Services“, also Flugdienste für zwei Gebiete in Australien.",
            "Das Känguru ist ein Wahrzeichen Australiens. Es kann weit springen, darum nennt man die Fluglinie auch das „fliegende Känguru“."],
        iberia: ["Nach der Iberischen Halbinsel, auf der Spanien und Portugal liegen.",
            "Rot und Gelb sind die Farben Spaniens. Beim alten Zeichen steht „IB“ für Iberia und die Krone dafür, dass Spanien ein Königreich ist."],
        etihad: ["„Etihad“ ist Arabisch und heißt „Vereinigung“. Die Fluglinie kommt aus Abu Dhabi.",
            "Der Falke stammt aus dem Wappen der Vereinigten Arabischen Emirate. Er steht für Stärke und Stolz, und die Falkenjagd hat dort eine alte Tradition."],
        airnz: ["„Air New Zealand“ heißt „Luft Neuseeland“.",
            "Der Koru ist ein Farnblatt, das sich gerade aufrollt. Bei den Maori bedeutet er neues Leben, Wachstum und einen Neuanfang."],
        cathay: ["„Cathay“ ist ein alter Name für China, „Pacific“ ist der Pazifik. Die Fluglinie kommt aus Hongkong.",
            "Der Pinselstrich sieht wie ein Vogelflügel aus und erinnert an chinesische Schreibkunst."],
        sas: ["„SAS“ steht für „Scandinavian Airlines System“. Schweden, Dänemark und Norwegen haben die Fluglinie 1946 zusammen gegründet.",
            "Das Zeichen sind einfach die drei Anfangsbuchstaben, groß und weiß auf Blau."],
        pegasus: ["Benannt nach Pegasos, dem Pferd mit Flügeln aus den griechischen Sagen. Es ist eine Billig-Fluglinie aus der Türkei.",
            "Früher war es das geflügelte Pferd, ein Tier, das fliegen kann. Heute steht der Name in Rot auf Gelb."],
        ajet: ["„A“ kommt von AnadoluJet, so hieß die Fluglinie früher. Anadolu heißt Anatolien. Sie gehört zu Turkish Airlines.",
            "Die weißen Formen bilden ein „A“, den Anfangsbuchstaben von AJet."],
        airfrance: ["„Air France“ heißt „Luft Frankreich“.",
            "Die Streifen haben die Farben der französischen Flagge: Blau, Weiß, Rot."],
        klm: ["„Koninklijke Luchtvaart Maatschappij“ heißt „Königliche Luftfahrtgesellschaft“. Sie wurde 1919 gegründet.",
            "Die Krone zeigt, dass die Fluglinie „königlich“ ist. Die Niederlande sind ein Königreich."],
        united: ["„United“ heißt „vereinigt“. Die Fluglinie kommt aus den USA.",
            "Die Weltkugel zeigt, dass die Fluglinie in die ganze Welt fliegt. Sie kam von der früheren Fluglinie Continental."],
        aircanada: ["„Air Canada“ heißt „Luft Kanada“.",
            "Das Ahornblatt ist das Wahrzeichen Kanadas und steht auch auf der Flagge."],
        easyjet: ["„Easy“ heißt „einfach“: Fliegen soll einfach und günstig sein.",
            "Orange ist die Erkennungsfarbe der Firma. Sie soll auffallen und fröhlich wirken."],
        aerlingus: ["Kommt vom irischen „aer loingeas“, das heißt „Luftflotte“.",
            "Das dreiblättrige Kleeblatt (Shamrock) ist ein Wahrzeichen Irlands."],
        korean: ["„Korean Air“ heißt „Koreanische Luft“.",
            "Der Kreis (Taegeuk) steht auch in der Flagge Südkoreas und bedeutet Gleichgewicht, wie Yin und Yang."],
        elal: ["„El Al“ ist Hebräisch und heißt ungefähr „nach oben“ oder „himmelwärts“.",
            "Stern und Streifen kommen von der Flagge Israels."],
        airchina: ["„Air China“ heißt „Luft China“.",
            "Es ist ein Phönix, ein Sagenvogel, der Glück bringt. Er sieht auch wie die Buchstaben „VIP“ aus."],
        chinaairlines: ["Trotz des Namens kommt die Fluglinie aus Taiwan.",
            "Die Pflaumenblüte ist die Nationalblume von Taiwan. Sie blüht auch im Winter und steht für Durchhalten."],
        eurowings: ["„Euro“ für Europa und „wings“ für Flügel. Sie gehört zur Lufthansa.",
            "Die Formen sehen aus wie Teile eines Flügels in Bewegung."],
        tui: ["TUI stand für „Touristik Union International“, ein Reiseunternehmen.",
            "Das „Smile“ sieht wie ein Lächeln aus (und auch wie ein T): Urlaub soll glücklich machen."],
        jetblue: ["„Jet“ für Düsenflugzeug und „Blue“ für Blau. Sie kommt aus den USA.",
            "Blau ist die Farbe der Firma. Jedes Leitwerk-Muster ist ein bisschen anders."],
        wizzair: ["„Wizz“ klingt wie etwas, das schnell vorbeisaust. Eine Billig-Fluglinie aus Ungarn.",
            "Die kräftigen Farben sollen auffallen und modern wirken."],
        singapore: ["Die Fluglinie des Stadtstaats Singapur.",
            "Der Vogel heißt „Silver Kris“. Er kommt vom Kris, einem traditionellen Dolch der Region."],
        edelweiss: ["Eine Ferien-Fluglinie aus der Schweiz, benannt nach der Blume.",
            "Das Edelweiß ist eine berühmte Blume der Alpen, Rot und Weiß sind die Schweizer Farben."],
        icelandair: ["„Iceland“ ist Englisch für Island.",
            "Es sind geschwungene Flügel. Die Farbe erinnert an die Mitternachtssonne."],
        finnair: ["„Finn“ für Finnland und „air“ für Luft.",
            "Blau und Weiß sind die Farben Finnlands: Schnee und Seen."],
        thai: ["Die Fluglinie Thailands.",
            "Sie erinnert an eine Orchidee, an Seide und an die Dächer von Tempeln in Thailand."],
        chinasouthern: ["„Southern“ heißt „südlich“: Die Fluglinie kommt aus Südchina.",
            "Es ist die Blüte des Kapokbaums, das Wahrzeichen der Stadt Guangzhou."],
        garuda: ["Der Garuda ist ein großer Sagenvogel und das Wappentier Indonesiens.",
            "Die Streifen sind die Flügel des Garuda. Sie erinnern auch an Meereswellen."],
        malaysia: ["Die Fluglinie Malaysias.",
            "Es ist der „Wau“, ein traditioneller Mond-Drachen, den man in Malaysia steigen lässt."],
        hawaiian: ["Die Fluglinie aus Hawaii.",
            "Die Frau heißt „Pualani“, das bedeutet „Blume des Himmels“."],
        alaska: ["Benannt nach Alaska, dem nördlichsten Bundesstaat der USA.",
            "Es zeigt einen Ureinwohner Alaskas und steht für die Menschen dort."],
        aeromexico: ["„Aero“ für Flug und „México“ für Mexiko.",
            "Es ist ein Adlerkrieger der Azteken. Die Elite-Krieger trugen Helme wie Adlerköpfe."],
        egyptair: ["„Egypt Air“ heißt „Luft Ägypten“.",
            "Es ist Horus, der Himmelsgott der alten Ägypter mit dem Kopf eines Falken."],
        saudia: ["Die Fluglinie Saudi-Arabiens.",
            "Das ist das Wappen von Saudi-Arabien: Die Palme steht für Leben und Wachstum, die Säbel für Stärke."],
        southwest: ["„Southwest“ heißt „Südwesten“: Sie begann in Texas.",
            "Die warmen Farben sollen an den Süden und gute Laune erinnern."],
        aegean: ["Benannt nach der Ägäis, dem Meer zwischen Griechenland und der Türkei.",
            "Die Vögel sind Möwen, wie man sie über dem Meer in Griechenland sieht."],
        jal: ["„JAL“ ist die Abkürzung für „Japan Airlines“.",
            "Der Kranich steht in Japan für Glück und langes Leben. Der rote Bogen erinnert an die aufgehende Sonne."],
        lot: ["„Lot“ ist Polnisch und heißt „Flug“.",
            "Der fliegende Kranich ist seit etwa 1930 das Zeichen und steht für sicheres, weites Fliegen."],
        ethiopian: ["„Ethiopian“ heißt „äthiopisch“.",
            "Die Farben sind die der Flagge Äthiopiens, der Löwe ist ein altes Wahrzeichen des Landes."],
        airindia: ["„Air India“ heißt „Luft Indien“.",
            "Die Strahlen sollen an das Rad auf der indischen Flagge und an die Sonne erinnern."],
        vietnam: ["Die Fluglinie Vietnams.",
            "Der Lotus ist die Nationalblume Vietnams."],
        austrian: ["„Austrian“ heißt „österreichisch“.",
            "Rot-Weiß-Rot sind die Farben Österreichs. Der Pfeil steht für Fliegen und Tempo."],
        westjet: ["„West“ für Westen: Die Fluglinie kommt aus Calgary im Westen Kanadas.",
            "Die Streifen sollen Bewegung und Aufschwung zeigen."],
        frontier: ["„Frontier“ heißt „Grenzland“, wie der Wilde Westen.",
            "Die Tiere leben in Amerika, jedes Flugzeug hat sein eigenes mit eigenem Namen."],
        norwegian: ["„Norwegian“ heißt „norwegisch“.",
            "Die Porträts ehren bekannte Menschen, vor allem aus Skandinavien."],
        latam: ["Entstand aus zwei Fluglinien: LAN (Chile) und TAM (Brasilien).",
            "Die Form sieht aus wie Südamerika, in Falten gelegt."],
        avianca: ["Kurz für „Aerovías del Continente Americano“. Aus Kolumbien.",
            "Die warmen Farben erinnern an einen Vogel und an Kolumbien."],
        copa: ["Kurz für „Compañía Panameña de Aviación“. Aus Panama.",
            "Die Linien zeigen die Erdkugel und die vielen Flugverbindungen."],
        aerolineas: ["„Aerolíneas Argentinas“ heißt „Argentinische Fluglinien“.",
            "Der Vogel ist ein Kondor. Hellblau und Weiß sind die Farben Argentiniens."],
        fiji: ["Die Fluglinie von Fidschi in der Südsee.",
            "Es sind traditionelle „Masi“-Muster von den Fidschi-Inseln."],
        airtahiti: ["„Nui“ heißt auf Tahitianisch „groß“.",
            "Die Tiare-Blüte ist das Wahrzeichen von Tahiti."],
        philippine: ["Die Fluglinie der Philippinen.",
            "Die Sonne kommt von der Flagge der Philippinen, die Dreiecke sehen wie Segel oder Flügel aus."],
        asiana: ["Kommt von „Asia“. Aus Südkorea.",
            "Die Streifen erinnern an die bunten Ärmel der traditionellen koreanischen Kleidung."],
        hainan: ["Benannt nach Hainan, einer Insel im Süden Chinas.",
            "Das Zeichen erinnert an einen Sagenvogel, der Glück bringt."],
        srilankan: ["Die Fluglinie der Insel Sri Lanka.",
            "Es ist der Schwanz eines Pfaus."],
        pakistan: ["„PIA“ heißt „Pakistan International Airlines“.",
            "Die Muster zeigen traditionelle Kunst aus den Regionen Pakistans."],
        oman: ["Die Fluglinie des Landes Oman.",
            "Er erinnert an den Rauch von Weihrauch und an Flügel. Oman ist berühmt für Weihrauch."],
        kuwait: ["Die Fluglinie des Landes Kuwait.",
            "Der fliegende Vogel ist das alte Zeichen der Fluglinie."],
        jordan: ["„Royal Jordanian“ heißt „Königlich Jordanisch“.",
            "Die Krone steht für das Königreich Jordanien."],
        mea: ["„Middle East“ heißt „Naher Osten“. Die Fluglinie kommt aus dem Libanon.",
            "Die Libanonzeder steht auch auf der Flagge des Libanon."],
        maroc: ["„Royal Air Maroc“ heißt „Königliche Luft Marokko“.",
            "Der grüne fünfzackige Stern steht auch auf der Flagge Marokkos."],
        kenya: ["„Kenya“ ist Englisch für Kenia.",
            "Das K steht für Kenia, die Farben kommen von der Flagge."],
        southafrican: ["„South African“ heißt „südafrikanisch“.",
            "Das ist die südafrikanische Flagge mit einer Sonne."],
        mauritius: ["Die Fluglinie der Insel Mauritius.",
            "Die Streifen erinnern an den Schwanz eines Tropikvogels."],
        mongolian: ["„MIAT“ ist die mongolische Abkürzung für „Mongolische zivile Luftfahrt“.",
            "Das Pferd ist in der Mongolei sehr wichtig. Es steht für Freiheit und Schnelligkeit."],
        uzbekistan: ["Die Fluglinie Usbekistans.",
            "Es ist der Humo, ein Sagenvogel, der Glück bringt."],
        aeroflot: ["Russisch für „Luftflotte“.",
            "Es ist die Flagge Russlands, im Wind wehend."],
        airbaltic: ["Benannt nach dem Baltikum. Die Fluglinie kommt aus Lettland.",
            "Das auffällige Grün ist die Erkennungsfarbe."],
        airserbia: ["„Air Serbia“ heißt „Luft Serbien“.",
            "Der Doppeladler steht im Wappen Serbiens."],
        croatia: ["„Croatia“ ist Englisch für Kroatien.",
            "Das Schachbrettmuster ist das Wahrzeichen Kroatiens."],
        brussels: ["Die Fluglinie aus Brüssel in Belgien.",
            "Die Punkte bilden ein „b“ wie Brüssel."],
        condor: ["Der Kondor ist ein riesiger Vogel aus Südamerika. Eine deutsche Ferien-Fluglinie.",
            "Die Streifen erinnern an Sonnenschirme, Badetücher und Liegestühle im Urlaub."],
        tunisair: ["Die Fluglinie Tunesiens.",
            "Die Gazelle steht für Schnelligkeit und Anmut."]
    };
    window.airlineMeanings = {};

    // Kennung, richtige Namen, woran man es erkennt, Fotos
    window.airlines = [
        ["lufthansa", ["Lufthansa"],
            "Ein Kranich im Kreis auf dunkelblauem Leitwerk (früher: gelber Kreis mit blauem Streifen).",
            [
                ["a/a1/D-ABVH_Boeing_747_Lufthansa_Tail_%288634801352%29.jpg/500px-D-ABVH_Boeing_747_Lufthansa_Tail_%288634801352%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/3b/D-AIDV_Airbus_A321_Lufthansa_in_Retro_Colours_Tail_%288634611360%29.jpg/500px-D-AIDV_Airbus_A321_Lufthansa_in_Retro_Colours_Tail_%288634611360%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["swiss", ["Swiss","Swiss Air","Swissair"],
            "Ein weißes Kreuz auf Rot, wie die Schweizer Flagge.",
            [
                ["1/11/Swiss_International_Air_Lines_%28SWISS%29_Airplane_Tail_-_Feb_2013.jpg/500px-Swiss_International_Air_Lines_%28SWISS%29_Airplane_Tail_-_Feb_2013.jpg", "WestportWiki (CC BY-SA 3.0)"]
            ]],
        ["british", ["British Airways","British","BA"],
            "Ein geschwungenes Band in Rot, Weiß und Blau, wie ein Stück der britischen Flagge.",
            [
                ["e/e2/British_Airways_tail_fin_-_geograph.org.uk_-_3994296.jpg/500px-British_Airways_tail_fin_-_geograph.org.uk_-_3994296.jpg", "Thomas Nugent (CC BY-SA 2.0)"],
                ["c/cf/Uk_nov_2010_037_%285219780832%29.jpg/500px-Uk_nov_2010_037_%285219780832%29.jpg", "Tim  Pearce (CC BY 2.0)"],
                ["3/32/G-EUPM_Airbus_A319_British_Airways_Tail_%2812291135223%29.jpg/500px-G-EUPM_Airbus_A319_British_Airways_Tail_%2812291135223%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["emirates", ["Emirates"],
            "Wellen in den Farben der Flagge der Vereinigten Arabischen Emirate: Rot, Grün, Weiß und Schwarz.",
            [
                ["0/02/Airbus_A380_%28Emirates%29_%285651291768%29.jpg/500px-Airbus_A380_%28Emirates%29_%285651291768%29.jpg", "Craig Sunter (CC BY 2.0)"]
            ]],
        ["qatar", ["Qatar Airways","Qatar","Katar"],
            "Der Kopf einer Oryx-Antilope in Weinrot.",
            [
                ["1/19/A7-HHH_Airbus_A345_Qatar_Airways_Tail_%2812699111583%29.jpg/500px-A7-HHH_Airbus_A345_Qatar_Airways_Tail_%2812699111583%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/bc/A7-BCB_Boeing_788_QATAR_Tail_%2812992463765%29.jpg/500px-A7-BCB_Boeing_788_QATAR_Tail_%2812992463765%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["8/8c/A7-ABY_A300F_Qatar_Cargo_tail_%284543161233%29_%283%29.jpg/500px-A7-ABY_A300F_Qatar_Cargo_tail_%284543161233%29_%283%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["turkish", ["Turkish Airlines","Turkish","Türkisch Airlines"],
            "Eine weiße Wildgans im Kreis auf rotem Grund.",
            [
                ["d/d7/TC-JJG_Boeing_777_Turkish_Airlines_Tail_%288185281678%29.jpg/500px-TC-JJG_Boeing_777_Turkish_Airlines_Tail_%288185281678%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["5/54/TC-JRN_Airbus_A321_Turkish_Airlines_Tail_%288633650011%29.jpg/500px-TC-JRN_Airbus_A321_Turkish_Airlines_Tail_%288633650011%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/63/TC-JGH_Boeing_737_Turkish_Airlines_Tail_%287979392311%29.jpg/500px-TC-JGH_Boeing_737_Turkish_Airlines_Tail_%287979392311%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ryanair", ["Ryanair"],
            "Eine gelbe Harfe als Figur mit Flügeln auf dunkelblauem Grund. Die Harfe steht für Irland.",
            [
                ["6/6e/EI-DPC_Boeing_737_Ryanair_in_%22Comunitat_Valenciana%22_Colours_Tail_%288557265947%29.jpg/500px-EI-DPC_Boeing_737_Ryanair_in_%22Comunitat_Valenciana%22_Colours_Tail_%288557265947%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["delta", ["Delta","Delta Air Lines","Delta Airlines"],
            "Ein großes Dreieck in zwei Rottönen auf Blau.",
            [
                ["c/c2/N842MH_Boeing_767_DELTA_Tail_%287976222769%29.jpg/500px-N842MH_Boeing_767_DELTA_Tail_%287976222769%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["2/25/2_x_Delta_A330_tail_%284535564116%29.jpg/500px-2_x_Delta_A330_tail_%284535564116%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["american", ["American Airlines","American"],
            "Rote, weiße und blaue Streifen wie bei der Flagge der USA.",
            [
                ["4/40/Tailfin_AA_B787-9_%28N836AA%29.jpg/500px-Tailfin_AA_B787-9_%28N836AA%29.jpg", "Radomianin (CC BY-SA 4.0)"]
            ]],
        ["qantas", ["Qantas"],
            "Ein weißes Känguru auf rotem Grund. Qantas kommt aus Australien.",
            [
                ["c/c8/Qantas_tail%2C_with_a_Cathay_Pacific_in_the_background.jpg/500px-Qantas_tail%2C_with_a_Cathay_Pacific_in_the_background.jpg", "Matt Blank (CC BY 2.0)"]
            ]],
        ["iberia", ["Iberia"],
            "Rot und Gelb, die Farben Spaniens (älter: die Buchstaben „IB“ mit einer Krone).",
            [
                ["a/ac/EC-LEV_Airbus_A340_Iberia_Tail_%288164230163%29.jpg/500px-EC-LEV_Airbus_A340_Iberia_Tail_%288164230163%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b3/EC-IXD_Airbus_A321_Iberia_Tail_%2813892991963%29.jpg/500px-EC-IXD_Airbus_A321_Iberia_Tail_%2813892991963%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/38/EC-JAZ_Airbus_A319_Iberia_Tail_%2812291354954%29.jpg/500px-EC-JAZ_Airbus_A319_Iberia_Tail_%2812291354954%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["etihad", ["Etihad","Etihad Airways"],
            "Das Wappen mit dem Falken und feine Streifen.",
            [
                ["3/39/A6-EII_Airbus_A320_Etihad_Tail_%287955209826%29.jpg/500px-A6-EII_Airbus_A320_Etihad_Tail_%287955209826%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["9/9e/Etihad_Tail_Line_Up_%287922111798%29.jpg/500px-Etihad_Tail_Line_Up_%287922111798%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airnz", ["Air New Zealand","Neuseeland"],
            "Der „Koru“, ein eingerollter Farn, ein Zeichen der Maori.",
            [
                ["6/67/Auckland_airport_-_the_hub_of_Air_New_Zealand%2C_July_11%2C_2012_%287840311130%29.jpg/500px-Auckland_airport_-_the_hub_of_Air_New_Zealand%2C_July_11%2C_2012_%287840311130%29.jpg", "Aero Icarus (CC BY-SA 2.0)"]
            ]],
        ["cathay", ["Cathay Pacific","Cathay"],
            "Ein weißer Pinselstrich, der wie ein Vogelflügel aussieht, auf Dunkelgrün.",
            [
                ["3/35/B-HKU_Boeing_747_Cathay_Pacific_Tail_%289328188533%29.jpg/500px-B-HKU_Boeing_747_Cathay_Pacific_Tail_%289328188533%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/4a/B-LIF_Boeing_B744F_Cathay_Pacific_Cargo_Tail_%2812243272136%29.jpg/500px-B-LIF_Boeing_B744F_Cathay_Pacific_Cargo_Tail_%2812243272136%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["sas", ["SAS","Scandinavian Airlines"],
            "Die weißen Buchstaben „SAS“ auf dunkelblauem Leitwerk.",
            [
                ["e/ef/SE-DTH_Boeing_737_SAS_Scandinavian_Airlines_Tail_%289563917953%29.jpg/500px-SE-DTH_Boeing_737_SAS_Scandinavian_Airlines_Tail_%289563917953%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["0/02/SAS_A330-300_tail_crop.jpg/500px-SAS_A330-300_tail_crop.jpg", "Jhz94, Lämpel (CC BY 3.0)"],
                ["9/91/SAS_tailfin.jpg/500px-SAS_tailfin.jpg", "Flygklubben (CC BY-SA 4.0)"]
            ]],
        ["pegasus", ["Pegasus","Pegasus Airlines"],
            "Ein gelbes Leitwerk, heute mit dem roten Schriftzug, früher mit einem Pferd mit Flügeln.",
            [
                ["leitwerke/pegasus-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), Ausschnitt"],
                ["3/39/TC-AEP_Boeing_738WL_Pegasus_Tail_%2812325856885%29.jpg/500px-TC-AEP_Boeing_738WL_Pegasus_Tail_%2812325856885%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ajet", ["AJet","A Jet","AnadoluJet"],
            "Ein hellblaues Leitwerk mit einem weißen „A“ aus drei Streifen.",
            [
                ["leitwerke/ajet-1.jpg", "MarcelX42 (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/ajet-2.jpg", "MarcelX42 (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["airfrance", ["Air France"],
            "Schräge Streifen in Blau und Rot auf Weiß.",
            [
                ["leitwerke/airfrance-1.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"],
                ["leitwerke/airfrance-2.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"],
                ["leitwerke/airfrance-3.jpg", "Aero Icarus (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["klm", ["KLM"],
            "Eine blaue Krone über den Buchstaben „KLM“.",
            [
                ["leitwerke/klm-1.jpg", "MarcelX42 (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/klm-2.jpg", "Alf van Beem (CC0), Ausschnitt"],
                ["leitwerke/klm-3.jpg", "Alf van Beem (CC0), Ausschnitt"]
            ]],
        ["united", ["United","United Airlines"],
            "Eine Weltkugel aus Linien auf Blau.",
            [
                ["leitwerke/united-1.jpg", "Acroterion (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/united-2.jpg", "Acroterion (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["aircanada", ["Air Canada"],
            "Ein rotes Ahornblatt, heute auf Schwarz im Kreis.",
            [
                ["leitwerke/aircanada-1.jpg", "Brian (CC BY-SA 2.0), Ausschnitt"],
                ["leitwerke/aircanada-2.jpg", "John Davies - CYOW Airport Watch (GFDL 1.2), Ausschnitt"],
                ["leitwerke/aircanada-3.jpg", "Johnny Bin (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["easyjet", ["easyJet","Easy Jet"],
            "Ein knalloranges Leitwerk mit weißer Schrift.",
            [
                ["leitwerke/easyjet-1.jpg", "MarcelX42 (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["aerlingus", ["Aer Lingus"],
            "Ein hellgrünes Kleeblatt auf Dunkelgrün.",
            [
                ["leitwerke/aerlingus-1.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"],
                ["leitwerke/aerlingus-2.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"],
                ["leitwerke/aerlingus-3.jpg", "Chris Lofting (GFDL 1.2), Ausschnitt"]
            ]],
        ["korean", ["Korean Air","Koreanair"],
            "Ein rot-blauer Kreis mit Wirbel auf Hellblau.",
            [
                ["leitwerke/korean-1.jpg", "Bill Larkins (CC BY-SA 2.0), Ausschnitt"],
                ["leitwerke/korean-2.jpg", "Bahnfrend (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/korean-3.jpg", "111 Emergency (CC BY 2.0), Ausschnitt"]
            ]],
        ["elal", ["El Al","Elal"],
            "Ein blauer Davidstern und blaue Streifen auf Weiß.",
            [
                ["leitwerke/elal-1.jpg", "LLHZ2805 (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/elal-2.jpg", "LLHZ2805 (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/elal-3.jpg", "LLHZ2805 (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["airchina", ["Air China"],
            "Ein roter Vogel aus geschwungenen Linien auf Weiß.",
            [
                ["leitwerke/airchina-1.jpg", "Grahame Hutchison (GFDL 1.2), Ausschnitt"],
                ["leitwerke/airchina-2.jpg", "Aleksandr Markin (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["chinaairlines", ["China Airlines"],
            "Eine große rosa Blüte.",
            [
                ["leitwerke/chinaairlines-1.jpg", "Ltdccba (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/chinaairlines-2.jpg", "湯小沅 (CC0), Ausschnitt"]
            ]],
        ["eurowings", ["Eurowings"],
            "Große Bögen in Hellblau und Weinrot.",
            [
                ["leitwerke/eurowings-1.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"],
                ["leitwerke/eurowings-2.jpg", "Alf van Beem (gemeinfrei), Ausschnitt"]
            ]],
        ["tui", ["TUI","TUIfly","TUI fly"],
            "Ein rotes Lächeln mit Punkt auf Hellblau.",
            [
                ["leitwerke/tui-1.jpg", "Jon Kolbert (CC BY-SA 3.0), Ausschnitt"],
                ["leitwerke/tui-2.jpg", "Jon Kolbert (CC BY-SA 3.0), Ausschnitt"]
            ]],
        ["jetblue", ["JetBlue","Jet Blue"],
            "Muster in vielen Blautönen.",
            [
                ["leitwerke/jetblue-1.jpg", "Acroterion (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/jetblue-2.jpg", "Acroterion (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["wizzair", ["Wizz Air","Wizzair","Wizz"],
            "Schräge Flächen in Pink und Violett.",
            [
                ["leitwerke/wizzair-1.jpg", "André Gerwing (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/wizzair-2.jpg", "André Gerwing (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["singapore", ["Singapore Airlines","Singapore","Singapur"],
            "Ein goldener Vogel auf Dunkelblau.",
            [
                ["leitwerke/singapore-1.jpg", "BrokenSphere (CC BY-SA 3.0), Ausschnitt"]
            ]],
        ["edelweiss", ["Edelweiss","Edelweiss Air","Edelweiß"],
            "Eine weiße Alpenblume auf Rot.",
            [
                ["0/03/HB-IHZ_Airbus_A320_edelweiss_Tail_%2812291105013%29.jpg/500px-HB-IHZ_Airbus_A320_edelweiss_Tail_%2812291105013%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["icelandair", ["Icelandair","Island"],
            "Ein goldgelbes Zeichen wie eine wehende Fahne auf Dunkelblau.",
            [
                ["leitwerke/icelandair-1.jpg", "Eluveitie (CC BY-SA 3.0), Ausschnitt"],
                ["leitwerke/icelandair-2.jpg", "Aeroprints.com (CC BY-SA 3.0), Ausschnitt"]
            ]],
        ["finnair", ["Finnair"],
            "Ein großes „F“ in Blau (früher ein blaues Kreuz).",
            [
                ["2/2a/Tail_of_Finnair_Airbus_A321_OH-LZA.jpg/500px-Tail_of_Finnair_Airbus_A321_OH-LZA.jpg", "Markus Säynevirta (CC BY-SA 4.0)"],
                ["5/56/OH-LZF_tail_at_ARN.jpg/500px-OH-LZF_tail_at_ARN.jpg", "VynedJ (CC BY 4.0)"],
                ["4/40/Embraer_190_%28Finnair%29_%285698039509%29.jpg/500px-Embraer_190_%28Finnair%29_%285698039509%29.jpg", "Craig Sunter (CC BY 2.0)"]
            ]],
        ["thai", ["Thai","Thai Airways"],
            "Eine Form in Gold, Pink und Violett.",
            [
                ["0/00/Tail_of_Thai_Airways_HS-TJR_%28Boeing_777_-_MSN_34586%29_%289461041688%29.jpg/500px-Tail_of_Thai_Airways_HS-TJR_%28Boeing_777_-_MSN_34586%29_%289461041688%29.jpg", "Umedha Hettigoda (CC BY-SA 2.0)"],
                ["3/37/HS-TGZ_Boeing_744_THAI_Tail_%2812248805813%29.jpg/500px-HS-TGZ_Boeing_744_THAI_Tail_%2812248805813%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b1/Thai_Airbus_A340_tail_and_the_infamous_Conviasa_A340-200_in_the_SR_Technics_hangar%2C_June_15%2C_2012_%287189882973%29.jpg/500px-Thai_Airbus_A340_tail_and_the_infamous_Conviasa_A340-200_in_the_SR_Technics_hangar%2C_June_15%2C_2012_%287189882973%29.jpg", "Aero Icarus (CC BY-SA 2.0)"]
            ]],
        ["chinasouthern", ["China Southern","China Southern Airlines"],
            "Eine rote Blüte auf Blau.",
            [
                ["3/34/B-6139_Airbus_A380_China_Southern_Tail_%2811115491946%29.jpg/500px-B-6139_Airbus_A380_China_Southern_Tail_%2811115491946%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["0/08/B-6136_Airbus_A380_China_Southern_Tail_%2811228277875%29.jpg/500px-B-6136_Airbus_A380_China_Southern_Tail_%2811228277875%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["1/1a/B-6042_Airbus_A319_China_Southern_Tail_%2812189696976%29.jpg/500px-B-6042_Airbus_A319_China_Southern_Tail_%2812189696976%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["garuda", ["Garuda","Garuda Indonesia"],
            "Blaue Streifen wie Federn.",
            [
                ["9/9f/PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287590249008%29.jpg/500px-PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287590249008%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/70/PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287588724338%29.jpg/500px-PK-GPA_Airbus_A330_Garuda_Indonesia_Tail_%287588724338%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/78/Garuda_Indonesia_Tail.jpg/500px-Garuda_Indonesia_Tail.jpg", "Andi Bibby pradipta (CC BY-SA 4.0)"]
            ]],
        ["malaysia", ["Malaysia Airlines","Malaysia"],
            "Ein blauer (früher auch roter) Drachen als Zeichen.",
            [
                ["a/a3/9M-MNF_Airbus_A380_Malaysia_Airlines_With_100th_A380_Titles_Tail_%2813892585585%29.jpg/500px-9M-MNF_Airbus_A380_Malaysia_Airlines_With_100th_A380_Titles_Tail_%2813892585585%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["hawaiian", ["Hawaiian Airlines","Hawaiian","Hawaii"],
            "Eine Frau mit roter Blume im Haar auf Violett.",
            [
                ["b/bf/N382HA_Airbus_A330_Hawaiian_Tail_%289083360311%29.jpg/500px-N382HA_Airbus_A330_Hawaiian_Tail_%289083360311%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/42/Starr_080207-2256_Hawaiian_Airlines_logo%2C_Kahului_Airport.jpg/500px-Starr_080207-2256_Hawaiian_Airlines_logo%2C_Kahului_Airport.jpg", "Forest &amp; Kim Starr (CC BY 3.0)"]
            ]],
        ["alaska", ["Alaska Airlines","Alaska"],
            "Das Gesicht eines lächelnden Mannes mit Pelzkapuze.",
            [
                ["5/52/N779AS_Boeing_737_Alaska_Tail_%288911512963%29.jpg/500px-N779AS_Boeing_737_Alaska_Tail_%288911512963%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/6d/N320AS_Boeing_737_Alaska_Tail_%288979892540%29.jpg/500px-N320AS_Boeing_737_Alaska_Tail_%288979892540%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["c/cc/N303AS_Boeing_737_Alaska_Tail_%288979588564%29.jpg/500px-N303AS_Boeing_737_Alaska_Tail_%288979588564%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["aeromexico", ["Aeromexico","Aero Mexico","Aeroméxico"],
            "Ein Kopf im Profil auf Dunkelblau.",
            [
                ["c/c3/N851AM_Boeing_737_Aero_Mexico_Tail_%289067875722%29.jpg/500px-N851AM_Boeing_737_Aero_Mexico_Tail_%289067875722%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["egyptair", ["EgyptAir","Egypt Air"],
            "Ein Falkenkopf in Blautönen.",
            [
                ["3/32/SU-GBU_Airbus_A321_Egypt_Air_Tail_%287955326484%29.jpg/500px-SU-GBU_Airbus_A321_Egypt_Air_Tail_%287955326484%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["saudia", ["Saudia","Saudi Arabian Airlines"],
            "Eine Palme und zwei gekreuzte Säbel in Gold.",
            [
                ["2/24/HZ-SPAG_Dassault_Falcon_F.7X_Saudia_Private_Aviation_Tail_%288559938339%29.jpg/500px-HZ-SPAG_Dassault_Falcon_F.7X_Saudia_Private_Aviation_Tail_%288559938339%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/saudia-1.jpg", "Ken Fielding (CC BY-SA 3.0), Ausschnitt"]
            ]],
        ["southwest", ["Southwest","Southwest Airlines"],
            "Streifen in Blau, Rot und Orange mit dem Schriftzug.",
            [
                ["8/87/N618WN_Boeing_737_Southwest_Tail_%288902938779%29.jpg/500px-N618WN_Boeing_737_Southwest_Tail_%288902938779%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["b/b5/N206WN_Boeing_737_Southwest_Tail_%289065198593%29.jpg/500px-N206WN_Boeing_737_Southwest_Tail_%289065198593%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["aegean", ["Aegean","Aegean Airlines"],
            "Zwei Vögel als dunkle Schwünge.",
            [
                ["e/ec/Aegean_Air_Tail_%28194527641%29.jpeg/500px-Aegean_Air_Tail_%28194527641%29.jpeg", "Georgios Liakopoulos (CC BY-SA 3.0)"]
            ]],
        ["jal", ["Japan Airlines","JAL"],
            "Rot auf Weiß: ein Kranich im Kreis oder ein großer roter Bogen.",
            [
                ["d/d4/JA306J_Boeing_737_JAL_Japan_Airlines_Tail_%287581413572%29.jpg/500px-JA306J_Boeing_737_JAL_Japan_Airlines_Tail_%287581413572%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["a/ae/JAL_Japan_Airlines_Boeing_737s_Tail_to_Tail_%287581414632%29.jpg/500px-JAL_Japan_Airlines_Boeing_737s_Tail_to_Tail_%287581414632%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["lot", ["LOT","LOT Polish Airlines"],
            "Ein Kranich im Kreis auf Dunkelblau.",
            [
                ["b/b1/SP-LDE_Embraer_170_LOT_Polish_Airlines_Tail_%288634708882%29.jpg/500px-SP-LDE_Embraer_170_LOT_Polish_Airlines_Tail_%288634708882%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["ethiopian", ["Ethiopian","Ethiopian Airlines"],
            "Streifen in Grün, Gelb und Rot mit einem Löwen.",
            [
                ["leitwerke/ethiopian-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), Ausschnitt"]
            ]],
        ["airindia", ["Air India"],
            "Rote und orange Sonnenstrahlen.",
            [
                ["8/8e/VT-ANL_Boeing_788_Air_India_Tail_%2813895269084%29.jpg/500px-VT-ANL_Boeing_788_Air_India_Tail_%2813895269084%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/67/VT-ANJ_Boeing_788_Air_India_Tail_%2813910105624%29.jpg/500px-VT-ANJ_Boeing_788_Air_India_Tail_%2813910105624%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["vietnam", ["Vietnam Airlines","Vietnam"],
            "Eine goldene Lotusblüte auf Blau.",
            [
                ["f/f6/A_Vietnam_Airlines_and_JAL_tail_at_Narita_International_Airport_%28NRT-RJAA%29.jpg/500px-A_Vietnam_Airlines_and_JAL_tail_at_Narita_International_Airport_%28NRT-RJAA%29.jpg", "Hideyuki KAMON (CC BY-SA 2.0)"]
            ]],
        ["austrian", ["Austrian","Austrian Airlines","AUA"],
            "Rot-weiß-rot, manchmal mit einem roten Pfeil.",
            [
                ["leitwerke/austrian-1.jpg", "Anna Zvereva (CC BY-SA 2.0), Ausschnitt"],
                ["leitwerke/austrian-2.jpg", "Anna Zvereva (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["westjet", ["WestJet","West Jet"],
            "Schräge Streifen in Türkis und Dunkelblau.",
            [
                ["7/7e/C-FIBW_Boeing_737WL_Westjet_Tail_%289076290290%29.jpg/500px-C-FIBW_Boeing_737WL_Westjet_Tail_%289076290290%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["e/eb/WestJet_737-800_C-GJWS_Tail.jpeg/500px-WestJet_737-800_C-GJWS_Tail.jpeg", "RAF-YYC (CC BY-SA 2.0)"],
                ["5/50/WestJet_737-700_C-FWAO_Tail.jpeg/500px-WestJet_737-700_C-FWAO_Tail.jpeg", "RAF-YYC (CC BY-SA 2.0)"]
            ]],
        ["frontier", ["Frontier","Frontier Airlines"],
            "Jedes Leitwerk zeigt ein anderes Tier.",
            [
                ["c/c7/N929FR_Airbus_A319_Frontier_Tail_%287425185584%29.jpg/500px-N929FR_Airbus_A319_Frontier_Tail_%287425185584%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["6/6e/N919FR_Airbus_A319_Frontier_Tail_%287427775424%29.jpg/500px-N919FR_Airbus_A319_Frontier_Tail_%287427775424%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["9/9e/N904FR_Airbus_A319_Frontier_Tail_%287427151304%29.jpg/500px-N904FR_Airbus_A319_Frontier_Tail_%287427151304%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["norwegian", ["Norwegian"],
            "Eine rote Spitze und das Porträt eines berühmten Menschen.",
            [
                ["leitwerke/norwegian-1.jpg", "MercerMJ (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["latam", ["LATAM","Latam Airlines"],
            "Große Flächen in Dunkelblau und Rot.",
            [
                ["leitwerke/latam-1.jpg", "Anna Zvereva (CC BY-SA 2.0), Ausschnitt"],
                ["leitwerke/latam-2.jpg", "Maurice Becker (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["avianca", ["Avianca"],
            "Rot, Orange und Gelb in Dreiecken oder ein roter Flügel.",
            [
                ["0/07/PR-AVU_Airbus_A320_Avianca_Tail_%288167195972%29.jpg/500px-PR-AVU_Airbus_A320_Avianca_Tail_%288167195972%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/30/PR-ONJ_Airbus_A319_Avianca_Tail_%288141988712%29.jpg/500px-PR-ONJ_Airbus_A319_Avianca_Tail_%288141988712%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["1/18/PR-OCG_-_Airbus_A330-200_-_Avianca_-_Tail_%26_Winglet_view.jpg/500px-PR-OCG_-_Airbus_A330-200_-_Avianca_-_Tail_%26_Winglet_view.jpg", "Dylan Agbagni (CC0)"]
            ]],
        ["copa", ["Copa","Copa Airlines"],
            "Eine Weltkugel aus Linien auf Blau, mit Goldstreifen.",
            [
                ["leitwerke/copa-1.jpg", "Charles (CC BY 2.0), Ausschnitt"]
            ]],
        ["aerolineas", ["Aerolineas Argentinas","Aerolíneas","Argentinas"],
            "Ein stilisierter Vogel (Kondor) oder hellblaue Streifen.",
            [
                ["b/b8/LV-CBG_Boeing_737_Aerolineas_Argentinas_Tail_%288164043979%29.jpg/500px-LV-CBG_Boeing_737_Aerolineas_Argentinas_Tail_%288164043979%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["7/70/LV-CMK_Boeing_737_Aerolineas_Argentinas_Tail_%288163994843%29.jpg/500px-LV-CMK_Boeing_737_Aerolineas_Argentinas_Tail_%288163994843%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["4/4c/LV-CEK_Airbus_A340_Aerolineas_Argentinas_Tail_%287462595640%29.jpg/500px-LV-CEK_Airbus_A340_Aerolineas_Argentinas_Tail_%287462595640%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["fiji", ["Fiji Airways","Fiji","Fidschi"],
            "Braune und schwarze Muster.",
            [
                ["e/e0/Tail_of_DQ-FJW_at_Sydney_airport_2019.11.16.jpg/500px-Tail_of_DQ-FJW_at_Sydney_airport_2019.11.16.jpg", "DS28 (CC BY-SA 4.0)"]
            ]],
        ["airtahiti", ["Air Tahiti Nui","Air Tahiti","Tahiti"],
            "Eine weiße Blüte auf Blau und Türkis.",
            [
                ["leitwerke/airtahiti-1.jpg", "New York-air (CC BY-SA 4.0), Ausschnitt"],
                ["leitwerke/airtahiti-2.jpg", "New York-air (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["philippine", ["Philippine Airlines","Philippinen","Philippine"],
            "Blaues und rotes Dreieck mit Sonnenstrahlen.",
            [
                ["d/d7/Philippine_Airlines_tail_logo_%286240416184%29.jpg/500px-Philippine_Airlines_tail_logo_%286240416184%29.jpg", "Michael Coghlan (CC BY-SA 2.0)"]
            ]],
        ["asiana", ["Asiana","Asiana Airlines"],
            "Bunte Streifen.",
            [
                ["f/fa/HL7514_Boeing_767_Asiana_Airlines_Tail_%287590728900%29.jpg/500px-HL7514_Boeing_767_Asiana_Airlines_Tail_%287590728900%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["hainan", ["Hainan Airlines","Hainan"],
            "Goldene Wirbel auf Rot.",
            [
                ["9/9a/B-5138_Boeing_738WL_China_Xinhua_Airlines_Tail_%2812188756975%29.jpg/500px-B-5138_Boeing_738WL_China_Xinhua_Airlines_Tail_%2812188756975%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/hainan-1.jpg", "byeangel (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["srilankan", ["SriLankan Airlines","Sri Lanka","SriLankan"],
            "Geschwungene Federn in Rot, Orange und Grün.",
            [
                ["8/89/4R-ABN_Airbus_A320_SriLankan_Tail_%2812242571593%29.jpg/500px-4R-ABN_Airbus_A320_SriLankan_Tail_%2812242571593%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["pakistan", ["PIA","Pakistan International Airlines","Pakistan"],
            "Bunte Muster, bei jedem Flugzeug anders.",
            [
                ["8/80/%22Natures_Orchard%22_Pakistan_International_B777_%283456123253%29.jpg/500px-%22Natures_Orchard%22_Pakistan_International_B777_%283456123253%29.jpg", "RHL Images (CC BY-SA 2.0)"]
            ]],
        ["oman", ["Oman Air","Oman"],
            "Ein weiß-goldener Schwung auf Türkis.",
            [
                ["3/37/Oman_Air_tail.JPG/500px-Oman_Air_tail.JPG", "Prateek Karandikar (CC BY-SA 4.0)"]
            ]],
        ["kuwait", ["Kuwait Airways","Kuwait"],
            "Ein weißer Vogel auf Blau.",
            [
                ["leitwerke/kuwait-1.jpg", "Aeroprints.com (CC BY-SA 3.0), Ausschnitt"]
            ]],
        ["jordan", ["Royal Jordanian","Jordanien"],
            "Eine goldene Krone auf Dunkelgrau.",
            [
                ["d/d1/JY-AYP_Airbus_A319_Royal_Jordanian_In_OneWorld_Colours_Tail_%2812292977694%29.jpg/500px-JY-AYP_Airbus_A319_Royal_Jordanian_In_OneWorld_Colours_Tail_%2812292977694%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["mea", ["Middle East Airlines","MEA"],
            "Ein grüner Baum zwischen roten Streifen.",
            [
                ["c/cb/Tail_of_MEA_airbus.JPG/500px-Tail_of_MEA_airbus.JPG", "Elie Abi Antoun (CC BY-SA 3.0)"],
                ["b/b4/OD-MED_Airbus_A330_MEA_Tail_%2812255163995%29.jpg/500px-OD-MED_Airbus_A330_MEA_Tail_%2812255163995%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["maroc", ["Royal Air Maroc","Marokko"],
            "Ein roter Bogen und ein grüner Stern.",
            [
                ["leitwerke/maroc-1.jpg", "Konstantin von Wedelstaedt (GFDL 1.2), Ausschnitt"],
                ["leitwerke/maroc-2.jpg", "Robin Webster (CC BY-SA 2.0), Ausschnitt"]
            ]],
        ["kenya", ["Kenya Airways","Kenia"],
            "Ein „K“ im Kreis mit roten und grünen Streifen.",
            [
                ["c/c6/5Y-KQT_B777_Kenya_Airways_tail_%284469744064%29_%283%29.jpg/500px-5Y-KQT_B777_Kenya_Airways_tail_%284469744064%29_%283%29.jpg", "Maarten Visser (CC BY-SA 2.0)"]
            ]],
        ["southafrican", ["South African Airways","South African","Südafrika","SAA"],
            "Bunte Dreiecke wie ein Pfeil und eine gelbe Sonne.",
            [
                ["c/c3/Airbus_A340-642%2C_South_African_Airways_AN0332990.jpg/500px-Airbus_A340-642%2C_South_African_Airways_AN0332990.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"],
                ["d/d5/South_African_Airways_tail_and_wing_%286017626803%29.jpg/500px-South_African_Airways_tail_and_wing_%286017626803%29.jpg", "Michael Coghlan (CC BY-SA 2.0)"]
            ]],
        ["mauritius", ["Air Mauritius","Mauritius"],
            "Rote und weiße Streifen.",
            [
                ["leitwerke/mauritius-1.jpg", "N509FZ (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["mongolian", ["MIAT","Mongolian Airlines","MIAT Mongolian Airlines"],
            "Ein Pferd in einem gelben Kreis.",
            [
                ["leitwerke/mongolian-1.jpg", "Nikiforov Konstantin (GFDL 1.2), Ausschnitt"]
            ]],
        ["uzbekistan", ["Uzbekistan Airways","Usbekistan","Uzbekistan"],
            "Ein grüner Vogel in einem gelben Kreis.",
            [
                ["6/6c/UK31003_Airbus_A310_Uzbekistan_Tail_%287955202930%29.jpg/500px-UK31003_Airbus_A310_Uzbekistan_Tail_%287955202930%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["leitwerke/uzbekistan-1.jpg", "MarcelX42 (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["aeroflot", ["Aeroflot"],
            "Wehende Streifen in Weiß, Blau und Rot auf Dunkelblau.",
            [
                ["1/19/VP-BAZ_Boeing_767_Aeroflot_Tail_%287976204242%29.jpg/500px-VP-BAZ_Boeing_767_Aeroflot_Tail_%287976204242%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"],
                ["3/35/VQ-BOI_Airbus_A321_Aeroflot_Tail_%287976198548%29.jpg/500px-VQ-BOI_Airbus_A321_Aeroflot_Tail_%287976198548%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airbaltic", ["airBaltic","Air Baltic"],
            "Ein hellgrünes Leitwerk mit dem Wort „Baltic“.",
            [
                ["0/0c/YL-BBQ_Boeing_B.735_airBaltic.com_Tail_%2812993348164%29.jpg/500px-YL-BBQ_Boeing_B.735_airBaltic.com_Tail_%2812993348164%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["airserbia", ["Air Serbia","Serbien"],
            "Ein weißer Doppeladler auf Rot und Blau.",
            [
                ["3/31/YU-APC_Airbus_A319_Air_Serbia_Tail_%2813923123103%29.jpg/500px-YU-APC_Airbus_A319_Air_Serbia_Tail_%2813923123103%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["croatia", ["Croatia Airlines","Kroatien"],
            "Rote und blaue Karos.",
            [
                ["9/91/Croatia_Airlines_9A-CQF_tail_at_Zagreb_Airport.jpg/500px-Croatia_Airlines_9A-CQF_tail_at_Zagreb_Airport.jpg", "07 (CC BY-SA 4.0)"],
                ["leitwerke/croatia-1.jpg", "Branko Radovanović (CC BY-SA 4.0), Ausschnitt"]
            ]],
        ["brussels", ["Brussels Airlines","Brussels","Brüssel"],
            "Rote Punkte auf Dunkelblau.",
            [
                ["2/2d/OO-DWG_BAe.146_Brussels_Airlines_Tail_%289533350264%29.jpg/500px-OO-DWG_BAe.146_Brussels_Airlines_Tail_%289533350264%29.jpg", "Aeroprints.com (CC BY-SA 3.0)"]
            ]],
        ["condor", ["Condor"],
            "Breite Streifen über das ganze Flugzeug.",
            [
                ["c/c3/Aussichtspunkt_Ost%2C_Frankfurt_%28P1033491%29.jpg/500px-Aussichtspunkt_Ost%2C_Frankfurt_%28P1033491%29.jpg", "Matti Blume (CC BY-SA 4.0)"]
            ]],
        ["tunisair", ["Tunisair"],
            "Eine rote Gazelle aus feinen Linien.",
            [
                ["c/c2/Tunisair_Express_2.jpg/500px-Tunisair_Express_2.jpg", "TN DIVISION IVAO (CC BY-SA 3.0)"]
            ]]
    ].map(([key, answers, tip, files]) => {
        const id = 'al-' + key;
        window.planeTips[id] = tip;
        const [name, sign] = MEANINGS[key];
        window.airlineMeanings[id] = `🔣 Das Zeichen: ${sign}
📖 Der Name: ${name}`;
        const photos = files.map(([path, credit]) => ({ url: path.startsWith('leitwerke/') ? path : BASE + path, credit }));
        return { id, answers, photos, url: photos[0].url, credit: photos[0].credit };
    });

    // Flugzeug oder Fluglinie mit dieser Kennung
    window.findPlane = id => window.planes.concat(window.airlines).find(entry => entry.id === id);
})();
