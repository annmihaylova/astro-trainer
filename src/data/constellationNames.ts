import type { Language } from '../i18n/language'


/*
 * Переводы латинских названий созвездий,
 * в которых есть объекты Мессье.
 *
 * null — перевод совпадает с латинским
 * названием, скобки не нужны.
 */
const constellationNames: Readonly<
    Record<string, Record<Language, string | null>>
> = {
    'Andromeda': { ru: 'Андромеда', en: 'Chained Maiden' },
    'Aquarius': { ru: 'Водолей', en: 'Water Bearer' },
    'Auriga': { ru: 'Возничий', en: 'Charioteer' },
    'Cancer': { ru: 'Рак', en: 'Crab' },
    'Canes Venatici': { ru: 'Гончие Псы', en: 'Hunting Dogs' },
    'Canis Major': { ru: 'Большой Пёс', en: 'Great Dog' },
    'Capricornus': { ru: 'Козерог', en: 'Sea Goat' },
    'Cassiopeia': { ru: 'Кассиопея', en: 'Seated Queen' },
    'Cetus': { ru: 'Кит', en: 'Whale' },
    'Coma Berenices': { ru: 'Волосы Вероники', en: 'Berenice’s Hair' },
    'Cygnus': { ru: 'Лебедь', en: 'Swan' },
    'Draco': { ru: 'Дракон', en: 'Dragon' },
    'Gemini': { ru: 'Близнецы', en: 'Twins' },
    'Hercules': { ru: 'Геркулес', en: null },
    'Hydra': { ru: 'Гидра', en: 'Water Snake' },
    'Leo': { ru: 'Лев', en: 'Lion' },
    'Lepus': { ru: 'Заяц', en: 'Hare' },
    'Lyra': { ru: 'Лира', en: 'Lyre' },
    'Monoceros': { ru: 'Единорог', en: 'Unicorn' },
    'Ophiuchus': { ru: 'Змееносец', en: 'Serpent Bearer' },
    'Orion': { ru: 'Орион', en: 'Hunter' },
    'Pegasus': { ru: 'Пегас', en: 'Winged Horse' },
    'Perseus': { ru: 'Персей', en: 'Hero' },
    'Pisces': { ru: 'Рыбы', en: 'Fishes' },
    'Puppis': { ru: 'Корма', en: 'Stern' },
    'Sagitta': { ru: 'Стрела', en: 'Arrow' },
    'Sagittarius': { ru: 'Стрелец', en: 'Archer' },
    'Scorpius': { ru: 'Скорпион', en: 'Scorpion' },
    'Scutum': { ru: 'Щит', en: 'Shield' },
    'Serpens': { ru: 'Змея', en: 'Serpent' },
    'Taurus': { ru: 'Телец', en: 'Bull' },
    'Triangulum': { ru: 'Треугольник', en: 'Triangle' },
    'Ursa Major': { ru: 'Большая Медведица', en: 'Great Bear' },
    'Virgo': { ru: 'Дева', en: 'Maiden' },
    'Vulpecula': { ru: 'Лисичка', en: 'Fox' },
}


/*
 * «Taurus (Телец)» или «Taurus (Bull)».
 */
export function constellationLabel(
    latinName: string,
    language: Language,
): string {
    const translated =
        constellationNames[latinName]?.[language]

    return translated
        ? `${latinName} (${translated})`
        : latinName
}
