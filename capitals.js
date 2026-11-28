// Hauptstädte zu den Länderkürzeln aus flags.js. Mehrere richtige Namen sind mit "/" getrennt,
// der erste wird als Lösung angezeigt.
(function () {
    const LIST = 'al:Tirana;ad:Andorra la Vella;at:Wien;by:Minsk;be:Brüssel;ba:Sarajevo;bg:Sofia;hr:Zagreb;cz:Prag;dk:Kopenhagen;' +
        'ee:Tallinn;fi:Helsinki;fr:Paris;de:Berlin;gr:Athen;hu:Budapest;is:Reykjavík;ie:Dublin;it:Rom;xk:Pristina;lv:Riga;' +
        'li:Vaduz;lt:Vilnius;lu:Luxemburg;mt:Valletta;md:Chișinău;mc:Monaco;me:Podgorica;nl:Amsterdam;mk:Skopje;no:Oslo;' +
        'pl:Warschau;pt:Lissabon;ro:Bukarest;ru:Moskau;sm:San Marino;rs:Belgrad;sk:Bratislava;si:Ljubljana;es:Madrid;' +
        'se:Stockholm;ch:Bern;ua:Kiew/Kyjiw;gb:London;va:Vatikanstadt/Vatikan;' +
        'af:Kabul;dz:Algier;ao:Luanda;ag:St. John’s;ar:Buenos Aires;am:Jerewan/Eriwan;au:Canberra;az:Baku;bs:Nassau;bh:Manama;' +
        'bd:Dhaka;bb:Bridgetown;bz:Belmopan;bj:Porto-Novo;bt:Thimphu;bo:Sucre/La Paz;bw:Gaborone;br:Brasília;' +
        'bn:Bandar Seri Begawan;bf:Ouagadougou;bi:Gitega/Bujumbura;cv:Praia;kh:Phnom Penh;cm:Yaoundé/Jaunde;ca:Ottawa;' +
        'cf:Bangui;td:N’Djamena;cl:Santiago de Chile/Santiago;cn:Peking/Beijing;co:Bogotá;km:Moroni;cg:Brazzaville;cd:Kinshasa;' +
        'cr:San José;ci:Yamoussoukro;cu:Havanna;cy:Nikosia;dj:Dschibuti;dm:Roseau;do:Santo Domingo;ec:Quito;eg:Kairo;' +
        'sv:San Salvador;gq:Malabo/Ciudad de la Paz;er:Asmara;sz:Mbabane/Lobamba;et:Addis Abeba;fj:Suva;ga:Libreville;gm:Banjul;' +
        'ge:Tiflis;gh:Accra;gd:St. George’s;gt:Guatemala-Stadt/Guatemala City;gn:Conakry;gw:Bissau;gy:Georgetown;' +
        'ht:Port-au-Prince;hn:Tegucigalpa;in:Neu-Delhi/Delhi;id:Jakarta/Nusantara;ir:Teheran;iq:Bagdad;il:Jerusalem/Tel Aviv;' +
        'jm:Kingston;jp:Tokio;jo:Amman;kz:Astana;ke:Nairobi;ki:South Tarawa/Tarawa;kp:Pjöngjang;kr:Seoul;kw:Kuwait-Stadt/Kuwait;' +
        'kg:Bischkek;la:Vientiane;lb:Beirut;ls:Maseru;lr:Monrovia;ly:Tripolis;mg:Antananarivo;mw:Lilongwe;my:Kuala Lumpur;' +
        'mv:Malé;ml:Bamako;mh:Majuro;mr:Nouakchott;mu:Port Louis;mx:Mexiko-Stadt/Mexico City;fm:Palikir;' +
        'mn:Ulaanbaatar/Ulan Bator;ma:Rabat;mz:Maputo;mm:Naypyidaw;na:Windhoek/Windhuk;nr:Yaren;np:Kathmandu;nz:Wellington;' +
        'ni:Managua;ne:Niamey;ng:Abuja;om:Maskat;pk:Islamabad;pw:Ngerulmud;pa:Panama-Stadt/Panama;pg:Port Moresby;py:Asunción;' +
        'pe:Lima;ph:Manila;qa:Doha;rw:Kigali;kn:Basseterre;lc:Castries;vc:Kingstown;ws:Apia;st:São Tomé;sa:Riad;sn:Dakar;' +
        'sc:Victoria;sl:Freetown;sg:Singapur;sb:Honiara;so:Mogadischu;za:Pretoria/Kapstadt/Bloemfontein;ss:Juba;' +
        'lk:Sri Jayewardenepura Kotte/Colombo/Kotte;sd:Khartum;sr:Paramaribo;sy:Damaskus;tj:Duschanbe;tz:Dodoma;th:Bangkok;' +
        'tl:Dili;tg:Lomé;to:Nukuʻalofa;tt:Port of Spain;tn:Tunis;tr:Ankara;tm:Aschgabat;tv:Funafuti;ug:Kampala;ae:Abu Dhabi;' +
        'us:Washington/Washington D.C.;uy:Montevideo;uz:Taschkent;vu:Port Vila;ve:Caracas;vn:Hanoi;ye:Sanaa;zm:Lusaka;zw:Harare';

    window.capitals = Object.fromEntries(LIST.split(';').map(entry => {
        const [code, names] = entry.split(':');
        return [code, names.split('/')];
    }));
})();
