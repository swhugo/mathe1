// Flugzeug-Quiz: Fotos von Wikimedia Commons (braucht Internet).
// Der erste Name wird als Lösung und auf den Knöpfen gezeigt, die anderen zählen auch.
(function () {
    const BASE = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';

    window.planes = [
        { id: 'concorde', url: BASE + 'e/eb/British_Airways_Concorde_G-BOAC_03.jpg/500px-British_Airways_Concorde_G-BOAC_03.jpg', credit: 'Eduard Marmet (CC BY-SA 3.0)', answers: ['Concorde'] },
        { id: 'b747', url: BASE + 'b/b8/B-747_Iberia.jpg/500px-B-747_Iberia.jpg', credit: 'Iberia Airlines (CC BY 2.0)', answers: ['Boeing 747', '747', 'Jumbo Jet', 'Jumbo'] },
        { id: 'a380', url: BASE + '0/09/A6-EDY_A380_Emirates_31_jan_2013_jfk_%288442269364%29_%28cropped%29.jpg/500px-A6-EDY_A380_Emirates_31_jan_2013_jfk_%288442269364%29_%28cropped%29.jpg', credit: 'Maarten Visser (CC BY-SA 2.0)', answers: ['Airbus A380', 'A380'] },
        { id: 'an225', url: BASE + 'b/b5/Antonov_Design_Bureau_Antonov_An-225_Mriya_at_Leipzig_Halle_%28EDDP-LEJ%29.jpg/500px-Antonov_Design_Bureau_Antonov_An-225_Mriya_at_Leipzig_Halle_%28EDDP-LEJ%29.jpg', credit: 'Myroslav Kaplun (CC BY-SA 4.0)', answers: ['Antonov An-225', 'An-225', 'Antonov 225', 'Mrija', 'Mriya'] },
        { id: 'eurofighter', url: BASE + '3/3c/RAF_Eurofighter_EF-2000_Typhoon_F2_Lofting-1.jpg/500px-RAF_Eurofighter_EF-2000_Typhoon_F2_Lofting-1.jpg', credit: 'Chris Lofting (GFDL 1.2)', answers: ['Eurofighter', 'Eurofighter Typhoon', 'Typhoon'] },
        { id: 'f16', url: BASE + 'c/c9/F-16_June_2008.jpg/500px-F-16_June_2008.jpg', credit: 'Andy Dunaway (gemeinfrei)', answers: ['F-16 Fighting Falcon', 'F-16', 'Fighting Falcon'] },
        { id: 'f22', url: BASE + '1/1e/F-22_Raptor_edit1_%28cropped%29.jpg/500px-F-22_Raptor_edit1_%28cropped%29.jpg', credit: 'Andy Dunaway (gemeinfrei)', answers: ['F-22 Raptor', 'F-22', 'Raptor'] },
        { id: 'f35', url: BASE + '6/61/F-35A_flight_%28cropped%29.jpg/500px-F-35A_flight_%28cropped%29.jpg', credit: 'Donald R. Allen, U.S. Air Force (gemeinfrei)', answers: ['F-35 Lightning II', 'F-35', 'F-35 Lightning', 'Lightning'] },
        { id: 'sr71', url: BASE + '9/97/Lockheed_SR-71_Blackbird.jpg/500px-Lockheed_SR-71_Blackbird.jpg', credit: 'Judson Brohmer, USAF (gemeinfrei)', answers: ['SR-71 Blackbird', 'SR-71', 'Blackbird'] },
        { id: 'b2', url: BASE + '7/77/RAF_F-35B_integration_flying_training_with_USAF_B-2_30092019_-_4.jpg/500px-RAF_F-35B_integration_flying_training_with_USAF_B-2_30092019_-_4.jpg', credit: 'Royal Air Force (OGL v1.0)', answers: ['B-2 Spirit', 'B-2', 'B-2 Bomber', 'Tarnkappenbomber'] },
        { id: 'b52', url: BASE + '1/16/B-52_Stratofortress_assigned_to_the_307th_Bomb_Wing_%28cropped%29.jpg/500px-B-52_Stratofortress_assigned_to_the_307th_Bomb_Wing_%28cropped%29.jpg', credit: 'Victor J. Caputo (gemeinfrei)', answers: ['B-52 Stratofortress', 'B-52', 'Stratofortress', 'Boeing B-52'] },
        { id: 'c130', url: BASE + 'c/cc/Lockheed_C-130_Hercules.jpg/500px-Lockheed_C-130_Hercules.jpg', credit: 'Howard Blair, U.S. Air Force (gemeinfrei)', answers: ['C-130 Hercules', 'C-130', 'Hercules'] },
        { id: 'a10', url: BASE + '8/80/Fairchild_Republic_A-10_Thunderbolt_II_-_32156159151.jpg/500px-Fairchild_Republic_A-10_Thunderbolt_II_-_32156159151.jpg', credit: 'William Greer, U.S. Air Force (gemeinfrei)', answers: ['A-10 Warthog', 'A-10', 'Warthog', 'Thunderbolt', 'A-10 Thunderbolt'] },
        { id: 'spitfire', url: BASE + '5/55/Spitfire_-_Season_Premiere_Airshow_2018_%28cropped%29.jpg/500px-Spitfire_-_Season_Premiere_Airshow_2018_%28cropped%29.jpg', credit: 'Airwolfhound (CC BY-SA 2.0)', answers: ['Spitfire', 'Supermarine Spitfire'] },
        { id: 'ju52', url: BASE + '7/72/Ju-Air_Junkers_Ju-52_in_flight_over_Austria.jpg/500px-Ju-Air_Junkers_Ju-52_in_flight_over_Austria.jpg', credit: 'Bernd K (CC BY-SA 4.0)', answers: ['Junkers Ju 52', 'Ju 52', 'Tante Ju'] },
        { id: 'wright', url: BASE + '8/86/First_flight2.jpg/500px-First_flight2.jpg', credit: 'John T. Daniels (gemeinfrei)', answers: ['Wright Flyer', 'Wright', 'Flyer'] },
        { id: 'cessna', url: BASE + 'a/ae/Cessna_172S_Skyhawk_SP%2C_Private_JP6817606.jpg/500px-Cessna_172S_Skyhawk_SP%2C_Private_JP6817606.jpg', credit: 'Peter Bakema (GFDL 1.2)', answers: ['Cessna 172', 'Cessna Skyhawk', 'Skyhawk'] },
        { id: 'v22', url: BASE + 'e/e3/MV-22_mcas_Miramar_2014.JPG/500px-MV-22_mcas_Miramar_2014.JPG', credit: 'FOX 52 (CC BY-SA 4.0)', answers: ['V-22 Osprey', 'V-22', 'Osprey'] },
        { id: 'f14', url: BASE + 'f/f7/US_Navy_051105-F-5480T-005_An_F-14D_Tomcat_conducts_a_mission_over_the_Persian_Gulf-region.jpg/500px-US_Navy_051105-F-5480T-005_An_F-14D_Tomcat_conducts_a_mission_over_the_Persian_Gulf-region.jpg', credit: 'U.S. Navy (gemeinfrei)', answers: ['F-14 Tomcat', 'F-14', 'Tomcat'] },
        { id: 'a220', url: BASE + '4/42/Swiss%2C_HB-JCA%2C_Airbus_A220-300_%2851628459702%29.jpg/500px-Swiss%2C_HB-JCA%2C_Airbus_A220-300_%2851628459702%29.jpg', credit: 'Anna Zvereva (CC BY-SA 2.0)', answers: ['Airbus A220', 'A220'] },
        { id: 'a320', url: BASE + '6/61/Lufthansa_Airbus_A320-211_D-AIQT_02.jpg/500px-Lufthansa_Airbus_A320-211_D-AIQT_02.jpg', credit: 'Julian Herzog (CC BY 4.0)', answers: ['Airbus A320', 'A320'] },
        { id: 'a330', url: BASE + '4/45/Delta_Air_Lines_Airbus_A330-300_N830NW_departing_Boston_July_2026_1.jpg/500px-Delta_Air_Lines_Airbus_A330-300_N830NW_departing_Boston_July_2026_1.jpg', credit: '4300streetcar (CC BY 4.0)', answers: ['Airbus A330', 'A330'] },
        { id: 'a340', url: BASE + 'e/ec/Frankfurt_Airport_Lufthansa_Airbus_A340-313_D-AIGY_%28DSC02566%29.jpg/500px-Frankfurt_Airport_Lufthansa_Airbus_A340-313_D-AIGY_%28DSC02566%29.jpg', credit: 'MarcelX42 (CC BY-SA 4.0)', answers: ['Airbus A340', 'A340'] },
        { id: 'a350', url: BASE + '3/34/Lufthansa_Airbus_A350-900_D-AIXA_MD1.jpg/500px-Lufthansa_Airbus_A350-900_D-AIXA_MD1.jpg', credit: 'Acroterion (CC BY-SA 4.0)', answers: ['Airbus A350', 'A350'] },
        { id: 'a400m', url: BASE + '3/31/German_Air_Force_Airbus_A400M_%28out_cropped%29.jpg/500px-German_Air_Force_Airbus_A400M_%28out_cropped%29.jpg', credit: 'Peng Chen (CC BY-SA 4.0)', answers: ['Airbus A400M', 'A400M', 'A400'] },
        { id: 'b707', url: BASE + '0/06/Boeing_707-321B_Pan_Am_Freer.jpg/500px-Boeing_707-321B_Pan_Am_Freer.jpg', credit: 'Mike Freer (GFDL 1.2)', answers: ['Boeing 707', '707'] },
        { id: 'b727', url: BASE + '5/57/B-727_Iberia_%28cropped%29.jpg/500px-B-727_Iberia_%28cropped%29.jpg', credit: 'Iberia Airlines (CC BY 2.0)', answers: ['Boeing 727', '727'] },
        { id: 'b737', url: BASE + 'e/e9/South_African_Airlink_Boeing_737-200_Advanced_Smith.jpg/500px-South_African_Airlink_Boeing_737-200_Advanced_Smith.jpg', credit: 'Montague Smith, Altair78 (GFDL 1.2)', answers: ['Boeing 737', '737'] },
        { id: 'b757', url: BASE + 'e/ed/Delta_757-200_N713TW_on_final_approach_to_Boston_Dec_2024_2.jpg/500px-Delta_757-200_N713TW_on_final_approach_to_Boston_Dec_2024_2.jpg', credit: '4300streetcar (CC BY 4.0)', answers: ['Boeing 757', '757'] },
        { id: 'b767', url: BASE + '4/43/Delta_Air_Lines_B767-332_N130DL.jpg/500px-Delta_Air_Lines_B767-332_N130DL.jpg', credit: 'Richard Snyder, Altair78 (CC BY-SA 2.0)', answers: ['Boeing 767', '767'] },
        { id: 'b777', url: BASE + '3/3c/Cathay_Pacific_Boeing_777-200%3B_B-HNL%40HKG.jpg/500px-Cathay_Pacific_Boeing_777-200%3B_B-HNL%40HKG.jpg', credit: 'Aero Icarus (CC BY-SA 2.0)', answers: ['Boeing 777', '777'] },
        { id: 'b787', url: BASE + '8/83/Japan_Airlines_Boeing_787-9_JA867J_after_departing_Runway_33L_Boston_Feb_2025_3.jpg/500px-Japan_Airlines_Boeing_787-9_JA867J_after_departing_Runway_33L_Boston_Feb_2025_3.jpg', credit: '4300streetcar (CC BY 4.0)', answers: ['Boeing 787', '787', 'Dreamliner'] },
        { id: 'c152', url: BASE + 'e/e8/G-BRNE-Cessna152.jpg/500px-G-BRNE-Cessna152.jpg', credit: 'MilborneOne (CC BY-SA 3.0)', answers: ['Cessna 152'] },
        { id: 'c182', url: BASE + '9/9e/Cessna182t_skylane_n2231f_cotswoldairshow_2010_arp.jpg/500px-Cessna182t_skylane_n2231f_cotswoldairshow_2010_arp.jpg', credit: 'Adrian Pingstone (gemeinfrei)', answers: ['Cessna 182', 'Cessna Skylane', 'Skylane'] },
        { id: 'c208', url: BASE + 'b/b3/Iraqi_Air_Force_Cessna_208_Caravan_training_mission.jpg/500px-Iraqi_Air_Force_Cessna_208_Caravan_training_mission.jpg', credit: 'Scott Voskovitch (gemeinfrei)', answers: ['Cessna 208 Caravan', 'Cessna 208', 'Cessna Caravan', 'Caravan'] },
        { id: 'c337', url: BASE + 'd/d2/Cessna_337_%288735367365%29.jpg/500px-Cessna_337_%288735367365%29.jpg', credit: 'bomberpilot (CC BY-SA 2.0)', answers: ['Cessna 337 Skymaster', 'Cessna 337', 'Cessna Skymaster', 'Skymaster'] },
        { id: 'c17', url: BASE + 'b/bc/C-17_test_sortie.jpg/500px-C-17_test_sortie.jpg', credit: 'U.S. Air Force (gemeinfrei)', answers: ['C-17 Globemaster', 'C-17', 'Globemaster'] },
        { id: 'c5', url: BASE + 'b/b2/USAF_C-5_Galaxy_in_flight.jpg/500px-USAF_C-5_Galaxy_in_flight.jpg', credit: 'Brett Snow, U.S. Air Force (gemeinfrei)', answers: ['C-5 Galaxy', 'C-5', 'Galaxy'] },
        { id: 'an124', url: BASE + 'b/b6/%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%BE%D0%B2_%D0%90%D0%BD-124_9773054055093%2C_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0_-_%D0%94%D0%BE%D0%BC%D0%BE%D0%B4%D0%B5%D0%B4%D0%BE%D0%B2%D0%BE_RP2297.jpg/500px-%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%BE%D0%B2_%D0%90%D0%BD-124_9773054055093%2C_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0_-_%D0%94%D0%BE%D0%BC%D0%BE%D0%B4%D0%B5%D0%B4%D0%BE%D0%B2%D0%BE_RP2297.jpg', credit: 'Alex Beltyukov (CC BY-SA 3.0)', answers: ['Antonov An-124', 'An-124', 'Antonov 124', 'Ruslan'] }
    ];

    // Gruppen für die Einstellung "Flugzeuge"; ein Flugzeug kann in mehreren sein
    const GROUPS = {
        militaer: 'eurofighter f16 f22 f35 sr71 b2 b52 c130 a10 spitfire v22 f14 a400m c17 c5',
        airbus: 'a220 a320 a330 a340 a350 a380 a400m',
        boeing: 'b707 b727 b737 b747 b757 b767 b777 b787 b52 c17',
        // nur Passagierflugzeuge, für das Quiz "Airbus oder Boeing?"
        duell: 'a220 a320 a330 a340 a350 a380 b707 b727 b737 b747 b757 b767 b777 b787',
        cessna: 'c152 cessna c182 c208 c337',
        fracht: 'an124 an225 a400m c130 c17 c5'
    };

    window.planeGroup = name => GROUPS[name]
        ? window.planes.filter(plane => GROUPS[name].split(' ').includes(plane.id))
        : window.planes;

    // Woran man jedes Flugzeug erkennt (wird nach der Antwort gezeigt)
    window.planeTips = {
        concorde: 'Dreieckige Flügel, eine lange spitze Nase und ein sehr schlanker Rumpf.',
        b747: 'Der „Buckel“ vorne (ein zweites Deck) und 4 Triebwerke.',
        a380: 'Zwei Fensterreihen übereinander über die ganze Länge und 4 Triebwerke.',
        an225: '6 Triebwerke und zwei Seitenleitwerke am Heck.',
        eurofighter: 'Dreieckige Flügel und zwei kleine Flügel vorne neben dem Cockpit.',
        f16: 'Ein Triebwerk, ein großer Lufteinlass unter dem Bauch und eine Cockpithaube wie eine Blase.',
        f22: 'Zwei schräge Seitenleitwerke, 2 Triebwerke und eine sehr kantige Form.',
        f35: 'Sieht aus wie die F-22, ist aber kleiner, dicker und hat nur 1 Triebwerk.',
        sr71: 'Ganz schwarz, sehr lang, mit zwei riesigen Triebwerken mitten in den Flügeln.',
        b2: 'Nur ein Flügel ohne Leitwerk, hinten im Zickzack.',
        b52: '8 Triebwerke in 4 Paaren und sehr lange Flügel.',
        c130: '4 Propeller, die Flügel oben auf dem Rumpf und ein hochgezogenes Heck.',
        a10: 'Zwei Triebwerke hinten oben am Rumpf, gerade Flügel und zwei Seitenleitwerke.',
        spitfire: 'Die runden, ovalen Flügel und ein Propeller.',
        ju52: '3 Propeller (einer vorne an der Nase) und eine Haut aus Wellblech.',
        wright: 'Zwei Flügel übereinander aus Holz und Stoff. Es ist eines der ersten Flugzeuge.',
        cessna: 'Klein, Flügel oben mit je einer Strebe, ein Propeller, 4 Sitze.',
        v22: 'Zwei große Propeller an den Flügelenden, die man nach oben drehen kann.',
        f14: 'Die Flügel können nach hinten schwenken. Zwei Seitenleitwerke und 2 Triebwerke.',
        a220: 'Ein kleiner Airbus mit sehr großen Triebwerken und 4 großen Cockpitfenstern.',
        a320: 'Runde Nase, 2 Triebwerke, kurzer Rumpf. Hier mit kleinen Dreiecken an den Flügelspitzen.',
        a330: 'Groß und lang, aber nur 2 Triebwerke.',
        a340: 'Sieht aus wie die A330, hat aber 4 Triebwerke.',
        a350: 'Die schwarze Umrandung der Cockpitfenster, wie eine Sonnenbrille.',
        a400m: '4 Propeller mit je 8 gebogenen Blättern und das Höhenleitwerk ganz oben.',
        b707: 'Alt und schmal, 4 Triebwerke und kein Buckel.',
        b727: '3 Triebwerke hinten am Heck und das Höhenleitwerk ganz oben.',
        b737: 'Klein und kurz, die Triebwerke ganz dicht unter den Flügeln.',
        b757: 'Lang und dünn auf hohen Beinen, mit 2 Triebwerken.',
        b767: 'Dicker als die 757, aber kleiner als die 777, mit 2 Triebwerken.',
        b777: 'Riesige Triebwerke und hinten je 6 Räder auf jeder Seite.',
        b787: 'Zickzack-Rand hinten an den Triebwerken und stark nach oben gebogene Flügel.',
        c152: 'Sehr klein, nur 2 Sitze, Flügel oben.',
        c182: 'Sieht fast aus wie die 172, ist aber kräftiger und hat einen stärkeren Motor.',
        c208: 'Viel größer als die anderen kleinen Cessnas, mit langer Nase und vielen Fenstern.',
        c337: 'Ein Propeller vorne UND einer hinten, mit zwei Leitwerken.',
        c17: '4 Düsentriebwerke, Flügel oben, Höhenleitwerk ganz oben und hochgebogene Flügelspitzen.',
        c5: 'Riesig, wie die C-17, aber länger und ohne hochgebogene Flügelspitzen.',
        an124: 'Wie die An-225, aber nur 4 Triebwerke und ein einziges Seitenleitwerk.'
    };

    // weitere Fotos: im Quiz kommt jedes Mal ein anderes
    const MORE = {
        concorde: [
            ["d/d1/Aerospatiale-British_Aerospace_Concorde_102%2C_British_Airways_AN0380582.jpg/500px-Aerospatiale-British_Aerospace_Concorde_102%2C_British_Airways_AN0380582.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"]
        ],
        b747: [
            ["3/3e/United_Airlines_Boeing_747-400_takeoff_at_FRA.jpg/500px-United_Airlines_Boeing_747-400_takeoff_at_FRA.jpg", "Lh Boeing 727 (CC BY-SA 4.0)"],
            ["6/6d/Cathay_Pacific_-_B-HUF_-_Boeing_747-400_-_San_Francisco_International_Airport-0396.jpg/500px-Cathay_Pacific_-_B-HUF_-_Boeing_747-400_-_San_Francisco_International_Airport-0396.jpg", "Raimond Spekking (CC BY-SA 4.0)"],
            ["e/e1/United_Airlines_-_N118UA_-_Boeing_747-400_-_San_Francisco_International_Airport-0408.jpg/500px-United_Airlines_-_N118UA_-_Boeing_747-400_-_San_Francisco_International_Airport-0408.jpg", "Raimond Spekking (CC BY-SA 4.0)"],
            ["4/41/UPS_Boeing_747-400_in_Dubai_KvW.jpg/500px-UPS_Boeing_747-400_in_Dubai_KvW.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"]
        ],
        a380: [
            ["f/fd/Qantas_a380_vh-oqa_takeoff_heathrow_arp.jpg/500px-Qantas_a380_vh-oqa_takeoff_heathrow_arp.jpg", "Adrian Pingstone (gemeinfrei)"],
            ["a/a0/A7-APG_Qatar_A380_unusual_takeoff_Perth.jpg/500px-A7-APG_Qatar_A380_unusual_takeoff_Perth.jpg", "LuvsMG481 (CC BY-SA 4.0)"],
            ["1/1d/A6-EDK_Emirates_Airbus_A380-861_-_cn_030_takeoff_from_Schiphol_runway_36C_pic2.JPG/500px-A6-EDK_Emirates_Airbus_A380-861_-_cn_030_takeoff_from_Schiphol_runway_36C_pic2.JPG", "Alf van Beem (gemeinfrei)"]
        ],
        an225: [
            ["0/09/Antonov_An-225_landing_at_Gostomel_Airport.jpeg/500px-Antonov_An-225_landing_at_Gostomel_Airport.jpeg", "Vasiliy Koba (CC BY-SA 4.0)"],
            ["8/8c/Antonov_An-225_with_Buran_at_Le_Bourget_1989_Manteufel-2.jpg/500px-Antonov_An-225_with_Buran_at_Le_Bourget_1989_Manteufel-2.jpg", "Ralf Manteufel (GFDL 1.2)"],
            ["7/7b/Antonov_An-225_Mriya%2C_Antonov_Design_Bureau_AN1413337.jpg/500px-Antonov_An-225_Mriya%2C_Antonov_Design_Bureau_AN1413337.jpg", "Oleg V. Belyakov - AirTeamImages (CC BY-SA 3.0)"]
        ],
        eurofighter: [
            ["8/8b/30%2B68_German_Air_Force_Eurofighter_Typhoon_EF2000_ILA_Berlin_2016_06.jpg/500px-30%2B68_German_Air_Force_Eurofighter_Typhoon_EF2000_ILA_Berlin_2016_06.jpg", "Julian Herzog (CC BY 4.0)"],
            ["d/d1/A_low_flying_Eurofighter_Typhoon_at_Yearny_Knowe_-_geograph.org.uk_-_3592846.jpg/500px-A_low_flying_Eurofighter_Typhoon_at_Yearny_Knowe_-_geograph.org.uk_-_3592846.jpg", "Walter Baxter (CC BY-SA 2.0)"]
        ],
        f16: [
            ["b/be/A_USAF_F-16_pilot_breaking_right_on_final_approach_over_northern_Las_Vegas.jpg/500px-A_USAF_F-16_pilot_breaking_right_on_final_approach_over_northern_Las_Vegas.jpg", "Master Sgt. Benjamin Bloker (gemeinfrei)"],
            ["2/2d/RDAF_General_Dynamics_F-16AM_Fighting_Falcon_E-006_Royal_International_Air_Tattoo_2024_01.jpg/500px-RDAF_General_Dynamics_F-16AM_Fighting_Falcon_E-006_Royal_International_Air_Tattoo_2024_01.jpg", "Julian Herzog (CC BY 4.0)"],
            ["6/66/F-16_Fighting_Falcon.jpg/500px-F-16_Fighting_Falcon.jpg", "Staff Sgt. Cherie A. Thurlby (gemeinfrei)"]
        ],
        f22: [
            ["e/e2/F-22_Raptor_edit1.jpg/500px-F-22_Raptor_edit1.jpg", "F-22_Raptor.JPG: Master Sgt. Andy Dunaway (gemeinfrei)"],
            ["4/46/Lockheed_Martin_F-22A_Raptor_JSOH.jpg/500px-Lockheed_Martin_F-22A_Raptor_JSOH.jpg", "Rob Shenk (CC BY-SA 2.0)"],
            ["2/25/Two_F-22A_Raptor_in_column_flight_-_%28Noise_reduced%29.jpg/500px-Two_F-22A_Raptor_in_column_flight_-_%28Noise_reduced%29.jpg", "U.S. Air Force photo by TSgt Ben Bloker - Sel (gemeinfrei)"]
        ],
        f35: [
            ["6/6d/F-35_Heritage_Flight_Team_performs_in_Bell_Fort_Worth_Alliance_AirShow.jpg/500px-F-35_Heritage_Flight_Team_performs_in_Bell_Fort_Worth_Alliance_AirShow.jpg", "Airman 1st Class Alexander Cook (gemeinfrei)"],
            ["e/ed/F-35a-lightning-ii_%281%29.jpg/500px-F-35a-lightning-ii_%281%29.jpg", "Mil Pic (CC0)"]
        ],
        sr71: [
            ["4/4a/Lockheed_SR-71_Blackbird_%28modified%29.jpg/500px-Lockheed_SR-71_Blackbird_%28modified%29.jpg", "USAF / Judson Brohmer (gemeinfrei)"],
            ["d/d3/SR-71_Blackbird_afterburn.jpg/500px-SR-71_Blackbird_afterburn.jpg", "NASA (gemeinfrei)"],
            ["e/e4/SR-71_Blackbird_soars_above_northern_California.jpg/500px-SR-71_Blackbird_soars_above_northern_California.jpg", "US Air Force (gemeinfrei)"]
        ],
        b2: [
            ["e/ec/B-2_Spirit_%28cropped%29.jpg/500px-B-2_Spirit_%28cropped%29.jpg", "Staff Sgt. Bennie J. Davis III (gemeinfrei)"],
            ["1/1d/B-2_Spirit_Dyess_AFB_Air_Show_2018.jpg/500px-B-2_Spirit_Dyess_AFB_Air_Show_2018.jpg", "Balon Greyjoy (CC0)"]
        ],
        b52: [
            ["f/f9/A_Boeing_B-52H_Stratofortress_in_flight_over_the_Persian_Gulf_%28190521-F-XN348-9173%29.jpg/500px-A_Boeing_B-52H_Stratofortress_in_flight_over_the_Persian_Gulf_%28190521-F-XN348-9173%29.jpg", "Senior Airman Keifer Bowes (gemeinfrei)"],
            ["0/09/B-52H_Stratofortress_bombers_fly_over_the_Pacific_Ocean.jpg/500px-B-52H_Stratofortress_bombers_fly_over_the_Pacific_Ocean.jpg", "Airman 1st Class Gerald R. Willis (gemeinfrei)"]
        ],
        c130: [
            ["7/73/A_low_flying_Hercules_C-130_at_Muchra_-_geograph.org.uk_-_6560140.jpg/500px-A_low_flying_Hercules_C-130_at_Muchra_-_geograph.org.uk_-_6560140.jpg", "Walter Baxter (CC BY-SA 2.0)"],
            ["e/e4/C-130_Hercules_3.jpg/500px-C-130_Hercules_3.jpg", "unbekannt (CC BY-SA 3.0)"]
        ],
        a10: [
            ["c/cf/A-10_Thunderbolt_II_In-flight-2.jpg/500px-A-10_Thunderbolt_II_In-flight-2.jpg", "SRA Greg L. Davis, USAF (gemeinfrei)"],
            ["7/77/2_A-10_Thunderbolt_II_in_flight_over_the_Netherlands.jpg/500px-2_A-10_Thunderbolt_II_in_flight_over_the_Netherlands.jpg", "U.S. Air Force photo/Senior Airman Damon Kasb (gemeinfrei)"]
        ],
        spitfire: [
            ["b/b6/Supermarine_Spitfire_Vb_%E2%80%98R9649_-_LC%E2%80%99_%28G-CISV_-_EP122%29_%2835522161724%29.jpg/500px-Supermarine_Spitfire_Vb_%E2%80%98R9649_-_LC%E2%80%99_%28G-CISV_-_EP122%29_%2835522161724%29.jpg", "Alan Wilson (CC BY-SA 2.0)"],
            ["5/52/Supermarine_Spitfire_FR.XIV_%E2%80%98MV268_JE-J%E2%80%99_%28G-SPIT%29_%2831815873068%29.jpg/500px-Supermarine_Spitfire_FR.XIV_%E2%80%98MV268_JE-J%E2%80%99_%28G-SPIT%29_%2831815873068%29.jpg", "Alan Wilson (CC BY-SA 2.0)"],
            ["c/c4/Supermarine_Spitfire_Ia_%27N3200_QV%27_%28G-CFGJ%29_%2833691989874%29.jpg/500px-Supermarine_Spitfire_Ia_%27N3200_QV%27_%28G-CFGJ%29_%2833691989874%29.jpg", "Alan Wilson (CC BY-SA 2.0)"]
        ],
        ju52: [
            ["f/fe/JU-52_-_Flying_Legends_2012_%288544702455%29.jpg/500px-JU-52_-_Flying_Legends_2012_%288544702455%29.jpg", "Tim Felce (CC BY 2.0)"],
            ["a/ac/Junkers_Ju-52-3_%22Tante_Ju%22_%284442035712%29.jpg/500px-Junkers_Ju-52-3_%22Tante_Ju%22_%284442035712%29.jpg", "Roland Turner (CC BY-SA 2.0)"]
        ],
        cessna: [
            ["d/d0/Airvalencia_Flight_School_Cessna_172.png/500px-Airvalencia_Flight_School_Cessna_172.png", "KeckRomero (CC BY-SA 4.0)"]
        ],
        v22: [
            ["5/54/CV-22_Osprey_in_flight.jpg/500px-CV-22_Osprey_in_flight.jpg", "U.S. Air Force photo/Staff Sgt. Markus Maier (gemeinfrei)"],
            ["b/b2/V-22_Osprey_tiltrotor_aircraft.jpg/500px-V-22_Osprey_tiltrotor_aircraft.jpg", "James Haseltine (gemeinfrei)"],
            ["e/eb/United_States_Marine_Corps_Bell_Boeing_V-22_Osprey_%2852221730256%29.jpg/500px-United_States_Marine_Corps_Bell_Boeing_V-22_Osprey_%2852221730256%29.jpg", "Nick / (CC BY 2.0)"]
        ],
        f14: [
            ["a/ab/F-14A_Tomcat_of_VF-84_in_flight_in_1986.jpg/500px-F-14A_Tomcat_of_VF-84_in_flight_in_1986.jpg", "PH1 Ronald Beno, USN (gemeinfrei)"],
            ["5/54/Grumman_F-14A_Tomcat_of_VF-41_in_flight_on_15_February_1991_%286475403%29.jpg/500px-Grumman_F-14A_Tomcat_of_VF-41_in_flight_on_15_February_1991_%286475403%29.jpg", "Lt. Parsons, U.S. Navy (gemeinfrei)"],
            ["3/33/Grumman_F-14B_Tomcat_of_VF-32_in_flight_on_14_August_2000_%286527989%29.jpg/500px-Grumman_F-14B_Tomcat_of_VF-32_in_flight_on_14_August_2000_%286527989%29.jpg", "U.S. Navy (gemeinfrei)"]
        ],
        a220: [
            ["8/8c/YL-CSA_AirBaltic_CS300_Bombardier_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic3.JPG/500px-YL-CSA_AirBaltic_CS300_Bombardier_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic3.JPG", "Alf van Beem (gemeinfrei)"],
            ["4/44/Air_Baltic_Airbus_A220-300_%28Bombardier_CS300%29_%2841700575241%29.jpg/500px-Air_Baltic_Airbus_A220-300_%28Bombardier_CS300%29_%2841700575241%29.jpg", "Jevgenijs Slihto (CC BY 2.0)"],
            ["2/2c/YL-CSA_AirBaltic_CS300_Bombardier_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic2.JPG/500px-YL-CSA_AirBaltic_CS300_Bombardier_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic2.JPG", "Alf van Beem (gemeinfrei)"]
        ],
        a320: [
            ["6/6f/Lufthansa_A320-200.jpg/500px-Lufthansa_A320-200.jpg", "Mulag (CC BY-SA 3.0)"],
            ["3/32/Bh_air_a320-200_lz-bhc_taxis_at_bristol_arp.jpg/500px-Bh_air_a320-200_lz-bhc_taxis_at_bristol_arp.jpg", "Arpingstone (gemeinfrei)"]
        ],
        a330: [
            ["2/27/Us_airways_a330-300_n278ay_takeoff_manchester_arp.jpg/500px-Us_airways_a330-300_n278ay_takeoff_manchester_arp.jpg", "Adrian Pingstone (gemeinfrei)"],
            ["5/55/N819NW_Delta_Air_Lines_Airbus_A330-323_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic3.JPG/500px-N819NW_Delta_Air_Lines_Airbus_A330-323_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic3.JPG", "Alf van Beem (gemeinfrei)"],
            ["5/50/N819NW_Delta_Air_Lines_Airbus_A330-323_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic1.JPG/500px-N819NW_Delta_Air_Lines_Airbus_A330-323_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands_pic1.JPG", "Alf van Beem (gemeinfrei)"]
        ],
        a340: [
            ["3/38/Thai_airways_a340-600_hs-tna_takeoff_arp.jpg/500px-Thai_airways_a340-600_hs-tna_takeoff_arp.jpg", "Adrian Pingstone (gemeinfrei)"],
            ["7/75/Airbus_A340-642%2C_Lufthansa_AN0507666.jpg/500px-Airbus_A340-642%2C_Lufthansa_AN0507666.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"],
            ["f/ff/Airbus_A340-642%2C_South_African_Airways_AN0361631.jpg/500px-Airbus_A340-642%2C_South_African_Airways_AN0361631.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"]
        ],
        a350: [
            ["6/6f/Vietnam_Airlines_Airbus_A350-900_VN-A897_landing_at_San_Francisco_January_2026.jpg/500px-Vietnam_Airlines_Airbus_A350-900_VN-A897_landing_at_San_Francisco_January_2026.jpg", "4300streetcar (CC BY 4.0)"],
            ["c/c0/Thai_Airways_Airbus_A350-900_HS-THB_landing_at_Taoyuan_February_2026.jpg/500px-Thai_Airways_Airbus_A350-900_HS-THB_landing_at_Taoyuan_February_2026.jpg", "4300streetcar (CC BY 4.0)"]
        ],
        a400m: [
            ["b/b8/Luftwaffe_Airbus_A400M_54-21_Royal_International_Air_Tattoo_2025_02.jpg/500px-Luftwaffe_Airbus_A400M_54-21_Royal_International_Air_Tattoo_2025_02.jpg", "Julian Herzog (CC BY 4.0)"],
            ["4/48/Luftwaffe_Airbus_A400M_54-21_Royal_International_Air_Tattoo_2025_03.jpg/500px-Luftwaffe_Airbus_A400M_54-21_Royal_International_Air_Tattoo_2025_03.jpg", "Julian Herzog (CC BY 4.0)"],
            ["b/b4/Airbus_a400m_in_Poland.png/500px-Airbus_a400m_in_Poland.png", "Arandomguy5 (CC BY-SA 4.0)"]
        ],
        b707: [
            ["8/89/Boeing_707.jpg/500px-Boeing_707.jpg", "Mulag (CC BY-SA 3.0)"],
            ["c/c9/Boeing_707-336C%2C_Air_Memphis_AN0018156.jpg/500px-Boeing_707-336C%2C_Air_Memphis_AN0018156.jpg", "Jerome Krier (GFDL 1.2)"],
            ["2/26/Boeing_707-131B%2C_Trans_World_Airlines_-_TWA_AN0117658.jpg/500px-Boeing_707-131B%2C_Trans_World_Airlines_-_TWA_AN0117658.jpg", "Ted Quackenbush (GFDL 1.2)"]
        ],
        b727: [
            ["9/92/N727US_Boeing_727-223_Advanced_of_USAJet.jpg/500px-N727US_Boeing_727-223_Advanced_of_USAJet.jpg", "ChaosInABottle (CC BY-SA 4.0)"],
            ["6/61/B-727-200_%28Champion_Air%29_%282256556723%29.jpg/500px-B-727-200_%28Champion_Air%29_%282256556723%29.jpg", "Eddie Maloney (CC BY-SA 2.0)"],
            ["5/52/Boeing_727-2M7-Adv_AN0370466.jpg/500px-Boeing_727-2M7-Adv_AN0370466.jpg", "Pedro Aragão (CC BY-SA 3.0)"]
        ],
        b737: [
            ["7/7c/Nordwind_Boeing_737-800_takeoff_at_SVO.jpg/500px-Nordwind_Boeing_737-800_takeoff_at_SVO.jpg", "parasini (CC BY-SA 4.0)"],
            ["b/b8/Boeing_737-800_PH-BCA_KLM_takeoff_at_Schiphol.JPG/500px-Boeing_737-800_PH-BCA_KLM_takeoff_at_Schiphol.JPG", "Alf van Beem (gemeinfrei)"],
            ["d/de/Southwest_Boeing_737-800_N8625A_BWI_MD1.jpg/500px-Southwest_Boeing_737-800_N8625A_BWI_MD1.jpg", "Acroterion (CC BY-SA 4.0)"]
        ],
        b757: [
            ["9/99/Delta_N613DL_Boeing_757-200_Takeoff_ATL_%2840570753425%29.jpg/500px-Delta_N613DL_Boeing_757-200_Takeoff_ATL_%2840570753425%29.jpg", "formulanone (CC BY-SA 2.0)"],
            ["8/8c/Delta_Boeing_757-200_N670DN_BWI_MD2.jpg/500px-Delta_Boeing_757-200_N670DN_BWI_MD2.jpg", "Acroterion (CC BY-SA 4.0)"]
        ],
        b767: [
            ["7/7d/Amazon_Air_Boeing_767-300_N491AZ_BWI_MD1.jpg/500px-Amazon_Air_Boeing_767-300_N491AZ_BWI_MD1.jpg", "Acroterion (CC BY-SA 4.0)"],
            ["f/f3/PH-OYE_Arkefly_Boeing_767-300_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands%2C_18may2014%2C_pic-1.JPG/500px-PH-OYE_Arkefly_Boeing_767-300_takeoff_from_Schiphol_%28AMS_-_EHAM%29%2C_The_Netherlands%2C_18may2014%2C_pic-1.JPG", "Alf van Beem (CC0)"]
        ],
        b777: [
            ["3/31/Aeroflot_SkyTeam_livery_Boeing_777-300ER_takeoff_at_SVO.jpg/500px-Aeroflot_SkyTeam_livery_Boeing_777-300ER_takeoff_at_SVO.jpg", "Parasini (CC BY-SA 4.0)"],
            ["c/cd/Alitalia_Boeing_777-3Q8%28ER%29_EI-WLA_departing_JFK_Airport.jpg/500px-Alitalia_Boeing_777-3Q8%28ER%29_EI-WLA_departing_JFK_Airport.jpg", "Adam Moreira (CC BY-SA 4.0)"],
            ["5/58/Singapore_Airlines_Boeing_777_-300ER_taxiing_to_takeoff%2C_SFO_%2830105155633%29.jpg/500px-Singapore_Airlines_Boeing_777_-300ER_taxiing_to_takeoff%2C_SFO_%2830105155633%29.jpg", "Bill Abbott (CC BY-SA 2.0)"]
        ],
        b787: [
            ["e/e0/Korean_Air_Boeing_787-9_Dreamliner_HL7208_on_takeoff_roll_at_JFK_Airport.jpg/500px-Korean_Air_Boeing_787-9_Dreamliner_HL7208_on_takeoff_roll_at_JFK_Airport.jpg", "Adam Moreira (CC BY-SA 4.0)"],
            ["f/f1/Royal_Air_Maroc_Boeing_787-9_Dreamliner_CN-RGZ_departing_JFK_Airport.jpg/500px-Royal_Air_Maroc_Boeing_787-9_Dreamliner_CN-RGZ_departing_JFK_Airport.jpg", "Adam Moreira (CC BY-SA 4.0)"],
            ["3/3e/KLM_Boeing_787_-9_PH-BHD_takeoff_roll_%2830492068534%29.jpg/500px-KLM_Boeing_787_-9_PH-BHD_takeoff_roll_%2830492068534%29.jpg", "Bill Abbott (CC BY-SA 2.0)"]
        ],
        c152: [
            ["2/29/G-GMOX_Cessna_152_Staverton_Flying_School%40skypark_Ltd_%2835419839155%29.jpg/500px-G-GMOX_Cessna_152_Staverton_Flying_School%40skypark_Ltd_%2835419839155%29.jpg", "James (CC BY-SA 2.0)"],
            ["7/78/G-CGFG_Cessna_152_Shoreham_Flying_Club_Ltd_%2836068411831%29.jpg/500px-G-CGFG_Cessna_152_Shoreham_Flying_Club_Ltd_%2836068411831%29.jpg", "James (CC BY-SA 2.0)"],
            ["1/14/Cessna_152%2C_Flying_Academy_AN1889397.jpg/500px-Cessna_152%2C_Flying_Academy_AN1889397.jpg", "Alan Lebeda (GFDL 1.2)"]
        ],
        c182: [
            ["e/ed/Cessna_182S_Skylane_%E2%80%98G-OBBO%E2%80%99_%2830860356187%29.jpg/500px-Cessna_182S_Skylane_%E2%80%98G-OBBO%E2%80%99_%2830860356187%29.jpg", "Alan Wilson (CC BY-SA 2.0)"],
            ["8/85/Cessna_182P_Skylane_%E2%80%98G-BAFL%E2%80%99_%2845850760821%29.jpg/500px-Cessna_182P_Skylane_%E2%80%98G-BAFL%E2%80%99_%2845850760821%29.jpg", "Alan Wilson (CC BY-SA 2.0)"]
        ],
        c208: [
            ["6/61/Cessna_208_Caravan_I%2C_Rusty_Myers_Flying_Service_AN1117597.jpg/500px-Cessna_208_Caravan_I%2C_Rusty_Myers_Flying_Service_AN1117597.jpg", "Alain Rioux (GFDL 1.2)"]
        ],
        c337: [
            ["4/46/Cessna_337D_Super_Skymaster_N991DM_OTT_2013_05.jpg/500px-Cessna_337D_Super_Skymaster_N991DM_OTT_2013_05.jpg", "Julian Herzog (CC BY 4.0)"],
            ["f/f0/Cessna_337D_Super_Skymaster_N991DM_OTT_2013_01.jpg/500px-Cessna_337D_Super_Skymaster_N991DM_OTT_2013_01.jpg", "Julian Herzog (CC BY 4.0)"]
        ],
        c17: [
            ["7/79/C17_DF-SD-06-03299.jpg/500px-C17_DF-SD-06-03299.jpg", "photo by Staff Sgt. Jacob N. Bailey, U.S. Air (gemeinfrei)"],
            ["2/27/US_Air_Force_C-17_Globemaster_III_formation.jpg/500px-US_Air_Force_C-17_Globemaster_III_formation.jpg", "unbekannt (gemeinfrei)"]
        ],
        c5: [
            ["f/fa/C-5_Galaxy_landing_at_KSC_Shuttle_Landing_Facility.jpg/500px-C-5_Galaxy_landing_at_KSC_Shuttle_Landing_Facility.jpg", "Kim Shiflett (gemeinfrei)"],
            ["9/9b/A_right_side_view_of_a_75th_Airlift_Squadron_%2875th_AS%29_C-5_Galaxy_aircraft_landing_on_base_F-3282-SPT-92-000144-XX-0696.jpg/500px-A_right_side_view_of_a_75th_Airlift_Squadron_%2875th_AS%29_C-5_Galaxy_aircraft_landing_on_base_F-3282-SPT-92-000144-XX-0696.jpg", "Staff Sgt. John McDowell (gemeinfrei)"]
        ],
        an124: [
            ["d/d1/Antonov_An-124_%28Volga-Dnepr%29_%286849677450%29.jpg/500px-Antonov_An-124_%28Volga-Dnepr%29_%286849677450%29.jpg", "RAF-YYC (CC BY-SA 2.0)"],
            ["5/5b/Antonov_An-124-100_Ruslan%2C_Volga-Dnepr_Airlines_AN0249030.jpg/500px-Antonov_An-124-100_Ruslan%2C_Volga-Dnepr_Airlines_AN0249030.jpg", "Konstantin von Wedelstaedt (GFDL 1.2)"],
            ["d/d9/Antonov_An-124-100_Ruslan%2C_Polet_Airlines_AN0125127.jpg/500px-Antonov_An-124-100_Ruslan%2C_Polet_Airlines_AN0125127.jpg", "Sunil Gupta (GFDL 1.2)"]
        ]
    };

    // alle Fotos eines Flugzeugs; das erste wird auch in Listen und auf der Lernseite gezeigt
    window.planes.forEach(plane => {
        const more = (MORE[plane.id] || []).map(([path, credit]) => ({ url: BASE + path, credit }));
        plane.photos = [{ url: plane.url, credit: plane.credit }, ...more];
    });
})();
