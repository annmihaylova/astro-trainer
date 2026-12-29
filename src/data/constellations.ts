import type { Language } from '../i18n/language'


/*
 * Все 88 созвездий: сокращение МАС, латинское
 * и русское названия.
 */
const constellations: Readonly<Record<string, [string, string]>> = {
    And: ['Andromeda', 'Андромеда'],
    Ant: ['Antlia', 'Насос'],
    Aps: ['Apus', 'Райская Птица'],
    Aql: ['Aquila', 'Орёл'],
    Aqr: ['Aquarius', 'Водолей'],
    Ara: ['Ara', 'Жертвенник'],
    Ari: ['Aries', 'Овен'],
    Aur: ['Auriga', 'Возничий'],
    Boo: ['Boötes', 'Волопас'],
    CMa: ['Canis Major', 'Большой Пёс'],
    CMi: ['Canis Minor', 'Малый Пёс'],
    CVn: ['Canes Venatici', 'Гончие Псы'],
    Cae: ['Caelum', 'Резец'],
    Cam: ['Camelopardalis', 'Жираф'],
    Cap: ['Capricornus', 'Козерог'],
    Car: ['Carina', 'Киль'],
    Cas: ['Cassiopeia', 'Кассиопея'],
    Cen: ['Centaurus', 'Центавр'],
    Cep: ['Cepheus', 'Цефей'],
    Cet: ['Cetus', 'Кит'],
    Cha: ['Chamaeleon', 'Хамелеон'],
    Cir: ['Circinus', 'Циркуль'],
    Cnc: ['Cancer', 'Рак'],
    Col: ['Columba', 'Голубь'],
    Com: ['Coma Berenices', 'Волосы Вероники'],
    CrA: ['Corona Australis', 'Южная Корона'],
    CrB: ['Corona Borealis', 'Северная Корона'],
    Crt: ['Crater', 'Чаша'],
    Cru: ['Crux', 'Южный Крест'],
    Crv: ['Corvus', 'Ворон'],
    Cyg: ['Cygnus', 'Лебедь'],
    Del: ['Delphinus', 'Дельфин'],
    Dor: ['Dorado', 'Золотая Рыба'],
    Dra: ['Draco', 'Дракон'],
    Equ: ['Equuleus', 'Малый Конь'],
    Eri: ['Eridanus', 'Эридан'],
    For: ['Fornax', 'Печь'],
    Gem: ['Gemini', 'Близнецы'],
    Gru: ['Grus', 'Журавль'],
    Her: ['Hercules', 'Геркулес'],
    Hor: ['Horologium', 'Часы'],
    Hya: ['Hydra', 'Гидра'],
    Hyi: ['Hydrus', 'Южная Гидра'],
    Ind: ['Indus', 'Индеец'],
    LMi: ['Leo Minor', 'Малый Лев'],
    Lac: ['Lacerta', 'Ящерица'],
    Leo: ['Leo', 'Лев'],
    Lep: ['Lepus', 'Заяц'],
    Lib: ['Libra', 'Весы'],
    Lup: ['Lupus', 'Волк'],
    Lyn: ['Lynx', 'Рысь'],
    Lyr: ['Lyra', 'Лира'],
    Men: ['Mensa', 'Столовая Гора'],
    Mic: ['Microscopium', 'Микроскоп'],
    Mon: ['Monoceros', 'Единорог'],
    Mus: ['Musca', 'Муха'],
    Nor: ['Norma', 'Наугольник'],
    Oct: ['Octans', 'Октант'],
    Oph: ['Ophiuchus', 'Змееносец'],
    Ori: ['Orion', 'Орион'],
    Pav: ['Pavo', 'Павлин'],
    Peg: ['Pegasus', 'Пегас'],
    Per: ['Perseus', 'Персей'],
    Phe: ['Phoenix', 'Феникс'],
    Pic: ['Pictor', 'Живописец'],
    PsA: ['Piscis Austrinus', 'Южная Рыба'],
    Psc: ['Pisces', 'Рыбы'],
    Pup: ['Puppis', 'Корма'],
    Pyx: ['Pyxis', 'Компас'],
    Ret: ['Reticulum', 'Сетка'],
    Scl: ['Sculptor', 'Скульптор'],
    Sco: ['Scorpius', 'Скорпион'],
    Sct: ['Scutum', 'Щит'],
    Ser: ['Serpens', 'Змея'],
    Sex: ['Sextans', 'Секстант'],
    Sge: ['Sagitta', 'Стрела'],
    Sgr: ['Sagittarius', 'Стрелец'],
    Tau: ['Taurus', 'Телец'],
    Tel: ['Telescopium', 'Телескоп'],
    TrA: ['Triangulum Australe', 'Южный Треугольник'],
    Tri: ['Triangulum', 'Треугольник'],
    Tuc: ['Tucana', 'Тукан'],
    UMa: ['Ursa Major', 'Большая Медведица'],
    UMi: ['Ursa Minor', 'Малая Медведица'],
    Vel: ['Vela', 'Паруса'],
    Vir: ['Virgo', 'Дева'],
    Vol: ['Volans', 'Летучая Рыба'],
    Vul: ['Vulpecula', 'Лисичка'],
}


export function constellationName(
    iau: string,
    language: Language,
): string {
    const names = constellations[iau]

    if (!names) {
        return iau
    }

    return names[language === 'ru' ? 1 : 0]
}


// Сокращение МАС по латинскому названию.
export function constellationIau(latinName: string): string | undefined {
    return Object.keys(constellations).find(
        (iau) => constellations[iau][0] === latinName,
    )
}
