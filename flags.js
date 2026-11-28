// Flaggen-Quiz: Länder mit ihren Kürzeln. Die Bilder kommen von flagcdn.com (braucht Internet),
// die deutschen Namen vom Browser.
(function () {
    const EUROPE = 'al ad at by be ba bg hr cz dk ee fi fr de gr hu is ie it xk lv li lt lu mt md mc me nl mk no pl pt ro ru sm rs sk si es se ch ua gb va';
    const OTHERS = 'af dz ao ag ar am au az bs bh bd bb bz bj bt bo bw br bn bf bi cv kh cm ca cf td cl cn co km cg cd cr ci cu cy ' +
        'dj dm do ec eg sv gq er sz et fj ga gm ge gh gd gt gn gw gy ht hn in id ir iq il jm jp jo kz ke ki kp kr kw kg la lb ls ' +
        'lr ly mg mw my mv ml mh mr mu mx fm mn ma mz mm na nr np nz ni ne ng om pk pw pa pg py pe ph qa rw kn lc vc ws st sa sn ' +
        'sc sl sg sb so za ss lk sd sr sy tj tz th tl tg to tt tn tr tm tv ug ae us uy uz vu ve vn ye zm zw';

    // weitere Namen, die auch richtig sind (der erste Name kommt vom Browser)
    const ALSO = {
        us: ['USA', 'Amerika', 'Vereinigte Staaten von Amerika'], gb: ['Großbritannien', 'Vereinigtes Königreich', 'UK'],
        nl: ['Niederlande', 'Holland'], cz: ['Tschechien', 'Tschechische Republik'], by: ['Weißrussland', 'Belarus'],
        mk: ['Nordmazedonien', 'Mazedonien'], ba: ['Bosnien', 'Bosnien und Herzegowina'], va: ['Vatikan', 'Vatikanstadt'],
        ru: ['Russland', 'Russische Föderation'], ci: ['Elfenbeinküste', 'Côte d’Ivoire'], mm: ['Myanmar', 'Birma'],
        cd: ['Demokratische Republik Kongo', 'DR Kongo', 'Kongo'], cg: ['Republik Kongo', 'Kongo'],
        sz: ['Eswatini', 'Swasiland'], tl: ['Osttimor', 'Timor-Leste'], cv: ['Kap Verde', 'Cabo Verde'],
        ae: ['Vereinigte Arabische Emirate', 'VAE', 'Emirate'], kr: ['Südkorea'], kp: ['Nordkorea'],
        md: ['Moldau', 'Moldawien', 'Republik Moldau'], kg: ['Kirgisistan', 'Kirgisien'], fm: ['Mikronesien'],
        za: ['Südafrika'], cf: ['Zentralafrikanische Republik'], do: ['Dominikanische Republik'],
        // diese Flaggen sehen fast gleich aus, darum zählen beide Namen
        ro: ['Rumänien', 'Tschad'], td: ['Tschad', 'Rumänien'], id: ['Indonesien', 'Monaco'], mc: ['Monaco', 'Indonesien']
    };

    const names = new Intl.DisplayNames(['de'], { type: 'region' });

    function country(code) {
        const browserName = names.of(code.toUpperCase());
        const also = ALSO[code] || [];
        // Bei Ländern mit eigener Namensliste steht der übliche Name vorne
        return { code, answers: also.length ? [...also, browserName] : [browserName] };
    }

    window.flagCountries = {
        europa: () => EUROPE.split(' ').map(country),
        welt: () => (EUROPE + ' ' + OTHERS).split(' ').map(country)
    };
    window.flagUrl = code => `https://flagcdn.com/w320/${code}.png`;
})();
