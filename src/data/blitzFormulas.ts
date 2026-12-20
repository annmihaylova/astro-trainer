export type BlitzFormulaLine = {
    label?: string
    tex: string
}

/*
 * Уровень карточки: насколько формула нужна
 * на олимпиаде. Влияет только на выбор колоды,
 * id карточек и прогресс от него не зависят.
 */
export type BlitzLevel = 'base' | 'selection' | 'rare'


export type BlitzFormula = {
    id: string
    category: string
    level: BlitzLevel
    title: string
    formulas: BlitzFormulaLine[]
    note?: string
    details?: string[]
}


// Перевод карточки: формулы общие, подписи идут
// в порядке формул (null, если подписи нет).
export type BlitzFormulaText = {
    title: string
    labels?: readonly (string | null)[]
    note?: string
    details?: readonly string[]
}


export const blitzFormulas: readonly BlitzFormula[] = [
    {
        "id": "gravitation",
        "category": "Небесная механика",
        "level": "base",
        "title": "Закон всемирного тяготения",
        "formulas": [
            {
                "label": "Сила",
                "tex": "F=\\frac{GMm}{r^2}"
            }
        ]
    },
    {
        "id": "sphere-volume",
        "category": "Базовая геометрия",
        "level": "base",
        "title": "Объём шара",
        "formulas": [
            {
                "tex": "V=\\frac{4\\pi R^3}{3}"
            },
            {
                "label": "Средняя плотность",
                "tex": "\\bar\\rho=\\frac{3M}{4\\pi R^3}"
            },
            {
                "label": "Концентрация частиц",
                "tex": "n=\\frac{\\rho}{m}=\\frac{M}{mV}"
            }
        ]
    },
    {
        "id": "ellipse-geometry",
        "category": "Базовая геометрия",
        "level": "selection",
        "title": "Геометрия эллипса",
        "formulas": [
            {
                "label": "Фокальное расстояние",
                "tex": "c=ae=\\sqrt{a^2-b^2}"
            },
            {
                "label": "Малая полуось",
                "tex": "b=a\\sqrt{1-e^2}=\\sqrt{r_{\\rm p}r_{\\rm a}}"
            },
            {
                "label": "Фокальный параметр",
                "tex": "p=\\frac{b^2}{a}=a(1-e^2)"
            },
            {
                "label": "Сумма фокальных радиусов",
                "tex": "r_1+r_2=2a"
            },
            {
                "label": "Площадь",
                "tex": "S=\\pi ab"
            }
        ],
        "note": "r_p, r_a — расстояния от фокуса до ближней и дальней вершин (см. periapo)."
    },
    {
        "id": "surface-gravity",
        "category": "Небесная механика",
        "level": "base",
        "title": "Ускорение свободного падения",
        "formulas": [
            {
                "label": "На поверхности",
                "tex": "g=\\frac{GM}{R^2}"
            },
            {
                "label": "Через среднюю плотность",
                "tex": "g=\\frac{4\\pi}{3}G\\rho R"
            }
        ]
    },
    {
        "id": "gravity-potential",
        "category": "Небесная механика",
        "level": "base",
        "title": "Гравитационный потенциал и энергия",
        "formulas": [
            {
                "label": "Потенциал",
                "tex": "\\Phi(r)=-\\frac{GM}{r}"
            },
            {
                "label": "Потенциальная энергия",
                "tex": "U(r)=-\\frac{GMm}{r}"
            }
        ]
    },
    {
        "id": "circular-orbit",
        "category": "Небесная механика",
        "level": "base",
        "title": "Круговая орбита",
        "formulas": [
            {
                "label": "Скорость",
                "tex": "v_{\\rm circ}=\\sqrt{\\frac{GM}{r}}"
            },
            {
                "label": "Угловая скорость",
                "tex": "\\omega=\\sqrt{\\frac{GM}{r^3}}"
            },
            {
                "label": "Период",
                "tex": "T=2\\pi\\sqrt{\\frac{r^3}{GM}}"
            }
        ]
    },
    {
        "id": "kepler-third",
        "category": "Небесная механика",
        "level": "base",
        "title": "Третий закон Кеплера",
        "formulas": [
            {
                "tex": "\\frac{T^2}{a^3}=\\frac{4\\pi^2}{G(M_1+M_2)}"
            },
            {
                "label": "Год, а.е., массы Солнца",
                "tex": "T^2=\\frac{a^3}{M_1+M_2}"
            }
        ]
    },
    {
        "id": "vis-viva",
        "category": "Небесная механика",
        "level": "base",
        "title": "Интеграл энергии (vis-viva)",
        "formulas": [
            {
                "tex": "v^2=GM\\left(\\frac{2}{r}-\\frac{1}{a}\\right)"
            },
            {
                "label": "Малый касательный импульс",
                "tex": "\\frac{\\Delta a}{a}=\\frac{2av\\,\\Delta v}{GM}"
            }
        ]
    },
    {
        "id": "orbital-energy",
        "category": "Небесная механика",
        "level": "base",
        "title": "Полная энергия кеплеровой орбиты",
        "formulas": [
            {
                "tex": "E=-\\frac{GMm}{2a}"
            }
        ]
    },
    {
        "id": "periapo",
        "category": "Небесная механика",
        "level": "base",
        "title": "Перицентр и апоцентр эллипса",
        "formulas": [
            {
                "label": "Расстояния",
                "tex": "r_{\\rm p}=a(1-e),\\qquad r_{\\rm a}=a(1+e)"
            },
            {
                "label": "Отношение скоростей",
                "tex": "\\frac{v_{\\rm p}}{v_{\\rm a}}=\\frac{1+e}{1-e}"
            },
            {
                "label": "Скорость в перицентре",
                "tex": "v_{\\rm p}=\\sqrt{\\frac{GM}{a}\\,\\frac{1+e}{1-e}}"
            },
            {
                "label": "Эксцентриситет",
                "tex": "e=\\frac{r_{\\rm a}-r_{\\rm p}}{r_{\\rm a}+r_{\\rm p}}"
            }
        ]
    },
    {
        "id": "conic-polar",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Орбита в полярных координатах",
        "formulas": [
            {
                "label": "Коническое сечение",
                "tex": "r=\\frac{p}{1+e\\cos\\nu}"
            },
            {
                "label": "Эллипс",
                "tex": "p=a(1-e^2)"
            },
            {
                "label": "Гипербола",
                "tex": "p=|a|(e^2-1)"
            }
        ]
    },
    {
        "id": "orbital-elements",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Элементы орбиты",
        "formulas": [
            {
                "label": "Аргумент широты",
                "tex": "u=\\omega+\\nu"
            },
            {
                "label": "Долгота перицентра",
                "tex": "\\varpi=\\Omega+\\omega"
            },
            {
                "label": "Узлы в истинной аномалии",
                "tex": "\\nu_{\\rm asc}=-\\omega,\\qquad \\nu_{\\rm desc}=180^\\circ-\\omega"
            },
            {
                "label": "Наклонение по векторам r, v",
                "tex": "\\vec h=\\vec r\\times\\vec v,\\qquad \\cos i=\\frac{h_z}{|\\vec h|}"
            }
        ],
        "note": "Ω — долгота восходящего узла, ω — аргумент перицентра (от узла), i — наклонение, ν — истинная аномалия."
    },
    {
        "id": "angular-momentum",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Удельный орбитальный момент",
        "formulas": [
            {
                "label": "Определение",
                "tex": "h=rv_\\perp=r^2\\dot\\nu"
            },
            {
                "label": "Кеплерова орбита",
                "tex": "h=\\sqrt{GMa(1-e^2)}"
            },
            {
                "label": "Через фокальный параметр",
                "tex": "h=\\sqrt{GMp}"
            }
        ]
    },
    {
        "id": "areal-velocity",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Секториальная скорость",
        "formulas": [
            {
                "tex": "\\frac{dS}{dt}=\\frac{h}{2}=\\frac12\\,r^2\\dot\\nu"
            }
        ]
    },
    {
        "id": "orbital-components",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Радиальная и трансверсальная скорости на эллипсе",
        "formulas": [
            {
                "label": "Радиальная",
                "tex": "v_r=\\frac{GM}{h}\\,e\\sin\\nu"
            },
            {
                "label": "Трансверсальная",
                "tex": "v_\\nu=\\frac{GM}{h}\\,(1+e\\cos\\nu)"
            },
            {
                "label": "Угол между r и v",
                "tex": "\\sin\\theta=\\frac{h}{rv}"
            },
            {
                "label": "Угол с трансверсалью",
                "tex": "\\tan\\gamma=\\frac{v_r}{v_\\nu}=\\frac{e\\sin\\nu}{1+e\\cos\\nu}"
            },
            {
                "label": "Годограф (ось x к перицентру)",
                "tex": "\\dot x^2+\\left(\\dot y-\\frac{eGM}{h}\\right)^2=\\left(\\frac{GM}{h}\\right)^2"
            }
        ]
    },
    {
        "id": "escape-speed",
        "category": "Небесная механика",
        "level": "base",
        "title": "Вторая космическая скорость",
        "formulas": [
            {
                "tex": "v_{\\rm esc}=\\sqrt{\\frac{2GM}{r}}"
            },
            {
                "label": "Связь со скоростью на бесконечности",
                "tex": "v^2=v_\\infty^2+v_{\\rm esc}^2"
            }
        ]
    },
    {
        "id": "radial-fall",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Падение из покоя на точечную массу",
        "formulas": [
            {
                "label": "До центра из r₀",
                "tex": "t_{\\rm fall}=\\frac{\\pi}{2\\sqrt2}\\sqrt{\\frac{r_0^3}{GM}}"
            }
        ],
        "note": "Эквивалентно половине периода вырожденного эллипса с a=r₀/2."
    },
    {
        "id": "freefall-time",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Время свободного падения однородного облака",
        "formulas": [
            {
                "tex": "t_{\\rm ff}=\\sqrt{\\frac{3\\pi}{32G\\rho}}"
            }
        ]
    },
    {
        "id": "uniform-sphere-field",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Поле внутри однородного шара",
        "formulas": [
            {
                "label": "Масса внутри r",
                "tex": "M(r)=\\frac{4\\pi}{3}\\rho r^3"
            },
            {
                "label": "Ускорение",
                "tex": "g(r)=\\frac{4\\pi}{3}G\\rho\\,r"
            },
            {
                "label": "Круговая скорость",
                "tex": "v_c(r)=r\\sqrt{\\frac{4\\pi G\\rho}{3}}"
            }
        ]
    },
    {
        "id": "shell-theorem",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Теорема о сферической оболочке",
        "formulas": [
            {
                "label": "Внутри однородной оболочки",
                "tex": "g=0,\\qquad \\Phi={\\rm const}"
            },
            {
                "label": "Снаружи",
                "tex": "g=\\frac{GM}{r^2}"
            }
        ],
        "note": "Снаружи сферически-симметричное тело тянет как точка в центре."
    },
    {
        "id": "uniform-sphere-potential",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Потенциал однородного шара",
        "formulas": [
            {
                "label": "Внутри R",
                "tex": "\\Phi(r)=-2\\pi G\\rho\\left(R^2-\\frac{r^2}{3}\\right)"
            }
        ]
    },
    {
        "id": "gravity-tunnel",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Падение в шахте через однородный шар",
        "formulas": [
            {
                "label": "Частота",
                "tex": "\\omega=\\sqrt{\\frac{4\\pi G\\rho}{3}}"
            },
            {
                "label": "Период",
                "tex": "T=2\\pi\\sqrt{\\frac{3}{4\\pi G\\rho}}"
            },
            {
                "label": "Поверхность → центр",
                "tex": "t=\\frac{T}{4}=\\sqrt{\\frac{3\\pi}{16G\\rho}}"
            }
        ]
    },
    {
        "id": "binding-sphere",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Гравитационная энергия однородного шара",
        "formulas": [
            {
                "tex": "U=-\\frac{3GM^2}{5R}"
            },
            {
                "label": "Общий вид",
                "tex": "U=-\\int_0^R\\frac{GM(r)}{r}\\,dm=-4\\pi G\\int_0^R M(r)\\rho(r)\\,r\\,dr"
            }
        ]
    },
    {
        "id": "virial-theorem",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Теорема вириала",
        "formulas": [
            {
                "label": "Равновесная система",
                "tex": "2K+U=0"
            },
            {
                "label": "Полная энергия",
                "tex": "E=K+U=\\frac{U}{2}=-K"
            }
        ]
    },
    {
        "id": "moment-inertia",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Моменты инерции шара и оболочки",
        "formulas": [
            {
                "label": "Сплошной шар",
                "tex": "I=\\frac25MR^2"
            },
            {
                "label": "Тонкая сферическая оболочка",
                "tex": "I=\\frac23MR^2"
            }
        ]
    },
    {
        "id": "rotation-energy",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Вращение твёрдого тела",
        "formulas": [
            {
                "label": "Момент импульса",
                "tex": "L=I\\omega"
            },
            {
                "label": "Кинетическая энергия",
                "tex": "E_{\\rm rot}=\\frac12I\\omega^2"
            },
            {
                "label": "Связь с периодом",
                "tex": "\\omega=\\frac{2\\pi}{T}"
            },
            {
                "label": "Потеря энергии вращения (пульсар)",
                "tex": "\\dot E=I\\omega\\dot\\omega=-\\frac{4\\pi^2I\\dot P}{P^3}"
            }
        ]
    },
    {
        "id": "centripetal",
        "category": "Небесная механика",
        "level": "base",
        "title": "Центростремительное ускорение",
        "formulas": [
            {
                "tex": "a_c=\\frac{v^2}{r}=\\omega^2r"
            }
        ]
    },
    {
        "id": "breakup-period",
        "category": "Небесная механика",
        "level": "base",
        "title": "Критическое вращение сферического тела",
        "formulas": [
            {
                "label": "На экваторе",
                "tex": "\\omega_{\\rm crit}=\\sqrt{\\frac{GM}{R^3}}"
            },
            {
                "label": "Период",
                "tex": "T_{\\rm crit}=2\\pi\\sqrt{\\frac{R^3}{GM}}=\\sqrt{\\frac{3\\pi}{G\\rho}}"
            }
        ]
    },
    {
        "id": "pendulum",
        "category": "Небесная механика",
        "level": "base",
        "title": "Математический маятник",
        "formulas": [
            {
                "tex": "T=2\\pi\\sqrt{\\frac{\\ell}{g}}"
            },
            {
                "label": "Потенциальная энергия при отклонении",
                "tex": "U=mg\\ell(1-\\cos\\alpha)"
            }
        ]
    },
    {
        "id": "rocket-tsiolkovsky",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Формула Циолковского",
        "formulas": [
            {
                "tex": "\\Delta v=u\\ln\\frac{m_0}{m_f}"
            },
            {
                "label": "Вертикальный старт в поле g",
                "tex": "v=u\\ln\\frac{m_0}{m}-gt"
            }
        ]
    },
    {
        "id": "meshchersky",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Уравнение Мещерского",
        "formulas": [
            {
                "tex": "m\\frac{d\\vec v}{dt}=\\vec F+\\vec u_{\\rm rel}\\frac{dm}{dt}"
            }
        ]
    },
    {
        "id": "hohmann",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Гомановский переход",
        "formulas": [
            {
                "label": "Полуось переходной орбиты",
                "tex": "a_t=\\frac{r_1+r_2}{2}"
            },
            {
                "label": "Время перелёта",
                "tex": "\\Delta t=\\pi\\sqrt{\\frac{a_t^3}{GM}}"
            },
            {
                "label": "Первый импульс",
                "tex": "\\Delta v_1=\\sqrt{\\frac{GM}{r_1}}\\left(\\sqrt{\\frac{2r_2}{r_1+r_2}}-1\\right)"
            },
            {
                "label": "Второй импульс",
                "tex": "\\Delta v_2=\\sqrt{\\frac{GM}{r_2}}\\left(1-\\sqrt{\\frac{2r_1}{r_1+r_2}}\\right)"
            }
        ]
    },
    {
        "id": "plane-change",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Импульс для поворота плоскости орбиты",
        "formulas": [
            {
                "tex": "\\Delta v=2v\\sin\\frac{\\Delta i}{2}"
            },
            {
                "label": "Импульс перпендикулярно скорости",
                "tex": "\\tan\\Delta i=\\frac{\\Delta v_\\perp}{v},\\qquad v'=\\sqrt{v^2+\\Delta v_\\perp^2}"
            }
        ],
        "note": "Для мгновенного чистого поворота вектора скорости без изменения его модуля."
    },
    {
        "id": "synodic-period",
        "category": "Небесная механика",
        "level": "base",
        "title": "Синодический период",
        "formulas": [
            {
                "tex": "\\frac1S=\\left|\\frac1{P_1}-\\frac1{P_2}\\right|"
            },
            {
                "label": "Встречное движение",
                "tex": "\\frac1S=\\frac1{P_1}+\\frac1{P_2}"
            },
            {
                "label": "Через средние движения",
                "tex": "n=\\frac{360^\\circ}{P},\\qquad \\Delta\\lambda=(n_1-n_2)\\,t"
            }
        ]
    },
    {
        "id": "hill-sphere",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Сфера Хилла",
        "formulas": [
            {
                "tex": "r_H\\simeq a(1-e)\\sqrt[3]{\\frac{m}{3M}}"
            }
        ],
        "note": "Для круговой орбиты e=0."
    },
    {
        "id": "reduced-mass",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Приведённая масса",
        "formulas": [
            {
                "tex": "\\mu=\\frac{m_1m_2}{m_1+m_2}"
            },
            {
                "label": "Энергия и момент относительного движения",
                "tex": "E=\\frac{\\mu v^2}{2}-\\frac{Gm_1m_2}{r},\\qquad L=\\mu rv_\\perp"
            },
            {
                "label": "Постоянная Ридберга для ядра массы M",
                "tex": "R_M=\\frac{R_\\infty}{1+m_e/M}"
            }
        ],
        "note": "Задача двух тел сводится к движению одного тела массы μ вокруг неподвижного центра; v и r — относительные."
    },
    {
        "id": "sphere-of-influence",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Сфера действия (Лаплас)",
        "formulas": [
            {
                "tex": "r_{\\rm SOI}\\simeq a\\left(\\frac{m}{M}\\right)^{2/5}"
            }
        ],
        "note": "Не путать со сферой Хилла a(m/3M)^{1/3}: в тестах спрашивают именно «радиус сферы действия»."
    },
    {
        "id": "roche-limit",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Предел Роша",
        "formulas": [
            {
                "label": "Через плотности",
                "tex": "d\\simeq 2.44\\,R_M\\left(\\frac{\\rho_M}{\\rho_m}\\right)^{1/3}"
            },
            {
                "label": "Грубая точечная оценка",
                "tex": "d\\simeq R_m\\left(\\frac{2M}{m}\\right)^{1/3}"
            }
        ],
        "note": "Коэффициент зависит от модели спутника; 2.44 — жидкий синхронный спутник."
    },
    {
        "id": "lagrange-l1l2",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Расстояние до L₁ и L₂ при m≪M",
        "formulas": [
            {
                "tex": "r_{L_1,L_2}\\simeq a\\sqrt[3]{\\frac{m}{3M}}"
            },
            {
                "label": "L₃ (за M, напротив m)",
                "tex": "r_{L_3}\\simeq a\\left(1+\\frac{5m}{12M}\\right)"
            },
            {
                "label": "L₄ и L₅",
                "tex": "|ML_{4,5}|=|mL_{4,5}|=a,\\qquad \\angle\\,mML_{4,5}=60^\\circ"
            }
        ]
    },
    {
        "id": "tidal-acceleration",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Приливное ускорение",
        "formulas": [
            {
                "tex": "a_{\\rm tide}\\simeq \\frac{2GMR}{d^3}"
            }
        ]
    },
    {
        "id": "kepler-ellipse-anomalies",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Аномалии эллиптической орбиты",
        "formulas": [
            {
                "label": "Уравнение Кеплера",
                "tex": "M=E-e\\sin E"
            },
            {
                "label": "Средняя аномалия",
                "tex": "M=n(t-\\tau),\\qquad n=\\sqrt{\\frac{GM}{a^3}}"
            },
            {
                "label": "Истинная ↔ эксцентрическая",
                "tex": "\\tan\\frac{\\nu}{2}=\\sqrt{\\frac{1+e}{1-e}}\\tan\\frac{E}{2}"
            },
            {
                "label": "Радиус через E",
                "tex": "r=a(1-e\\cos E)"
            },
            {
                "label": "Координаты через E",
                "tex": "x=a(\\cos E-e),\\qquad y=b\\sin E"
            }
        ]
    },
    {
        "id": "kepler-hyperbola",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Аномалии гиперболической орбиты",
        "formulas": [
            {
                "label": "Уравнение Кеплера",
                "tex": "M=e\\sinh H-H"
            },
            {
                "label": "Средняя аномалия",
                "tex": "M=n(t-\\tau),\\qquad n=\\sqrt{\\frac{GM}{|a|^3}}"
            },
            {
                "label": "Истинная ↔ гиперболическая",
                "tex": "\\tan\\frac{\\nu}{2}=\\sqrt{\\frac{e+1}{e-1}}\\tanh\\frac{H}{2}"
            }
        ]
    },
    {
        "id": "barker",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Параболическая орбита: уравнение Баркера",
        "formulas": [
            {
                "label": "Баркеровская переменная",
                "tex": "D=\\tan\\frac{\\nu}{2}"
            },
            {
                "label": "Время",
                "tex": "t-\\tau=\\sqrt{\\frac{2q^3}{GM}}\\left(D+\\frac{D^3}{3}\\right)"
            }
        ]
    },
    {
        "id": "hyperbola-geometry",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Геометрия гиперболической орбиты",
        "formulas": [
            {
                "label": "Параметр",
                "tex": "p=|a|(e^2-1)"
            },
            {
                "label": "Прицельный параметр",
                "tex": "b=|a|\\sqrt{e^2-1}"
            },
            {
                "label": "Скорость на бесконечности",
                "tex": "v_\\infty=\\sqrt{\\frac{GM}{|a|}}"
            },
            {
                "label": "Момент",
                "tex": "h=bv_\\infty"
            },
            {
                "label": "Перицентр",
                "tex": "r_{\\rm p}=|a|(e-1)"
            },
            {
                "label": "Эксцентриситет через v∞",
                "tex": "e=1+\\frac{r_{\\rm p}v_\\infty^2}{GM}"
            }
        ]
    },
    {
        "id": "hyperbola-deflection",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Гравитационное рассеяние по гиперболе",
        "formulas": [
            {
                "label": "Асимптотическая аномалия",
                "tex": "\\cos\\nu_\\infty=-\\frac1e"
            },
            {
                "label": "Угол поворота скорости",
                "tex": "\\delta=2\\arcsin\\frac1e"
            }
        ]
    },
    {
        "id": "relative-speed",
        "category": "Небесная механика",
        "level": "base",
        "title": "Относительная скорость двух тел",
        "formulas": [
            {
                "tex": "v_{\\rm rel}=\\sqrt{v_1^2+v_2^2-2v_1v_2\\cos\\theta}"
            }
        ]
    },
    {
        "id": "conservative-mass-transfer",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Консервативный перенос массы в круговой двойной",
        "formulas": [
            {
                "label": "Орбитальный момент",
                "tex": "J=\\frac{M_1M_2}{M_1+M_2}\\sqrt{G(M_1+M_2)a}"
            },
            {
                "label": "При J и M₁+M₂ const",
                "tex": "a\\propto(M_1M_2)^{-2}"
            }
        ]
    },
    {
        "id": "hour-angle",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Часовой угол",
        "formulas": [
            {
                "tex": "t=s-\\alpha"
            }
        ],
        "note": "В верхней кульминации t=0."
    },
    {
        "id": "sidereal-longitude",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Звёздное время и долгота",
        "formulas": [
            {
                "tex": "s_1-s_2=\\lambda_1-\\lambda_2"
            }
        ]
    },
    {
        "id": "sidereal-time-ut",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Звёздное время по всемирному",
        "formulas": [
            {
                "label": "Местное звёздное время",
                "tex": "s=S_0+\\lambda+1.0027379\\,{\\rm UT}"
            },
            {
                "label": "Сдвиг S₀ за D суток",
                "tex": "S_0(D)\\simeq S_0(0)+3^{\\rm m}56.6^{\\rm s}\\cdot D"
            },
            {
                "label": "Опорные значения S₀",
                "tex": "S_0(1\\ {\\rm Jan})\\approx6^{\\rm h}40^{\\rm m},\\qquad S_0(21\\ {\\rm Mar})\\approx12^{\\rm h}"
            }
        ],
        "note": "S₀ — гринвичское звёздное время в 0ʰ UT; около 22 сентября S₀ ≈ 0ʰ."
    },
    {
        "id": "horizontal-altitude",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Высота светила по φ, δ и часовому углу",
        "formulas": [
            {
                "tex": "\\sin h=\\sin\\varphi\\sin\\delta+\\cos\\varphi\\cos\\delta\\cos t"
            }
        ]
    },
    {
        "id": "horizontal-azimuth",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Азимут светила",
        "formulas": [
            {
                "label": "Через h",
                "tex": "\\cos A=\\frac{\\sin\\delta-\\sin\\varphi\\sin h}{\\cos\\varphi\\cos h}"
            },
            {
                "label": "Дополнительно",
                "tex": "\\sin A=-\\frac{\\cos\\delta\\sin t}{\\cos h}"
            }
        ],
        "note": "Знак и отсчёт A зависят от принятого астрономического соглашения."
    },
    {
        "id": "altitude-rate",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Скорость изменения высоты светила",
        "formulas": [
            {
                "label": "Общий вид",
                "tex": "\\frac{dh}{dt}=-\\omega_\\oplus\\cos\\varphi\\sin A"
            },
            {
                "label": "На горизонте",
                "tex": "\\left|\\frac{dh}{dt}\\right|=\\omega_\\oplus\\sqrt{\\cos^2\\varphi-\\sin^2\\delta}"
            }
        ],
        "note": "A отсчитывается от точки юга к западу; ω⊕ = 15°/ч звёздного времени (7.29·10⁻⁵ рад/с)."
    },
    {
        "id": "rise-set",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Часовой угол восхода и захода",
        "formulas": [
            {
                "tex": "\\cos t_0=-\\tan\\varphi\\tan\\delta"
            },
            {
                "label": "С учётом рефракции",
                "tex": "\\cos t_0=\\frac{\\sin h_0-\\sin\\varphi\\sin\\delta}{\\cos\\varphi\\cos\\delta},\\qquad h_0\\approx-35'"
            }
        ],
        "note": "Для геометрического горизонта h=0; с рефракцией подставляют эффективную высоту горизонта."
    },
    {
        "id": "culmination",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Высота в верхней кульминации",
        "formulas": [
            {
                "tex": "h_{\\rm up}=90^\\circ-|\\varphi-\\delta|"
            },
            {
                "label": "Нижняя кульминация",
                "tex": "h_{\\rm low}=\\varphi+\\delta-90^\\circ"
            },
            {
                "label": "Незаходящие светила",
                "tex": "\\delta>90^\\circ-\\varphi"
            },
            {
                "label": "Невосходящие светила",
                "tex": "\\delta<\\varphi-90^\\circ"
            }
        ]
    },
    {
        "id": "above-horizon-time",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Время светила над горизонтом",
        "formulas": [
            {
                "tex": "\\Delta T_{\\rm above}=\\frac{2t_0}{15^\\circ/{\\rm h}}"
            }
        ]
    },
    {
        "id": "angular-distance",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Угловое расстояние двух точек неба",
        "formulas": [
            {
                "tex": "\\cos\\theta=\\sin\\delta_1\\sin\\delta_2+\\cos\\delta_1\\cos\\delta_2\\cos(\\alpha_1-\\alpha_2)"
            }
        ]
    },
    {
        "id": "spherical-trig",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Сферическая теорема косинусов и синусов",
        "formulas": [
            {
                "label": "Для сторон",
                "tex": "\\cos a=\\cos b\\cos c+\\sin b\\sin c\\cos A"
            },
            {
                "label": "Для углов",
                "tex": "\\cos A=-\\cos B\\cos C+\\sin B\\sin C\\cos a"
            },
            {
                "label": "Синусы",
                "tex": "\\frac{\\sin a}{\\sin A}=\\frac{\\sin b}{\\sin B}=\\frac{\\sin c}{\\sin C}"
            },
            {
                "label": "Площадь сферического треугольника",
                "tex": "S=R^2(A+B+C-\\pi)"
            }
        ]
    },
    {
        "id": "sphere-cartesian",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Координаты точки на сфере",
        "formulas": [
            {
                "tex": "\\begin{pmatrix}x\\\\y\\\\z\\end{pmatrix}=R\\begin{pmatrix}\\cos\\varphi\\cos\\lambda\\\\\\cos\\varphi\\sin\\lambda\\\\\\sin\\varphi\\end{pmatrix}"
            }
        ]
    },
    {
        "id": "great-circle",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Большой круг по координатам его полюса",
        "formulas": [
            {
                "tex": "\\cos(\\lambda-\\lambda_0)+\\tan\\varphi\\tan\\varphi_0=0"
            },
            {
                "label": "Через узел и наклон",
                "tex": "\\tan\\delta=\\tan i\\,\\sin(\\alpha-\\alpha_\\Omega)"
            }
        ]
    },
    {
        "id": "arc-length",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Длина дуги большого круга",
        "formulas": [
            {
                "tex": "\\ell=R\\theta=2\\pi R\\,\\frac{\\theta}{360^\\circ}"
            },
            {
                "label": "Дуга параллели",
                "tex": "\\ell=R\\,\\Delta\\lambda\\cos\\varphi"
            },
            {
                "label": "Хорда",
                "tex": "\\ell=2R\\sin\\frac{\\theta}{2}"
            }
        ]
    },
    {
        "id": "ecliptic-equatorial",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Эклиптические → экваториальные координаты",
        "formulas": [
            {
                "label": "Склонение",
                "tex": "\\sin\\delta=\\sin\\beta\\cos\\varepsilon+\\cos\\beta\\sin\\varepsilon\\sin\\lambda"
            },
            {
                "label": "Прямое восхождение",
                "tex": "\\tan\\alpha=\\frac{\\sin\\lambda\\cos\\varepsilon-\\tan\\beta\\sin\\varepsilon}{\\cos\\lambda}"
            },
            {
                "label": "Угол эклиптики с горизонтом",
                "tex": "\\cos I=\\cos\\varepsilon\\sin\\varphi-\\sin\\varepsilon\\cos\\varphi\\sin s"
            }
        ],
        "note": "Для правильной четверти α лучше использовать atan2."
    },
    {
        "id": "equatorial-ecliptic",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Экваториальные → эклиптические координаты",
        "formulas": [
            {
                "label": "Широта",
                "tex": "\\sin\\beta=\\sin\\delta\\cos\\varepsilon-\\cos\\delta\\sin\\varepsilon\\sin\\alpha"
            },
            {
                "label": "Долгота",
                "tex": "\\tan\\lambda=\\frac{\\sin\\alpha\\cos\\varepsilon+\\tan\\delta\\sin\\varepsilon}{\\cos\\alpha}"
            }
        ],
        "note": "Для правильной четверти λ лучше использовать atan2."
    },
    {
        "id": "sun-coordinates",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Координаты Солнца по эклиптической долготе",
        "formulas": [
            {
                "label": "Склонение",
                "tex": "\\sin\\delta_\\odot=\\sin\\varepsilon\\sin\\lambda_\\odot"
            },
            {
                "label": "Прямое восхождение",
                "tex": "\\tan\\alpha_\\odot=\\cos\\varepsilon\\tan\\lambda_\\odot"
            }
        ]
    },
    {
        "id": "horizontal-parallax",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Горизонтальный параллакс",
        "formulas": [
            {
                "label": "Точно",
                "tex": "\\sin p=\\frac{R}{\\Delta}"
            },
            {
                "label": "Малый угол",
                "tex": "p\\simeq\\frac{R}{\\Delta}"
            }
        ]
    },
    {
        "id": "annual-parallax",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Годичный параллакс",
        "formulas": [
            {
                "tex": "p('')=\\frac{1}{d({\\rm pc})}"
            }
        ]
    },
    {
        "id": "proper-motion",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Тангенциальная скорость по собственному движению",
        "formulas": [
            {
                "tex": "v_t=4.74047\\,\\mu(''/{\\rm yr})\\,d({\\rm pc})=4.74047\\,\\frac{\\mu}{p}\\ {\\rm km\\,s^{-1}}"
            },
            {
                "label": "Полное собственное движение",
                "tex": "\\mu^2=(\\mu_\\alpha\\cos\\delta)^2+\\mu_\\delta^2"
            }
        ]
    },
    {
        "id": "closest-approach",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Наибольшее сближение звезды с Солнцем",
        "formulas": [
            {
                "label": "Минимальное расстояние",
                "tex": "d_{\\min}=d\\,\\frac{v_t}{v},\\qquad v=\\sqrt{v_r^2+v_t^2}"
            },
            {
                "label": "Отношение расстояний",
                "tex": "\\frac{d}{d_{\\min}}=\\sqrt{1+\\frac{v_r^2}{v_t^2}}"
            },
            {
                "label": "Момент сближения",
                "tex": "t=-\\frac{d\\,v_r}{v^2}"
            },
            {
                "label": "Собственное движение в этот момент",
                "tex": "\\mu=\\frac{v}{4.74\\,d_{\\min}}"
            }
        ],
        "note": "Прямолинейное равномерное движение; v_r>0 — звезда удаляется, сближение было в прошлом. μ в ″/год, v в км/с, d в пк."
    },
    {
        "id": "annual-aberration",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Годичная аберрация",
        "formulas": [
            {
                "tex": "\\Delta\\theta\\simeq\\frac{v_\\oplus}{c}\\sin\\Theta"
            }
        ],
        "note": "Максимум для Земли ≈20.5″."
    },
    {
        "id": "refraction",
        "category": "Небесная сфера и время",
        "level": "rare",
        "title": "Атмосферная рефракция",
        "formulas": [
            {
                "label": "Грубая оценка при нормальных условиях",
                "tex": "R\\simeq 60''\\tan z"
            },
            {
                "label": "Зависимость от состояния атмосферы",
                "tex": "R\\propto\\frac{P}{T}\\tan z"
            }
        ],
        "note": "Работает вдали от самого горизонта; T — абсолютная температура."
    },
    {
        "id": "sidereal-solar-day",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Звёздные и солнечные сутки",
        "formulas": [
            {
                "label": "Прямое вращение",
                "tex": "\\frac1{P_{\\rm sol}}=\\frac1{P_{\\rm sid}}-\\frac1{P_{\\rm orb}}"
            },
            {
                "label": "Обратное вращение",
                "tex": "\\frac1{P_{\\rm sol}}=\\frac1{P_{\\rm sid}}+\\frac1{P_{\\rm orb}}"
            }
        ]
    },
    {
        "id": "precession",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Прецессия земной оси",
        "formulas": [
            {
                "label": "Период и скорость",
                "tex": "P_{\\rm prec}\\approx25\\,800\\ {\\rm yr},\\qquad \\dot\\lambda\\approx50.3''/{\\rm yr}"
            },
            {
                "label": "Тропический и звёздный год",
                "tex": "\\frac1{T_{\\rm trop}}=\\frac1{T_{\\rm sid}}+\\frac1{P_{\\rm prec}}"
            }
        ],
        "note": "Полюс мира описывает круг радиуса ε ≈ 23.4° вокруг полюса эклиптики; точка весны движется к западу, навстречу Солнцу."
    },
    {
        "id": "equation-of-time",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Уравнение времени: приближение",
        "formulas": [
            {
                "tex": "E\\simeq 7.53^{\\rm m}\\cos\\alpha_\\odot+1.50^{\\rm m}\\sin\\alpha_\\odot-9.87^{\\rm m}\\sin2\\alpha_\\odot"
            }
        ],
        "note": "Приближённая формула из конспекта; знак E зависит от соглашения «истинное − среднее» или наоборот."
    },
    {
        "id": "solar-time",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Солнечное время: истинное, местное, всемирное, поясное",
        "formulas": [
            {
                "label": "Истинное солнечное время",
                "tex": "T_\\odot=t_\\odot+12^{\\rm h}"
            },
            {
                "label": "Через звёздное время",
                "tex": "T_\\odot=s-\\alpha_\\odot+12^{\\rm h}"
            },
            {
                "label": "Местное и всемирное",
                "tex": "T_\\lambda={\\rm UT}+\\lambda"
            },
            {
                "label": "Поясное",
                "tex": "T_N={\\rm UT}+N^{\\rm h}"
            }
        ],
        "note": "λ — восточная долгота в часах. Среднее и истинное солнечное время различаются на уравнение времени (equation-of-time). Летнее/декретное время: ещё +1ʰ."
    },
    {
        "id": "sun-annual-approx",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Грубая оценка координат Солнца по дате",
        "formulas": [
            {
                "label": "Эклиптическая долгота",
                "tex": "\\lambda_\\odot\\simeq 360^\\circ\\frac{N-N_{\\rm eq}}{365.2422}"
            },
            {
                "label": "Дальше",
                "tex": "\\sin\\delta_\\odot=\\sin\\varepsilon\\sin\\lambda_\\odot,\\qquad \\tan\\alpha_\\odot=\\cos\\varepsilon\\tan\\lambda_\\odot"
            }
        ]
    },
    {
        "id": "satellite-slant-range",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Спутник: дальность и видимая высота",
        "formulas": [
            {
                "label": "Дальность",
                "tex": "d=\\sqrt{r^2+R^2-2rR\\cos\\psi}"
            },
            {
                "label": "Высота",
                "tex": "\\sin h=\\frac{r\\cos\\psi-R}{d}"
            }
        ],
        "note": "r=R+H — расстояние спутника от центра планеты; ψ — центральный угол между наблюдателем и подспутниковой точкой."
    },
    {
        "id": "satellite-visible-cap",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Сколько поверхности видно со спутника",
        "formulas": [
            {
                "label": "Угол до горизонта",
                "tex": "\\cos\\psi=\\frac{R}{R+H}"
            },
            {
                "label": "Площадь шапки",
                "tex": "S=2\\pi R^2(1-\\cos\\psi)"
            },
            {
                "label": "Доля всей поверхности",
                "tex": "\\frac{S}{4\\pi R^2}=\\frac{1-\\cos\\psi}{2}"
            }
        ]
    },
    {
        "id": "solid-angle",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Телесный угол диска/шара",
        "formulas": [
            {
                "label": "Угловой радиус",
                "tex": "\\sin\\alpha=\\frac{R}{d}"
            },
            {
                "label": "Телесный угол",
                "tex": "\\Omega=2\\pi(1-\\cos\\alpha)\\simeq\\pi\\alpha^2"
            }
        ]
    },
    {
        "id": "small-angle",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Формула малого угла",
        "formulas": [
            {
                "tex": "\\theta\\simeq\\frac{\\ell}{d},\\qquad \\ell\\simeq d\\theta"
            },
            {
                "label": "В а.е. и парсеках",
                "tex": "\\theta('')=\\frac{\\ell({\\rm AU})}{d({\\rm pc})}"
            },
            {
                "label": "Радианы → секунды",
                "tex": "\\theta('')=206265\\,\\theta({\\rm rad})"
            }
        ],
        "note": "θ в радианах."
    },
    {
        "id": "horizon-dip",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Дальность и понижение горизонта",
        "formulas": [
            {
                "label": "Геометрия",
                "tex": "d\\simeq\\sqrt{2Rh}"
            },
            {
                "label": "Угол понижения",
                "tex": "\\theta\\simeq\\sqrt{\\frac{2h}{R}}"
            }
        ],
        "note": "Для h≪R."
    },
    {
        "id": "meteor-angular-speed",
        "category": "Небесная сфера и время",
        "level": "rare",
        "title": "Угловая скорость объекта",
        "formulas": [
            {
                "tex": "\\omega=\\frac{v_\\perp}{d}"
            }
        ]
    },
    {
        "id": "star-drift",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Дрейф звезды через поле зрения",
        "formulas": [
            {
                "label": "Скорость по параллели",
                "tex": "\\omega_{\\rm sky}=15^\\circ/{\\rm h}\\cdot\\cos\\delta"
            },
            {
                "label": "Поле по времени прохождения",
                "tex": "\\Theta\\simeq\\omega_{\\rm sky}\\Delta t"
            }
        ]
    },
    {
        "id": "eclipse-limit",
        "category": "Небесная сфера и время",
        "level": "rare",
        "title": "Затменные пределы",
        "formulas": [
            {
                "label": "Солнечное затмение (геоцентрически)",
                "tex": "|\\beta|<\\rho_\\odot+\\rho_{\\rm M}+p_{\\rm M}-p_\\odot"
            },
            {
                "label": "Радиус земной тени на расстоянии Луны",
                "tex": "\\rho_{\\rm sh}\\simeq p_{\\rm M}+p_\\odot-\\rho_\\odot"
            },
            {
                "label": "Лунное затмение",
                "tex": "|\\beta|<\\rho_{\\rm M}+\\rho_{\\rm sh}"
            },
            {
                "label": "Расстояние от узла",
                "tex": "\\sin\\beta=\\sin i\\,\\sin u\\ \\Rightarrow\\ u_{\\lim}\\simeq\\frac{\\beta_{\\lim}}{\\sin i}"
            }
        ],
        "note": "β — эклиптическая широта Луны в новолуние/полнолуние, ρ — угловые радиусы, p — горизонтальные параллаксы, i ≈ 5.15°. Пределы: солнечные ≈ 15.4°–18.5°, лунные ≈ 9.5°–12.2° от узла."
    },
    {
        "id": "obliquity-declination",
        "category": "Небесная сфера и время",
        "level": "rare",
        "title": "Сезонное склонение звезды для наблюдателя на планете",
        "formulas": [
            {
                "tex": "\\sin\\delta_\\star=\\sin\\varepsilon\\,\\sin L"
            }
        ],
        "note": "Для звезды, лежащей в плоскости орбиты, при нулевой эклиптической широте; L — сезонная орбитальная фаза."
    },
    {
        "id": "inverse-square-flux",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Светимость и поток",
        "formulas": [
            {
                "tex": "F=\\frac{L}{4\\pi d^2}"
            }
        ]
    },
    {
        "id": "pogson",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Формула Погсона",
        "formulas": [
            {
                "label": "Разность величин",
                "tex": "m_1-m_2=-2.5\\log_{10}\\frac{F_1}{F_2}"
            },
            {
                "label": "Отношение потоков",
                "tex": "\\frac{F_1}{F_2}=10^{-0.4(m_1-m_2)}"
            }
        ]
    },
    {
        "id": "combined-magnitude",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Суммарная звёздная величина",
        "formulas": [
            {
                "tex": "m_{\\rm tot}=-2.5\\log_{10}\\left(\\sum_i10^{-0.4m_i}\\right)"
            }
        ]
    },
    {
        "id": "distance-modulus",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Модуль расстояния",
        "formulas": [
            {
                "label": "Без поглощения",
                "tex": "m-M=5\\log_{10}\\frac{d}{10\\,{\\rm pc}}"
            },
            {
                "label": "С поглощением",
                "tex": "m-M=5\\log_{10}\\frac{d}{10\\,{\\rm pc}}+A"
            },
            {
                "label": "Погрешность расстояния",
                "tex": "\\frac{\\sigma_d}{d}=\\frac{\\ln10}{5}\\,\\sigma_{m-M}\\approx0.46\\,\\sigma_{m-M}"
            },
            {
                "label": "Поглощение растёт с расстоянием",
                "tex": "m-M=5\\log_{10}d-5+a\\,d"
            }
        ]
    },
    {
        "id": "luminosity-magnitude",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Абсолютная величина и светимость",
        "formulas": [
            {
                "tex": "M_1-M_2=-2.5\\log_{10}\\frac{L_1}{L_2}"
            },
            {
                "label": "Относительно Солнца",
                "tex": "\\frac{L}{L_\\odot}=10^{0.4(M_{{\\rm bol},\\odot}-M_{\\rm bol})}"
            }
        ]
    },
    {
        "id": "bolometric-correction",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Болометрическая поправка",
        "formulas": [
            {
                "tex": "BC=M_{\\rm bol}-M_V"
            }
        ]
    },
    {
        "id": "color-excess",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Цветовой избыток и поглощение",
        "formulas": [
            {
                "label": "Цветовой избыток",
                "tex": "E(B-V)=(B-V)-(B-V)_0=A_B-A_V"
            },
            {
                "label": "Стандартно в Млечном Пути",
                "tex": "A_V=R_VE(B-V),\\qquad R_V\\simeq3.1"
            }
        ]
    },
    {
        "id": "extinction-airmass",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Атмосферное поглощение и воздушная масса",
        "formulas": [
            {
                "label": "Приближённо",
                "tex": "X\\simeq\\sec z=\\frac1{\\sin h}"
            },
            {
                "label": "В звёздных величинах",
                "tex": "m(X)=m_0+kX"
            },
            {
                "label": "Через оптическую толщину",
                "tex": "I=I_0e^{-\\tau X},\\qquad A=1.086\\,\\tau X"
            }
        ]
    },
    {
        "id": "surface-brightness",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Поверхностная яркость и интегральная величина",
        "formulas": [
            {
                "tex": "m=\\mu-2.5\\log_{10}A_{\\rm arcsec^2}"
            },
            {
                "label": "Через L☉/пк²",
                "tex": "\\mu=M_\\odot+21.57-2.5\\log_{10}\\frac{I}{L_\\odot\\,{\\rm pc}^{-2}}"
            }
        ],
        "note": "Для равномерной поверхностной яркости μ в mag/arcsec²."
    },
    {
        "id": "stefan-boltzmann",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Закон Стефана–Больцмана",
        "formulas": [
            {
                "label": "Поток с поверхности",
                "tex": "F=\\sigma T^4"
            },
            {
                "label": "Светимость звезды",
                "tex": "L=4\\pi R^2\\sigma T_{\\rm eff}^4"
            },
            {
                "label": "Относительно Солнца",
                "tex": "\\frac{L}{L_\\odot}=\\left(\\frac{R}{R_\\odot}\\right)^2\\left(\\frac{T}{T_\\odot}\\right)^4"
            },
            {
                "label": "Поток у наблюдателя",
                "tex": "F=\\sigma T^4\\left(\\frac{R}{d}\\right)^2=\\sigma T^4\\alpha^2"
            }
        ]
    },
    {
        "id": "wien",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Закон смещения Вина",
        "formulas": [
            {
                "tex": "\\lambda_{\\max}T=b,\\qquad b\\simeq2.898\\times10^{-3}\\ {\\rm m\\,K}"
            }
        ]
    },
    {
        "id": "mass-luminosity",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Масса–светимость на главной последовательности",
        "formulas": [
            {
                "label": "M<0.43M☉",
                "tex": "\\frac{L}{L_\\odot}\\simeq0.23\\left(\\frac{M}{M_\\odot}\\right)^{2.3}"
            },
            {
                "label": "0.43–2 M☉",
                "tex": "\\frac{L}{L_\\odot}\\simeq\\left(\\frac{M}{M_\\odot}\\right)^4"
            },
            {
                "label": "2–55 M☉",
                "tex": "\\frac{L}{L_\\odot}\\simeq1.4\\left(\\frac{M}{M_\\odot}\\right)^{3.5}"
            },
            {
                "label": "M>55M☉",
                "tex": "\\frac{L}{L_\\odot}\\simeq3.2\\times10^4\\left(\\frac{M}{M_\\odot}\\right)"
            }
        ],
        "note": "Приближённая кусочная зависимость; коэффициенты зависят от выбранной калибровки."
    },
    {
        "id": "main-sequence-lifetime",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Время жизни на главной последовательности",
        "formulas": [
            {
                "label": "Оценка",
                "tex": "t_{\\rm MS}\\sim10^{10}{\\rm yr}\\,\\frac{M/M_\\odot}{L/L_\\odot}"
            },
            {
                "label": "Если L∝Mᵅ",
                "tex": "t_{\\rm MS}\\propto M^{1-\\alpha}"
            },
            {
                "label": "Ядерная шкала",
                "tex": "t_{\\rm nuc}\\simeq\\frac{f\\,\\varepsilon\\,Mc^2}{L},\\qquad f\\approx0.1,\\ \\varepsilon\\approx0.007"
            }
        ]
    },
    {
        "id": "kelvin-helmholtz",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Время Кельвина–Гельмгольца",
        "formulas": [
            {
                "tex": "t_{\\rm KH}\\sim\\frac{GM^2}{RL}"
            }
        ],
        "note": "Точный коэффициент порядка единицы зависит от модели внутренней структуры."
    },
    {
        "id": "limb-darkening",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Потемнение к краю диска",
        "formulas": [
            {
                "label": "Линейный закон",
                "tex": "I(\\mu)=I(1)\\,[1-u(1-\\mu)],\\qquad \\mu=\\cos\\theta"
            },
            {
                "label": "Точка на диске на расстоянии r от центра",
                "tex": "\\mu=\\sqrt{1-\\left(\\frac{r}{R}\\right)^2}"
            },
            {
                "label": "Средняя яркость диска",
                "tex": "\\frac{\\bar I}{I(1)}=1-\\frac{u}{3}"
            }
        ],
        "note": "θ — угол между лучом зрения и нормалью к поверхности. Для Солнца в видимом свете u ≈ 0.6."
    },
    {
        "id": "eddington",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Предел Эддингтона",
        "formulas": [
            {
                "tex": "L_{\\rm Edd}=\\frac{4\\pi GMm_pc}{\\sigma_T}"
            },
            {
                "label": "Численно",
                "tex": "L_{\\rm Edd}\\approx3.3\\times10^4L_\\odot\\,\\frac{M}{M_\\odot}"
            }
        ],
        "note": "Для полностью ионизованного водорода и томсоновского рассеяния."
    },
    {
        "id": "thomson",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Сечение Томсона",
        "formulas": [
            {
                "label": "Через классический радиус электрона",
                "tex": "\\sigma_T=\\frac{8\\pi}{3}r_e^2"
            },
            {
                "label": "Классический радиус",
                "tex": "r_e=\\frac{e^2}{4\\pi\\varepsilon_0m_ec^2}"
            }
        ]
    },
    {
        "id": "asteroid-H",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Диаметр астероида, альбедо и абсолютная величина",
        "formulas": [
            {
                "tex": "D({\\rm km})=\\frac{1329}{\\sqrt{p_V}}\\,10^{-H/5}"
            },
            {
                "label": "Видимая величина",
                "tex": "m=H+5\\log_{10}(r\\Delta)-2.5\\log_{10}\\phi(\\alpha)"
            }
        ],
        "note": "Стандартная фотометрическая оценка для геометрического альбедо p_V."
    },
    {
        "id": "metallicity",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Металличность",
        "formulas": [
            {
                "tex": "[{\\rm X/Y}]=\\log_{10}\\left(\\frac{N_X/N_Y}{(N_X/N_Y)_\\odot}\\right)"
            },
            {
                "label": "Сложение индексов",
                "tex": "[{\\rm Mg/H}]=[{\\rm Mg/Fe}]+[{\\rm Fe/H}]"
            }
        ]
    },
    {
        "id": "tully-fisher",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Соотношение Талли–Фишера",
        "formulas": [
            {
                "tex": "L\\propto v_{\\rm rot}^{\\,\\alpha}"
            },
            {
                "label": "В звёздных величинах",
                "tex": "M_2-M_1=-2.5\\,\\alpha\\log_{10}\\frac{v_2}{v_1}"
            }
        ],
        "note": "Показатель α зависит от фотометрической полосы и калибровки."
    },
    {
        "id": "cepheid-pl",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Цефеиды: период–светимость",
        "formulas": [
            {
                "tex": "M=a\\log_{10}P+b"
            },
            {
                "label": "Пример калибровки (OWAO)",
                "tex": "M_V=-2.43\\,(\\log_{10}P-1)-4.05"
            }
        ],
        "note": "Коэффициенты a и b зависят от полосы и конкретной калибровки; в задачах их могут задавать."
    },
    {
        "id": "phillips",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Сверхновые Ia: соотношение Филлипса",
        "formulas": [
            {
                "tex": "M_{\\max}(B)=M_0+\\alpha\\,[\\Delta m_{15}(B)-1.1]"
            }
        ],
        "note": "Эмпирическая форма; численные коэффициенты зависят от калибровки."
    },
    {
        "id": "transit-depth",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Глубина транзита экзопланеты",
        "formulas": [
            {
                "label": "По потоку",
                "tex": "\\delta=\\frac{\\Delta F}{F}\\simeq\\left(\\frac{R_p}{R_\\star}\\right)^2"
            },
            {
                "label": "В звёздных величинах",
                "tex": "\\Delta m=-2.5\\log_{10}(1-\\delta)"
            }
        ],
        "note": "Для центрального транзита и равномерного диска звезды."
    },
    {
        "id": "transit-duration",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Длительность центрального транзита",
        "formulas": [
            {
                "label": "Грубая оценка",
                "tex": "t_{\\rm tr}\\simeq\\frac{P}{\\pi}\\arcsin\\frac{R_\\star+R_p}{a}"
            },
            {
                "label": "Малый угол",
                "tex": "t_{\\rm tr}\\simeq\\frac{P}{\\pi}\\frac{R_\\star+R_p}{a}"
            },
            {
                "label": "Прицельный параметр",
                "tex": "b=\\frac{a\\cos i}{R_\\star}"
            },
            {
                "label": "Полная длительность при b ≠ 0",
                "tex": "t_{14}\\simeq\\frac{P}{\\pi}\\arcsin\\left(\\frac{\\sqrt{(R_\\star+R_p)^2-b^2R_\\star^2}}{a\\sin i}\\right)"
            }
        ],
        "note": "Для круговой орбиты, i≈90° и центрального транзита."
    },
    {
        "id": "planet-equilibrium-temp",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Равновесная температура планеты",
        "formulas": [
            {
                "tex": "T_{\\rm eq}=T_\\star\\left(\\frac{R_\\star}{2a}\\right)^{1/2}(1-A)^{1/4}"
            },
            {
                "label": "Через светимость звезды",
                "tex": "T_{\\rm eq}=\\left[\\frac{L(1-A)}{16\\pi\\sigma a^2}\\right]^{1/4}"
            },
            {
                "label": "Численно",
                "tex": "T_{\\rm eq}\\simeq278\\ {\\rm K}\\,(1-A)^{1/4}\\left(\\frac{L}{L_\\odot}\\right)^{1/4}\\left(\\frac{a}{\\rm AU}\\right)^{-1/2}"
            }
        ],
        "note": "Для полного перераспределения тепла и единичной излучательной способности."
    },
    {
        "id": "rv-semiamplitude",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Лучевая скорость звезды из-за планеты",
        "formulas": [
            {
                "tex": "K=\\left(\\frac{2\\pi G}{P}\\right)^{1/3}\\frac{m_p\\sin i}{(M_\\star+m_p)^{2/3}}\\frac1{\\sqrt{1-e^2}}"
            }
        ]
    },
    {
        "id": "binary-mass-function",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Функция масс спектрально-двойной",
        "formulas": [
            {
                "tex": "f(M)=\\frac{PK_1^3}{2\\pi G}(1-e^2)^{3/2}=\\frac{M_2^3\\sin^3i}{(M_1+M_2)^2}"
            }
        ]
    },
    {
        "id": "binary-rv-ratio",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Двойная: отношения скоростей и масс",
        "formulas": [
            {
                "tex": "M_1K_1=M_2K_2,\\qquad \\frac{M_1}{M_2}=\\frac{K_2}{K_1}"
            }
        ]
    },
    {
        "id": "binary-relative-orbit",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Двойная: масса по относительной орбите",
        "formulas": [
            {
                "tex": "M_1+M_2=\\frac{4\\pi^2a^3}{GP^2}"
            }
        ]
    },
    {
        "id": "binary-barycenter",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Двойная: орбиты компонентов вокруг центра масс",
        "formulas": [
            {
                "label": "Плечи",
                "tex": "M_1a_1=M_2a_2,\\qquad a=a_1+a_2"
            },
            {
                "label": "Орбита компонента",
                "tex": "a_1=\\frac{M_2}{M_1+M_2}\\,a"
            },
            {
                "label": "Скорость компонента",
                "tex": "v_1=\\frac{M_2}{M_1+M_2}\\,v_{\\rm rel}"
            },
            {
                "label": "Из кривой лучевых скоростей",
                "tex": "a_1\\sin i=\\frac{K_1P}{2\\pi}\\sqrt{1-e^2}"
            },
            {
                "label": "Сумма масс по K₁ и K₂ (e=0)",
                "tex": "(M_1+M_2)\\sin^3i=\\frac{P(K_1+K_2)^3}{2\\pi G}"
            }
        ],
        "note": "a — большая полуось относительной орбиты; v_rel — скорость одной звезды относительно другой."
    },
    {
        "id": "stellar-jeans",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Масса Джинса",
        "formulas": [
            {
                "label": "Масштаб",
                "tex": "M_J\\propto T^{3/2}\\rho^{-1/2}"
            },
            {
                "label": "Одна из стандартных форм",
                "tex": "M_J=\\frac{\\pi^{5/2}}{6}\\frac{c_s^3}{G^{3/2}\\rho^{1/2}}"
            }
        ]
    },
    {
        "id": "hydrostatic",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Гидростатическое равновесие звезды",
        "formulas": [
            {
                "label": "По радиусу",
                "tex": "\\frac{dP}{dr}=-\\frac{GM(r)\\rho}{r^2}"
            },
            {
                "label": "По массе",
                "tex": "\\frac{dP}{dm}=-\\frac{Gm}{4\\pi r^4}"
            }
        ]
    },
    {
        "id": "stellar-continuity",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Уравнение массы в звезде",
        "formulas": [
            {
                "tex": "\\frac{dM}{dr}=4\\pi r^2\\rho"
            }
        ]
    },
    {
        "id": "stellar-energy",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Уравнение светимости в звезде",
        "formulas": [
            {
                "tex": "\\frac{dL}{dr}=4\\pi r^2\\rho\\,\\varepsilon"
            }
        ]
    },
    {
        "id": "hydrogen-burning",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Горение водорода: pp-цепочка и CNO-цикл",
        "formulas": [
            {
                "label": "pp-I, шаг 1",
                "tex": "p+p\\to{}^2{\\rm H}+e^++\\nu_e"
            },
            {
                "label": "pp-I, шаг 2",
                "tex": "{}^2{\\rm H}+p\\to{}^3{\\rm He}+\\gamma"
            },
            {
                "label": "pp-I, шаг 3",
                "tex": "{}^3{\\rm He}+{}^3{\\rm He}\\to{}^4{\\rm He}+2p"
            },
            {
                "label": "CNO, первая половина",
                "tex": "{}^{12}{\\rm C}\\xrightarrow{(p,\\gamma)}{}^{13}{\\rm N}\\xrightarrow{\\beta^+}{}^{13}{\\rm C}\\xrightarrow{(p,\\gamma)}{}^{14}{\\rm N}"
            },
            {
                "label": "CNO, вторая половина",
                "tex": "{}^{14}{\\rm N}\\xrightarrow{(p,\\gamma)}{}^{15}{\\rm O}\\xrightarrow{\\beta^+}{}^{15}{\\rm N}\\xrightarrow{(p,\\alpha)}{}^{12}{\\rm C}"
            },
            {
                "label": "Итог",
                "tex": "4p\\to{}^4{\\rm He}+2e^++2\\nu_e,\\qquad Q\\approx26.7\\ {\\rm MeV}"
            },
            {
                "label": "Зависимость от температуры",
                "tex": "\\varepsilon_{pp}\\propto\\rho T^4,\\qquad \\varepsilon_{\\rm CNO}\\propto\\rho T^{16\\text{–}20}"
            },
            {
                "label": "Тройной альфа-процесс",
                "tex": "3\\,{}^4{\\rm He}\\to{}^{12}{\\rm C},\\qquad \\varepsilon_{3\\alpha}\\propto\\rho^2T^{40}"
            }
        ],
        "note": "CNO преобладает при M ≳ 1.3 M☉ (T_c ≳ 1.7·10⁷ K); углерод в цикле — катализатор."
    },
    {
        "id": "radiative-gradient",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Лучистый перенос энергии в звезде",
        "formulas": [
            {
                "tex": "\\frac{dT}{dr}=-\\frac{3\\kappa\\rho L}{16\\pi ac\\,T^3r^2}"
            }
        ],
        "note": "a=4σ/c — радиационная постоянная."
    },
    {
        "id": "opacity-mfp",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Непрозрачность и длина свободного пробега фотона",
        "formulas": [
            {
                "tex": "\\ell=\\frac1{\\kappa\\rho},\\qquad \\kappa=\\frac1{\\rho\\ell}"
            },
            {
                "label": "Случайное блуждание фотона",
                "tex": "N\\simeq\\left(\\frac{R}{\\ell}\\right)^2,\\qquad t_{\\rm diff}\\simeq\\frac{R^2}{\\ell c}"
            }
        ]
    },
    {
        "id": "wolf-number",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Число Вольфа",
        "formulas": [
            {
                "tex": "R=k(10g+s)"
            }
        ],
        "note": "g — число групп пятен, s — число отдельных пятен, k — коэффициент наблюдателя."
    },
    {
        "id": "mean-molecular-weight",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Средний молекулярный вес полностью ионизованного газа",
        "formulas": [
            {
                "label": "Общий вид",
                "tex": "\\frac1\\mu=\\sum_i\\frac{X_i(1+Z_i)}{A_i}"
            },
            {
                "label": "H/He/Z смесь",
                "tex": "\\frac1\\mu\\simeq2X+\\frac34Y+\\frac12Z"
            }
        ]
    },
    {
        "id": "degenerate-pressure",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Давление вырожденного электронного газа",
        "formulas": [
            {
                "label": "Нерелятивистский",
                "tex": "P\\propto\\rho^{5/3}"
            },
            {
                "label": "Ультрарелятивистский",
                "tex": "P\\propto\\rho^{4/3}"
            }
        ]
    },
    {
        "id": "chandrasekhar",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Предел Чандрасекара",
        "formulas": [
            {
                "tex": "M_{\\rm Ch}\\simeq\\frac{5.83}{\\mu_e^2}M_\\odot\\simeq1.44M_\\odot\\quad(\\mu_e\\simeq2)"
            }
        ]
    },
    {
        "id": "stellar-radius-hr",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Линии постоянного радиуса на H–R диаграмме",
        "formulas": [
            {
                "tex": "L=4\\pi\\sigma R^2T_{\\rm eff}^4\\quad\\Longrightarrow\\quad \\log L=2\\log R+4\\log T_{\\rm eff}+{\\rm const}"
            }
        ]
    },
    {
        "id": "star-counts",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Подсчёты звёзд (однородное распределение)",
        "formulas": [
            {
                "label": "Число звёзд ярче m",
                "tex": "\\log_{10}N(<m)=0.6\\,m+{\\rm const}"
            },
            {
                "label": "На одну звёздную величину",
                "tex": "\\frac{N(<m+1)}{N(<m)}=10^{0.6}\\approx4"
            }
        ],
        "note": "Звёзды одной светимости, равномерно в пространстве, без поглощения. Площадь неба 41 253 кв. град."
    },
    {
        "id": "thin-lens",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Формула тонкой линзы",
        "formulas": [
            {
                "tex": "\\frac1f=\\frac1a+\\frac1b"
            },
            {
                "label": "Линейное увеличение",
                "tex": "\\Gamma=-\\frac{b}{a}"
            }
        ]
    },
    {
        "id": "lensmaker",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Формула изготовителя линзы",
        "formulas": [
            {
                "tex": "\\frac1f=(n-1)\\left(\\frac1{R_1}-\\frac1{R_2}\\right)"
            }
        ],
        "note": "Для тонкой линзы в воздухе."
    },
    {
        "id": "lenses-contact",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Тонкие линзы в контакте",
        "formulas": [
            {
                "tex": "\\frac1F=\\sum_i\\frac1{f_i}"
            }
        ]
    },
    {
        "id": "optical-power",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Оптическая сила",
        "formulas": [
            {
                "tex": "D_{\\rm opt}=\\frac1{f({\\rm m})}"
            }
        ],
        "note": "Единица — диоптрия."
    },
    {
        "id": "telescope-magnification",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Угловое увеличение телескопа",
        "formulas": [
            {
                "tex": "\\Gamma=\\left|\\frac{F_{\\rm obj}}{f_{\\rm eye}}\\right|"
            }
        ]
    },
    {
        "id": "exit-pupil",
        "category": "Оптика и наблюдения",
        "level": "selection",
        "title": "Выходной зрачок и яркость в телескопе",
        "formulas": [
            {
                "label": "Выходной зрачок",
                "tex": "d'=\\frac{D}{\\Gamma}"
            },
            {
                "label": "Протяжённый объект",
                "tex": "\\frac{B_{\\rm tel}}{B_{\\rm eye}}=\\min\\left[1,\\left(\\frac{D}{\\Gamma d_{\\rm eye}}\\right)^2\\right]"
            },
            {
                "label": "Точечный источник",
                "tex": "\\frac{F_{\\rm tel}}{F_{\\rm eye}}=\\left(\\frac{D}{d_{\\rm eye}}\\right)^2"
            },
            {
                "label": "Равнозрачковое увеличение",
                "tex": "\\Gamma_{\\min}=\\frac{D}{d_{\\rm eye}}"
            }
        ],
        "note": "Без потерь света в оптике; зрачок глаза ночью d_eye ≈ 6–7 мм. Телескоп не делает протяжённый объект ярче, чем глазом."
    },
    {
        "id": "telescope-fov",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Истинное поле зрения телескопа",
        "formulas": [
            {
                "tex": "\\Theta_{\\rm true}\\simeq\\frac{\\Theta_{\\rm apparent}}{\\Gamma}"
            }
        ]
    },
    {
        "id": "telescope-focal-ratio",
        "category": "Оптика и наблюдения",
        "level": "selection",
        "title": "Относительное отверстие и освещённость изображения",
        "formulas": [
            {
                "label": "Фокусное отношение f/N",
                "tex": "N=\\frac{F}{D}"
            },
            {
                "label": "Освещённость изображения протяжённого объекта",
                "tex": "E=\\frac{\\pi}{4}\\,B\\left(\\frac{D}{F}\\right)^2"
            },
            {
                "label": "Экспозиция протяжённого объекта",
                "tex": "t\\propto\\left(\\frac{F}{D}\\right)^2"
            }
        ],
        "note": "B — яркость объекта (Вт·м⁻²·ср⁻¹). Относительное отверстие — D/F; «светосила» в строгом смысле — (D/F)²."
    },
    {
        "id": "plate-scale",
        "category": "Оптика и наблюдения",
        "level": "selection",
        "title": "Пиксельный масштаб",
        "formulas": [
            {
                "label": "В радианах",
                "tex": "\\theta_{\\rm pix}\\simeq\\frac{p}{F}"
            },
            {
                "label": "В угловых секундах",
                "tex": "\\theta_{\\rm pix}('')=206265\\,\\frac{p}{F}"
            }
        ],
        "note": "p и F в одинаковых единицах."
    },
    {
        "id": "detector-fov",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Поле зрения матрицы",
        "formulas": [
            {
                "label": "Точно",
                "tex": "\\Theta=2\\arctan\\frac{d}{2F}"
            },
            {
                "label": "Малый угол",
                "tex": "\\Theta\\simeq\\frac{d}{F}"
            }
        ]
    },
    {
        "id": "focal-image-scale",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Размер изображения в фокальной плоскости",
        "formulas": [
            {
                "tex": "\\ell=F\\tan\\theta\\simeq F\\theta"
            }
        ]
    },
    {
        "id": "rayleigh",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Критерий Рэлея",
        "formulas": [
            {
                "tex": "\\theta_{\\rm min}=1.22\\frac{\\lambda}{D}"
            }
        ]
    },
    {
        "id": "airy-disk",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Диск Эйри в фокальной плоскости",
        "formulas": [
            {
                "label": "Радиус до первого минимума",
                "tex": "r_{\\rm Airy}=1.22\\,\\lambda\\frac{F}{D}"
            },
            {
                "label": "Диаметр",
                "tex": "d_{\\rm Airy}=2.44\\,\\lambda\\frac{F}{D}"
            }
        ]
    },
    {
        "id": "grating",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Дифракционная решётка",
        "formulas": [
            {
                "tex": "d\\sin\\theta_m=m\\lambda"
            },
            {
                "label": "Наклонное падение",
                "tex": "d(\\sin\\alpha\\pm\\sin\\beta)=m\\lambda"
            },
            {
                "label": "Угловая дисперсия",
                "tex": "\\frac{d\\beta}{d\\lambda}=\\frac{m}{d\\cos\\beta}"
            },
            {
                "label": "Линейная дисперсия",
                "tex": "\\frac{dx}{d\\lambda}=\\frac{mf}{d\\cos\\beta}"
            }
        ]
    },
    {
        "id": "grating-resolution",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Разрешающая сила дифракционной решётки",
        "formulas": [
            {
                "tex": "\\mathcal R=\\frac{\\lambda}{\\Delta\\lambda}=mN"
            }
        ]
    },
    {
        "id": "grating-central-width",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Ширина центрального максимума решётки",
        "formulas": [
            {
                "tex": "\\Delta\\theta_{\\rm full}\\simeq\\frac{2\\lambda}{Nd\\cos\\theta}\\simeq\\frac{2\\lambda}{L\\cos\\theta}"
            }
        ],
        "note": "Полная угловая ширина между соседними первыми минимумами."
    },
    {
        "id": "spectral-resolution",
        "category": "Оптика и наблюдения",
        "level": "selection",
        "title": "Спектральное разрешение и скорость",
        "formulas": [
            {
                "tex": "\\mathcal R=\\frac{\\lambda}{\\Delta\\lambda}\\simeq\\frac{c}{\\Delta v}"
            }
        ]
    },
    {
        "id": "doppler-nonrel",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Эффект Доплера при v ≪ c",
        "formulas": [
            {
                "label": "По длине волны",
                "tex": "\\frac{\\Delta\\lambda}{\\lambda_0}=\\frac{v_r}{c}"
            },
            {
                "label": "Через красное смещение",
                "tex": "v_r\\simeq cz"
            },
            {
                "label": "По частоте",
                "tex": "\\frac{\\Delta\\nu}{\\nu_0}\\simeq-\\frac{v_r}{c}"
            }
        ],
        "note": "v_r>0 — удаление. Годится при z≲0.1; для больших скоростей — redshift-beta / rel-doppler."
    },
    {
        "id": "doppler-sound",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Эффект Доплера для звука",
        "formulas": [
            {
                "tex": "\\nu=\\nu_0\\,\\frac{c_s+v_{\\rm obs}}{c_s-v_{\\rm src}}"
            }
        ],
        "note": "c_s — скорость звука в среде; скорости отсчитываются относительно среды и положительны, когда наблюдатель и источник движутся навстречу друг другу."
    },
    {
        "id": "interferometer-resolution",
        "category": "Оптика и наблюдения",
        "level": "selection",
        "title": "Интерферометр: угловой масштаб",
        "formulas": [
            {
                "label": "Шаг полос",
                "tex": "\\Delta\\theta\\simeq\\frac{\\lambda}{B}"
            },
            {
                "label": "Полусдвиг полосы",
                "tex": "\\delta\\theta\\simeq\\frac{\\lambda}{2B}"
            },
            {
                "label": "Опыт Юнга: ширина полосы",
                "tex": "\\Delta x=\\frac{\\lambda l}{d}"
            }
        ]
    },
    {
        "id": "snell",
        "category": "Оптика и наблюдения",
        "level": "base",
        "title": "Закон Снеллиуса",
        "formulas": [
            {
                "tex": "n_1\\sin\\theta_1=n_2\\sin\\theta_2"
            },
            {
                "label": "Кажущаяся глубина (параксиально)",
                "tex": "h'=\\frac{h}{n}"
            }
        ]
    },
    {
        "id": "achromatic-doublet",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Ахроматическая склейка двух тонких линз",
        "formulas": [
            {
                "label": "Суммарная сила",
                "tex": "\\Phi=\\Phi_1+\\Phi_2"
            },
            {
                "label": "Условие ахроматизации",
                "tex": "\\frac{\\Phi_1}{V_1}+\\frac{\\Phi_2}{V_2}=0"
            }
        ],
        "note": "V — число Аббе; если в задаче даны n для двух цветов, условие эквивалентно равенству суммарной оптической силы для этих цветов."
    },
    {
        "id": "equivalent-width",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Эквивалентная ширина спектральной линии",
        "formulas": [
            {
                "label": "По длине волны",
                "tex": "W_\\lambda=\\int\\left(1-\\frac{F_\\lambda^L}{F_\\lambda^C}\\right)d\\lambda"
            },
            {
                "label": "По частоте",
                "tex": "W_\\nu=\\int\\left(1-\\frac{F_\\nu^L}{F_\\nu^C}\\right)d\\nu"
            },
            {
                "label": "Связь",
                "tex": "W_\\nu=\\frac{\\nu_0^2}{c}\\,W_\\lambda=\\frac{c}{\\lambda_0^2}\\,W_\\lambda"
            }
        ]
    },
    {
        "id": "radiometer",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Радиометрическое уравнение",
        "formulas": [
            {
                "tex": "\\Delta T=\\frac{T_{\\rm sys}}{\\sqrt{\\Delta\\nu\\,t}}"
            }
        ],
        "note": "Базовая форма для теплового шума радиоприёмника."
    },
    {
        "id": "antenna-flux-power",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Поток и мощность радиотелескопа",
        "formulas": [
            {
                "tex": "P=S_\\nu A_{\\rm eff}\\Delta\\nu"
            }
        ]
    },
    {
        "id": "ideal-gas",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Уравнение идеального газа",
        "formulas": [
            {
                "tex": "pV=\\nu RT=NkT"
            },
            {
                "label": "Концентрация и среднее расстояние",
                "tex": "n=\\frac{p}{kT},\\qquad \\langle s\\rangle\\simeq n^{-1/3}"
            }
        ]
    },
    {
        "id": "amount-of-substance",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Количество вещества",
        "formulas": [
            {
                "label": "Моли",
                "tex": "\\nu=\\frac{N}{N_A}=\\frac{m}{\\mu}"
            },
            {
                "label": "Масса одной частицы",
                "tex": "m_0=\\frac{\\mu}{N_A}"
            }
        ],
        "note": "μ — молярная масса (как в rms-speed и gas-density)."
    },
    {
        "id": "gas-density",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Плотность идеального газа",
        "formulas": [
            {
                "tex": "\\rho=\\frac{p\\mu}{RT}=\\frac{pm}{kT}"
            }
        ]
    },
    {
        "id": "mixture-molar-mass",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Средняя молярная масса смеси",
        "formulas": [
            {
                "label": "По мольным долям",
                "tex": "\\bar\\mu=\\sum_i x_i\\mu_i"
            },
            {
                "label": "По массовым долям",
                "tex": "\\frac1{\\bar\\mu}=\\sum_i\\frac{w_i}{\\mu_i}"
            },
            {
                "label": "Нейтральный атомарный газ",
                "tex": "\\frac1{\\mu}=X+\\frac{Y}{4}+\\frac{Z}{\\langle A\\rangle}"
            }
        ],
        "note": "Для молекулярного водорода H₂ вместо X ставят X/2. Ионизованный газ — карточка mean-molecular-weight."
    },
    {
        "id": "monoatomic-energy",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Внутренняя энергия одноатомного идеального газа",
        "formulas": [
            {
                "tex": "U=\\frac32NkT=\\frac32\\nu RT"
            }
        ]
    },
    {
        "id": "rms-speed",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Среднеквадратичная скорость молекул",
        "formulas": [
            {
                "tex": "v_{\\rm rms}=\\sqrt{\\frac{3kT}{m}}=\\sqrt{\\frac{3RT}{\\mu}}"
            }
        ]
    },
    {
        "id": "sound-speed",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Скорость звука",
        "formulas": [
            {
                "tex": "c_s=\\sqrt{\\frac{\\gamma kT}{\\mu m_u}}=\\sqrt{\\frac{\\gamma RT}{\\mu_{\\rm mol}}}"
            }
        ]
    },
    {
        "id": "barometric",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Барометрическая формула и высота шкалы",
        "formulas": [
            {
                "label": "Давление",
                "tex": "p(h)=p_0e^{-h/H}"
            },
            {
                "label": "Высота шкалы",
                "tex": "H=\\frac{kT}{mg}=\\frac{RT}{\\mu g}"
            }
        ]
    },
    {
        "id": "mean-free-path",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Средняя длина свободного пробега",
        "formulas": [
            {
                "tex": "\\ell=\\frac1{\\sqrt2\\,n\\sigma}"
            },
            {
                "label": "Сечение твёрдых шаров",
                "tex": "\\sigma=\\pi d^2"
            },
            {
                "label": "Время между столкновениями",
                "tex": "\\tau=\\frac{\\ell}{\\bar v}"
            }
        ]
    },
    {
        "id": "maxwell-1d",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Одномерное распределение Максвелла",
        "formulas": [
            {
                "tex": "f(v_x)=\\sqrt{\\frac{m}{2\\pi kT}}\\exp\\left(-\\frac{mv_x^2}{2kT}\\right)"
            }
        ]
    },
    {
        "id": "maxwell-speed",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Распределение Максвелла по модулю скорости",
        "formulas": [
            {
                "label": "Распределение по модулю скорости",
                "tex": "f(v)=4\\pi\\left(\\frac{m}{2\\pi kT}\\right)^{3/2}v^2e^{-mv^2/(2kT)}"
            },
            {
                "label": "Наиболее вероятная скорость",
                "tex": "v_{\\rm mp}=\\sqrt{\\frac{2kT}{m}}"
            },
            {
                "label": "Средняя скорость",
                "tex": "\\langle v\\rangle=\\sqrt{\\frac{8kT}{\\pi m}}"
            },
            {
                "label": "Среднеквадратичная скорость",
                "tex": "v_{\\rm rms}=\\sqrt{\\frac{3kT}{m}}"
            }
        ]
    },
    {
        "id": "boltzmann",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Распределение Больцмана по уровням",
        "formulas": [
            {
                "tex": "\\frac{n_i}{n_j}=\\frac{g_i}{g_j}\\exp\\left(-\\frac{E_i-E_j}{kT}\\right)"
            }
        ]
    },
    {
        "id": "adiabat",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Адиабата идеального газа",
        "formulas": [
            {
                "label": "Пуассон",
                "tex": "pV^\\gamma={\\rm const}"
            },
            {
                "label": "T–V",
                "tex": "TV^{\\gamma-1}={\\rm const}"
            },
            {
                "label": "T–p",
                "tex": "T^\\gamma p^{1-\\gamma}={\\rm const}"
            },
            {
                "label": "Показатель",
                "tex": "\\gamma=\\frac{C_p}{C_V}"
            },
            {
                "label": "Через число степеней свободы",
                "tex": "\\gamma=\\frac{i+2}{i}"
            }
        ]
    },
    {
        "id": "photon-energy",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Энергия фотона",
        "formulas": [
            {
                "tex": "E=h\\nu=\\frac{hc}{\\lambda}"
            },
            {
                "label": "Удобная форма",
                "tex": "\\lambda({\\rm nm})\\approx\\frac{1240}{E({\\rm eV})}"
            }
        ]
    },
    {
        "id": "photon-rate",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Число фотонов по мощности",
        "formulas": [
            {
                "tex": "\\dot N=\\frac{P}{h\\nu}=\\frac{P\\lambda}{hc}"
            }
        ]
    },
    {
        "id": "radiation-constant",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Плотность энергии чёрного излучения",
        "formulas": [
            {
                "label": "Радиационная постоянная",
                "tex": "a=\\frac{4\\sigma}{c}=\\frac{\\pi^2k_B^4}{15\\hbar^3c^3}"
            },
            {
                "label": "Плотность энергии",
                "tex": "u=aT^4=\\frac{4\\sigma}{c}T^4"
            }
        ]
    },
    {
        "id": "photon-gas-pressure",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Давление фотонного газа",
        "formulas": [
            {
                "tex": "p_{\\rm rad}=\\frac{u}{3}=\\frac{4\\sigma}{3c}T^4"
            }
        ]
    },
    {
        "id": "planck-nu",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Закон Планка по частоте",
        "formulas": [
            {
                "tex": "B_\\nu(T)=\\frac{2h\\nu^3}{c^2}\\frac1{e^{h\\nu/(kT)}-1}"
            }
        ]
    },
    {
        "id": "planck-lambda",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Закон Планка по длине волны",
        "formulas": [
            {
                "tex": "B_\\lambda(T)=\\frac{2hc^2}{\\lambda^5}\\frac1{e^{hc/(\\lambda kT)}-1}"
            }
        ]
    },
    {
        "id": "rayleigh-jeans",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Приближение Рэлея–Джинса",
        "formulas": [
            {
                "label": "По частоте",
                "tex": "B_\\nu\\simeq\\frac{2kT\\nu^2}{c^2}"
            },
            {
                "label": "По длине волны",
                "tex": "B_\\lambda\\simeq\\frac{2ckT}{\\lambda^4}"
            }
        ],
        "note": "При hν≪kT."
    },
    {
        "id": "brightness-temperature",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Яркостная температура в приближении Рэлея–Джинса",
        "formulas": [
            {
                "label": "Через Iν",
                "tex": "T_b=\\frac{c^2I_\\nu}{2k\\nu^2}"
            },
            {
                "label": "Через Iλ",
                "tex": "T_b=\\frac{\\lambda^4 I_\\lambda}{2ck}"
            }
        ]
    },
    {
        "id": "specific-intensity",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Интенсивность и поток",
        "formulas": [
            {
                "label": "Определение",
                "tex": "I_\\nu=\\frac{dE}{dA\\,dt\\,d\\nu\\,d\\Omega\\,\\cos\\theta}"
            },
            {
                "label": "Поток",
                "tex": "dF_\\nu=I_\\nu\\cos\\theta\\,d\\Omega"
            },
            {
                "label": "Равномерный малый источник",
                "tex": "F_\\nu\\simeq I_\\nu\\Omega"
            }
        ]
    },
    {
        "id": "optical-depth",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Оптическая толщина и закон Бугера–Ламберта",
        "formulas": [
            {
                "label": "Оптическая толщина",
                "tex": "\\tau=\\int\\alpha_\\nu\\,ds\\simeq n\\sigma L"
            },
            {
                "label": "Ослабление",
                "tex": "I=I_0e^{-\\tau}"
            }
        ]
    },
    {
        "id": "column-density",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Лучевая (колонковая) концентрация",
        "formulas": [
            {
                "label": "Определение",
                "tex": "N_{\\rm col}=\\int n\\,dl\\simeq nL"
            },
            {
                "label": "Масса в столбе сечения S",
                "tex": "M=N_{\\rm col}\\,S\\,m"
            },
            {
                "label": "Связь с оптической толщиной",
                "tex": "\\tau=\\sigma N_{\\rm col}"
            }
        ]
    },
    {
        "id": "radiative-transfer",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Уравнение переноса излучения",
        "formulas": [
            {
                "label": "Обычная форма",
                "tex": "\\frac{dI_\\nu}{ds}=j_\\nu-\\alpha_\\nu I_\\nu"
            },
            {
                "label": "Через τ",
                "tex": "\\frac{dI_\\nu}{d\\tau_\\nu}=-I_\\nu+S_\\nu,\\qquad S_\\nu=\\frac{j_\\nu}{\\alpha_\\nu}"
            }
        ],
        "note": "Знак у формы через τ зависит от того, в какую сторону растёт τ; это соглашение надо проверять по условию."
    },
    {
        "id": "uniform-slab",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Однородный изотермический слой",
        "formulas": [
            {
                "tex": "I_\\nu=I_{\\nu,0}e^{-\\tau_\\nu}+S_\\nu\\left(1-e^{-\\tau_\\nu}\\right)"
            }
        ],
        "note": "Если фон отсутствует: Iν=Sν(1−e^(−τν))."
    },
    {
        "id": "light-pressure",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Давление света на поверхность",
        "formulas": [
            {
                "label": "Поглощение",
                "tex": "p=\\frac{I}{c}"
            },
            {
                "label": "Идеальное отражение",
                "tex": "p=\\frac{2I}{c}"
            },
            {
                "label": "Доля отражения",
                "tex": "p=\\frac{(1+\\mathcal R)I}{c}"
            },
            {
                "label": "Плотность энергии параллельного пучка",
                "tex": "u=\\frac{I}{c}"
            }
        ],
        "note": "I — плотность потока излучения (Вт/м²), падение по нормали."
    },
    {
        "id": "radiation-force",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Сила светового давления",
        "formulas": [
            {
                "tex": "F=pS=\\frac{(1+\\mathcal R)LS}{4\\pi r^2c}"
            },
            {
                "label": "Пылинка: отношение к тяготению",
                "tex": "\\beta=\\frac{F_{\\rm rad}}{F_{\\rm grav}}=\\frac{3L}{16\\pi GMc\\,\\rho s}"
            }
        ]
    },
    {
        "id": "stellar-wind-pressure",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Динамическое давление звёздного ветра",
        "formulas": [
            {
                "tex": "p_{\\rm dyn}=\\rho v^2=nmv^2"
            }
        ]
    },
    {
        "id": "thermal-doppler",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Тепловое доплеровское уширение",
        "formulas": [
            {
                "tex": "\\frac{\\Delta\\nu_{\\rm FWHM}}{\\nu_0}=\\sqrt{\\frac{8kT\\ln2}{mc^2}}"
            },
            {
                "label": "По длине волны",
                "tex": "\\frac{\\Delta\\lambda_{\\rm FWHM}}{\\lambda_0}=\\sqrt{\\frac{8kT\\ln2}{mc^2}}"
            }
        ]
    },
    {
        "id": "magnetic-pressure",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Магнитное и тепловое давление плазмы",
        "formulas": [
            {
                "label": "Магнитное",
                "tex": "P_B=\\frac{B^2}{2\\mu_0}"
            },
            {
                "label": "Тепловое",
                "tex": "P_{\\rm th}=nkT"
            }
        ]
    },
    {
        "id": "debye-length",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Дебаевская длина",
        "formulas": [
            {
                "tex": "\\lambda_D=\\sqrt{\\frac{\\varepsilon_0kT}{n_e e^2}}"
            }
        ]
    },
    {
        "id": "continuity-fluid",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Уравнение неразрывности",
        "formulas": [
            {
                "tex": "\\frac{\\partial\\rho}{\\partial t}+\\nabla\\cdot(\\rho\\vec v)=0"
            },
            {
                "label": "Стационарный сферический поток",
                "tex": "\\dot M=4\\pi r^2\\rho v={\\rm const}"
            }
        ]
    },
    {
        "id": "toomre-q",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Критерий Тумре для газового диска",
        "formulas": [
            {
                "tex": "Q=\\frac{c_s\\kappa}{\\pi G\\Sigma}"
            }
        ],
        "note": "Локальная осесимметричная устойчивость газового диска: Q>1."
    },
    {
        "id": "snr",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Сигнал/шум при фотометрии",
        "formulas": [
            {
                "tex": "{\\rm SNR}=\\frac{N_s}{\\sqrt{N_s+N_b+N_d+n_{\\rm pix}\\sigma_R^2}}"
            }
        ],
        "note": "Конкретная запись меняется с принятой моделью фона, тёмного тока и шума считывания."
    },
    {
        "id": "debroglie",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Длина волны де Бройля",
        "formulas": [
            {
                "tex": "\\lambda=\\frac{h}{p}\\simeq\\frac{h}{mv}"
            }
        ]
    },
    {
        "id": "bohr-angular",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Квантование момента в модели Бора",
        "formulas": [
            {
                "tex": "m_evr=n\\hbar"
            }
        ]
    },
    {
        "id": "bohr-levels",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "selection",
        "title": "Атом водорода: радиусы и энергии уровней",
        "formulas": [
            {
                "label": "Радиус",
                "tex": "r_n=a_0\\frac{n^2}{Z}"
            },
            {
                "label": "Энергия",
                "tex": "E_n=-13.6\\,{\\rm eV}\\,\\frac{Z^2}{n^2}"
            },
            {
                "label": "Статистический вес уровня",
                "tex": "g_n=2n^2"
            }
        ]
    },
    {
        "id": "rydberg",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "selection",
        "title": "Формула Ридберга",
        "formulas": [
            {
                "tex": "\\frac1\\lambda=R_\\infty Z^2\\left(\\frac1{n_1^2}-\\frac1{n_2^2}\\right),\\qquad n_2>n_1"
            },
            {
                "label": "Комбинационный принцип Ритца",
                "tex": "\\frac1{\\lambda_{13}}=\\frac1{\\lambda_{12}}+\\frac1{\\lambda_{23}}"
            }
        ]
    },
    {
        "id": "photoelectric",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "base",
        "title": "Фотоэффект",
        "formulas": [
            {
                "label": "Уравнение Эйнштейна",
                "tex": "h\\nu=A+K_{\\max}"
            },
            {
                "label": "Запирающее напряжение",
                "tex": "K_{\\max}=eU_{\\rm stop}"
            },
            {
                "label": "Красная граница",
                "tex": "\\lambda_{\\rm red}=\\frac{hc}{A}"
            }
        ]
    },
    {
        "id": "photo-current",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Фототок насыщения",
        "formulas": [
            {
                "label": "Число фотонов",
                "tex": "\\dot N_\\gamma=\\frac{P}{h\\nu}"
            },
            {
                "label": "При квантовом выходе η",
                "tex": "I_{\\rm sat}=e\\eta\\dot N_\\gamma"
            }
        ]
    },
    {
        "id": "radioactive-decay",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "selection",
        "title": "Радиоактивный распад",
        "formulas": [
            {
                "label": "Закон",
                "tex": "N=N_0e^{-\\lambda t}"
            },
            {
                "label": "Среднее время жизни",
                "tex": "\\tau=\\frac1\\lambda"
            },
            {
                "label": "Период полураспада",
                "tex": "T_{1/2}=\\frac{\\ln2}{\\lambda}"
            },
            {
                "label": "Несколько каналов распада",
                "tex": "\\lambda=\\sum_i\\lambda_i"
            },
            {
                "label": "Вероятность распада за t",
                "tex": "P(t)=1-e^{-\\lambda t}"
            }
        ]
    },
    {
        "id": "mass-energy",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "selection",
        "title": "Дефект массы и энергия связи",
        "formulas": [
            {
                "tex": "E=mc^2,\\qquad E_{\\rm bind}=\\Delta m\\,c^2"
            },
            {
                "label": "Дефект массы",
                "tex": "\\Delta m=Zm_p+(A-Z)m_n-M_{\\rm nuc}"
            },
            {
                "label": "Атомная единица массы",
                "tex": "1\\ {\\rm u}\\cdot c^2=931.5\\ {\\rm MeV}"
            }
        ]
    },
    {
        "id": "alpha-beta",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "base",
        "title": "Ядерные превращения",
        "formulas": [
            {
                "label": "α-распад",
                "tex": "{}^A_ZX\\to{}^{A-4}_{Z-2}Y+{}^4_2{\\rm He}"
            },
            {
                "label": "β⁻",
                "tex": "{}^A_ZX\\to{}^A_{Z+1}Y+e^-+\\bar\\nu_e"
            },
            {
                "label": "β⁺",
                "tex": "{}^A_ZX\\to{}^A_{Z-1}Y+e^++\\nu_e"
            },
            {
                "label": "Электронный захват",
                "tex": "{}^A_ZX+e^-\\to{}^A_{Z-1}Y+\\nu_e"
            }
        ]
    },
    {
        "id": "quantum-angular-momentum",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Орбитальный момент и спин",
        "formulas": [
            {
                "label": "Орбитальный момент",
                "tex": "L=\\sqrt{\\ell(\\ell+1)}\\,\\hbar"
            },
            {
                "label": "Проекция",
                "tex": "L_z=m_\\ell\\hbar"
            },
            {
                "label": "Спин",
                "tex": "S=\\sqrt{s(s+1)}\\,\\hbar"
            }
        ]
    },
    {
        "id": "compton",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Комптоновское рассеяние",
        "formulas": [
            {
                "tex": "\\Delta\\lambda=\\lambda'-\\lambda=\\frac{h}{m_ec}(1-\\cos\\varphi)=\\frac{2h}{m_ec}\\sin^2\\frac{\\varphi}{2}"
            }
        ]
    },
    {
        "id": "einstein-ab",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Коэффициенты Эйнштейна A и B",
        "formulas": [
            {
                "tex": "A_{21}=\\frac{8\\pi h\\nu^3}{c^3}B_{21}"
            }
        ],
        "note": "В записи через спектральную плотность энергии на единицу частоты."
    },
    {
        "id": "bohr-magneton",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Магнетон Бора",
        "formulas": [
            {
                "tex": "\\mu_B=\\frac{e\\hbar}{2m_e}=\\frac{eh}{4\\pi m_e}"
            }
        ]
    },
    {
        "id": "orbital-magnetic-moment",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Магнитный момент токового контура",
        "formulas": [
            {
                "label": "SI",
                "tex": "\\mu=IS"
            },
            {
                "label": "Орбитальный электрон",
                "tex": "\\vec\\mu_L=-\\frac{e}{2m_e}\\vec L"
            }
        ]
    },
    {
        "id": "zeeman-splitting",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Эффект Зеемана: энергетический масштаб",
        "formulas": [
            {
                "tex": "\\Delta E=g\\,m\\,\\mu_BB,\\qquad \\Delta\\nu=\\frac{\\Delta E}{h}"
            }
        ],
        "note": "g — фактор Ланде; конкретный рисунок компонент зависит от перехода."
    },
    {
        "id": "stokes",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Параметры Стокса",
        "formulas": [
            {
                "label": "Для полностью поляризованной волны",
                "tex": "I^2=Q^2+U^2+V^2"
            }
        ]
    },
    {
        "id": "oscillator-driven",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Связанный электрон в гармоническом поле",
        "formulas": [
            {
                "tex": "x(t)=\\frac{eE(t)}{m(\\omega_0^2-\\omega^2)}"
            }
        ],
        "note": "Без затухания; формула использовалась в задаче на классическую модель атома."
    },
    {
        "id": "coulomb-field",
        "category": "Электричество и магнетизм",
        "level": "base",
        "title": "Поле точечного заряда",
        "formulas": [
            {
                "tex": "\\vec E=\\frac{1}{4\\pi\\varepsilon_0}\\frac{q\\vec r}{r^3}"
            }
        ]
    },
    {
        "id": "moving-charge-b",
        "category": "Электричество и магнетизм",
        "level": "rare",
        "title": "Магнитное поле движущегося заряда",
        "formulas": [
            {
                "tex": "\\vec B=\\frac{\\mu_0}{4\\pi}\\frac{q\\,\\vec v\\times\\vec r}{r^3}"
            }
        ]
    },
    {
        "id": "biot-savart",
        "category": "Электричество и магнетизм",
        "level": "rare",
        "title": "Закон Био–Савара–Лапласа",
        "formulas": [
            {
                "tex": "d\\vec B=\\frac{\\mu_0}{4\\pi}\\frac{I\\,d\\vec\\ell\\times\\hat r}{r^2}"
            }
        ]
    },
    {
        "id": "lorentz-force",
        "category": "Электричество и магнетизм",
        "level": "base",
        "title": "Сила Лоренца",
        "formulas": [
            {
                "tex": "\\vec F=q(\\vec E+\\vec v\\times\\vec B)"
            },
            {
                "label": "Только магнитное поле",
                "tex": "F=|q|vB\\sin\\alpha"
            }
        ]
    },
    {
        "id": "larmor-radius",
        "category": "Электричество и магнетизм",
        "level": "selection",
        "title": "Ларморовский радиус",
        "formulas": [
            {
                "tex": "r_L=\\frac{mv_\\perp}{|q|B}=\\frac{p_\\perp}{|q|B}"
            }
        ]
    },
    {
        "id": "cyclotron",
        "category": "Электричество и магнетизм",
        "level": "selection",
        "title": "Циклотронная частота и энергия",
        "formulas": [
            {
                "label": "Угловая частота",
                "tex": "\\omega_c=\\frac{|q|B}{m}"
            },
            {
                "label": "Радиус",
                "tex": "r=\\frac{mv}{|q|B}"
            },
            {
                "label": "Энергия через r и B",
                "tex": "K=\\frac{q^2B^2r^2}{2m}"
            }
        ],
        "note": "Нерелятивистский предел."
    },
    {
        "id": "em-wave",
        "category": "Электричество и магнетизм",
        "level": "base",
        "title": "Плоская электромагнитная волна",
        "formulas": [
            {
                "label": "Амплитуды",
                "tex": "E_0=cB_0"
            },
            {
                "label": "Интенсивность",
                "tex": "I=\\frac12c\\varepsilon_0E_0^2=\\frac{c}{2\\mu_0}B_0^2"
            },
            {
                "label": "Плотность энергии",
                "tex": "u=\\varepsilon_0E^2=\\frac{B^2}{\\mu_0}"
            },
            {
                "label": "Направление B",
                "tex": "\\vec B=\\frac1c\\,\\hat k\\times\\vec E"
            }
        ]
    },
    {
        "id": "blackbody-electric-field",
        "category": "Электричество и магнетизм",
        "level": "rare",
        "title": "Электрическое поле теплового излучения",
        "formulas": [
            {
                "label": "Средняя плотность энергии",
                "tex": "u=aT^4"
            },
            {
                "label": "Среднее поле",
                "tex": "\\langle E^2\\rangle=\\frac{u}{\\varepsilon_0}"
            }
        ]
    },
    {
        "id": "gamma",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Лоренц-фактор",
        "formulas": [
            {
                "tex": "\\gamma=\\frac1{\\sqrt{1-\\beta^2}},\\qquad \\beta=\\frac vc"
            }
        ]
    },
    {
        "id": "time-length",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Замедление времени и сокращение длины",
        "formulas": [
            {
                "label": "Время",
                "tex": "\\Delta t=\\gamma\\Delta\\tau"
            },
            {
                "label": "Длина",
                "tex": "L=\\frac{L_0}{\\gamma}"
            }
        ]
    },
    {
        "id": "lorentz-transform",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Преобразования Лоренца",
        "formulas": [
            {
                "label": "Координата",
                "tex": "x'=\\gamma(x-vt)"
            },
            {
                "label": "Время",
                "tex": "t'=\\gamma\\left(t-\\frac{vx}{c^2}\\right)"
            }
        ]
    },
    {
        "id": "rel-energy-momentum",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Энергия и импульс в СТО",
        "formulas": [
            {
                "label": "Импульс",
                "tex": "p=\\gamma mv"
            },
            {
                "label": "Энергия",
                "tex": "E=\\gamma mc^2"
            },
            {
                "label": "Кинетическая",
                "tex": "K=(\\gamma-1)mc^2"
            },
            {
                "label": "Инвариант",
                "tex": "E^2=p^2c^2+m^2c^4"
            }
        ]
    },
    {
        "id": "energy-momentum-transform",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Преобразование энергии и импульса",
        "formulas": [
            {
                "label": "Импульс",
                "tex": "p_x'=\\gamma\\left(p_x-\\frac{vE}{c^2}\\right)"
            },
            {
                "label": "Энергия",
                "tex": "E'=\\gamma(E-vp_x)"
            }
        ]
    },
    {
        "id": "velocity-addition",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Сложение скоростей",
        "formulas": [
            {
                "label": "Продольная",
                "tex": "u_x'=\\frac{u_x-v}{1-u_xv/c^2}"
            },
            {
                "label": "Поперечная",
                "tex": "u_y'=\\frac{u_y}{\\gamma(1-u_xv/c^2)}"
            }
        ]
    },
    {
        "id": "rel-doppler",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Релятивистский продольный Доплер",
        "formulas": [
            {
                "label": "Частота при удалении",
                "tex": "\\frac{\\nu_{\\rm obs}}{\\nu_0}=\\sqrt{\\frac{1-\\beta}{1+\\beta}}"
            },
            {
                "label": "Длина волны при удалении",
                "tex": "\\frac{\\lambda_{\\rm obs}}{\\lambda_0}=\\sqrt{\\frac{1+\\beta}{1-\\beta}}"
            }
        ]
    },
    {
        "id": "transverse-doppler",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Поперечный релятивистский Доплер",
        "formulas": [
            {
                "tex": "\\nu_{\\rm obs}=\\frac{\\nu_0}{\\gamma}=\\nu_0\\sqrt{1-\\beta^2}"
            }
        ]
    },
    {
        "id": "redshift-beta",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Красное смещение и релятивистская скорость",
        "formulas": [
            {
                "label": "Определение",
                "tex": "1+z=\\frac{\\lambda_{\\rm obs}}{\\lambda_0}"
            },
            {
                "label": "Скорость",
                "tex": "\\beta=\\frac{(1+z)^2-1}{(1+z)^2+1}"
            }
        ]
    },
    {
        "id": "schwarzschild",
        "category": "СТО и ОТО",
        "level": "base",
        "title": "Радиус Шварцшильда",
        "formulas": [
            {
                "tex": "r_s=\\frac{2GM}{c^2}"
            }
        ]
    },
    {
        "id": "isco",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "ISCO невращающейся чёрной дыры",
        "formulas": [
            {
                "tex": "r_{\\rm ISCO}=6\\frac{GM}{c^2}=3r_s"
            }
        ]
    },
    {
        "id": "grav-redshift",
        "category": "СТО и ОТО",
        "level": "selection",
        "title": "Гравитационное красное смещение",
        "formulas": [
            {
                "label": "Шварцшильд",
                "tex": "1+z=\\left(1-\\frac{2GM}{rc^2}\\right)^{-1/2}"
            },
            {
                "label": "Слабое поле",
                "tex": "z\\simeq\\frac{GM}{rc^2}"
            }
        ]
    },
    {
        "id": "light-deflection",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Отклонение света в слабом поле",
        "formulas": [
            {
                "tex": "\\alpha=\\frac{4GM}{bc^2}"
            }
        ]
    },
    {
        "id": "hawking",
        "category": "СТО и ОТО",
        "level": "rare",
        "title": "Температура Хокинга",
        "formulas": [
            {
                "tex": "T_H=\\frac{\\hbar c^3}{8\\pi G M k_B}"
            }
        ]
    },
    {
        "id": "hubble-law",
        "category": "Галактики и космология",
        "level": "base",
        "title": "Закон Хаббла",
        "formulas": [
            {
                "label": "Малые z",
                "tex": "v\\simeq H_0d"
            },
            {
                "label": "Красное смещение",
                "tex": "z\\simeq\\frac{H_0d}{c}"
            }
        ]
    },
    {
        "id": "redshift-definition",
        "category": "Галактики и космология",
        "level": "base",
        "title": "Красное смещение",
        "formulas": [
            {
                "tex": "z=\\frac{\\lambda_{\\rm obs}-\\lambda_0}{\\lambda_0},\\qquad 1+z=\\frac{\\lambda_{\\rm obs}}{\\lambda_0}"
            }
        ]
    },
    {
        "id": "critical-density",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Критическая плотность Вселенной",
        "formulas": [
            {
                "tex": "\\rho_c=\\frac{3H^2}{8\\pi G}"
            }
        ]
    },
    {
        "id": "friedmann",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Первое уравнение Фридмана",
        "formulas": [
            {
                "tex": "H^2=\\left(\\frac{\\dot a}{a}\\right)^2=\\frac{8\\pi G}{3}\\rho+\\frac{\\Lambda c^2}{3}-\\frac{kc^2}{a^2}"
            }
        ]
    },
    {
        "id": "omega-parameters",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Параметры плотности",
        "formulas": [
            {
                "label": "Определение",
                "tex": "\\Omega_i=\\frac{\\rho_i}{\\rho_c}"
            },
            {
                "label": "Сумма",
                "tex": "\\Omega_r+\\Omega_m+\\Omega_\\Lambda+\\Omega_k=1"
            }
        ]
    },
    {
        "id": "cosmic-density-scaling",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Как плотности меняются с масштабным фактором",
        "formulas": [
            {
                "label": "Излучение",
                "tex": "\\rho_r\\propto a^{-4}"
            },
            {
                "label": "Материя",
                "tex": "\\rho_m\\propto a^{-3}"
            },
            {
                "label": "Тёмная энергия",
                "tex": "\\rho_\\Lambda={\\rm const}"
            }
        ]
    },
    {
        "id": "scale-factor-eras",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Масштабный фактор в основных эпохах",
        "formulas": [
            {
                "label": "Радиационная",
                "tex": "a(t)\\propto t^{1/2}"
            },
            {
                "label": "Материальная",
                "tex": "a(t)\\propto t^{2/3}"
            },
            {
                "label": "Λ-доминирование",
                "tex": "a(t)\\propto e^{Ht}"
            }
        ]
    },
    {
        "id": "redshift-scale-factor",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Красное смещение и масштабный фактор",
        "formulas": [
            {
                "tex": "1+z=\\frac{a_0}{a}"
            }
        ]
    },
    {
        "id": "cmb-temperature",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Температура реликтового излучения",
        "formulas": [
            {
                "tex": "T_{\\rm CMB}(z)=T_0(1+z)"
            }
        ]
    },
    {
        "id": "cosmo-distances",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Космологические расстояния",
        "formulas": [
            {
                "label": "Светимостное ↔ поперечное сопутствующее",
                "tex": "D_L=(1+z)D_M"
            },
            {
                "label": "Светимостное ↔ углового диаметра",
                "tex": "D_L=(1+z)^2D_A"
            }
        ]
    },
    {
        "id": "rotation-mass",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Масса по кривой вращения",
        "formulas": [
            {
                "tex": "M(<r)=\\frac{v_c^2r}{G}"
            },
            {
                "label": "Через потенциал",
                "tex": "v_c^2=r\\,\\frac{d\\Phi}{dr}"
            }
        ],
        "note": "Для сферически-симметричного распределения массы."
    },
    {
        "id": "galactic-rotation",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Вращение Галактики: скорости звёзд и газа",
        "formulas": [
            {
                "label": "Лучевая скорость",
                "tex": "v_r=R_0(\\Omega-\\Omega_0)\\sin l"
            },
            {
                "label": "Тангенциальная скорость",
                "tex": "v_t=R_0(\\Omega-\\Omega_0)\\cos l-\\Omega d"
            },
            {
                "label": "Точка касания (|l|<90°)",
                "tex": "R_{\\min}=R_0\\sin l,\\qquad v_{r,\\max}=v_c(R_{\\min})-v_0\\sin l"
            },
            {
                "label": "Вблизи Солнца (Оорт)",
                "tex": "v_r\\simeq Ad\\sin2l,\\qquad v_t\\simeq d\\,(A\\cos2l+B)"
            }
        ],
        "note": "b=0; Ω = v_c(R)/R, Ω₀ = v₀/R₀. A ≈ 15, B ≈ −12 км/с/кпк."
    },
    {
        "id": "corotation",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Радиус коротации",
        "formulas": [
            {
                "tex": "\\Omega_p=\\frac{v_c(R_{\\rm cor})}{R_{\\rm cor}}"
            }
        ]
    },
    {
        "id": "poisson-gravity",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Уравнение Пуассона для гравитационного потенциала",
        "formulas": [
            {
                "label": "Обычное соглашение",
                "tex": "\\nabla^2\\Phi=4\\pi G\\rho"
            },
            {
                "label": "Сферическая симметрия",
                "tex": "\\nabla^2\\Phi=\\frac1{r^2}\\frac{d}{dr}\\left(r^2\\frac{d\\Phi}{dr}\\right)"
            }
        ]
    },
    {
        "id": "density-power-law",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Степенной профиль плотности",
        "formulas": [
            {
                "label": "Если ρ=ρ₀(r₀/r)^α",
                "tex": "M(<r)=\\frac{4\\pi\\rho_0r_0^\\alpha}{3-\\alpha}\\,r^{3-\\alpha}"
            },
            {
                "label": "Круговая скорость",
                "tex": "v_c^2(r)=\\frac{4\\pi G\\rho_0r_0^\\alpha}{3-\\alpha}\\,r^{2-\\alpha}"
            }
        ],
        "note": "Для α<3."
    },
    {
        "id": "plummer",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Потенциал и плотность Пламмера",
        "formulas": [
            {
                "label": "Потенциал",
                "tex": "\\Phi(r)=-\\frac{GM}{\\sqrt{r^2+b^2}}"
            },
            {
                "label": "Плотность",
                "tex": "\\rho(r)=\\frac{3M}{4\\pi b^3}\\left(1+\\frac{r^2}{b^2}\\right)^{-5/2}"
            }
        ]
    },
    {
        "id": "nfw-potential",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Потенциал NFW",
        "formulas": [
            {
                "tex": "\\Phi(r)=-\\frac{GM_h}{r}\\ln\\left(1+\\frac{r}{r_s}\\right)"
            }
        ],
        "note": "Форма параметризации, использованная в тестах; нормировка M_h зависит от определения."
    },
    {
        "id": "faber-jackson",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Соотношение Фабера–Джексона",
        "formulas": [
            {
                "tex": "L\\propto\\sigma^4"
            }
        ]
    },
    {
        "id": "mbh-sigma",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Масса сверхмассивной ЧД и дисперсия скоростей",
        "formulas": [
            {
                "tex": "M_{\\rm BH}\\propto\\sigma^\\alpha,\\qquad \\alpha\\simeq4\\text{–}5"
            }
        ],
        "note": "Точная нормировка и показатель зависят от калибровки."
    },
    {
        "id": "einstein-ring",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Кольцо Эйнштейна",
        "formulas": [
            {
                "label": "Угловой радиус",
                "tex": "\\theta_E=\\sqrt{\\frac{4GM}{c^2}\\frac{D_{ls}}{D_lD_s}}"
            },
            {
                "label": "Линейный радиус в плоскости линзы",
                "tex": "R_E=D_l\\theta_E"
            }
        ]
    },
    {
        "id": "galactic-coordinates",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Галактические координаты",
        "formulas": [
            {
                "label": "Галактическая широта",
                "tex": "\\sin b=\\sin\\delta\\sin\\delta_G+\\cos\\delta\\cos\\delta_G\\cos(\\alpha-\\alpha_G)"
            },
            {
                "label": "Расстояние от центра Галактики",
                "tex": "R^2=R_0^2+d^2\\cos^2b-2R_0d\\cos b\\cos l"
            },
            {
                "label": "Высота над плоскостью",
                "tex": "z=d\\sin b"
            }
        ],
        "note": "Северный полюс Галактики: α_G = 12ʰ51ᵐ, δ_G = +27.1°."
    },
    {
        "id": "orbital-resonance",
        "category": "Небесная механика",
        "level": "base",
        "title": "Орбитальный резонанс и полуоси",
        "formulas": [
            {
                "label": "Резонанс периодов",
                "tex": "\\frac{P_1}{P_2}=\\frac{p}{q}"
            },
            {
                "label": "Через полуоси",
                "tex": "\\frac{a_1}{a_2}=\\left(\\frac{P_1}{P_2}\\right)^{2/3}"
            }
        ],
        "note": "Для обращений вокруг одной и той же доминирующей массы."
    },
    {
        "id": "planet-phase",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Освещённая фаза планеты/астероида",
        "formulas": [
            {
                "tex": "\\Phi=\\frac{1+\\cos\\alpha}{2}"
            },
            {
                "label": "Луна через элонгацию ψ",
                "tex": "\\Phi\\simeq\\frac{1-\\cos\\psi}{2},\\qquad \\psi\\approx360^\\circ\\,\\frac{t-t_{\\rm new}}{29.53^{\\rm d}}"
            }
        ],
        "note": "α — фазовый угол «источник света — объект — наблюдатель»."
    },
    {
        "id": "greatest-elongation",
        "category": "Небесная сфера и время",
        "level": "base",
        "title": "Наибольшая элонгация внутреннего объекта",
        "formulas": [
            {
                "tex": "\\sin\\varepsilon_{\\max}=\\frac{r_{\\rm inner}}{r_{\\rm observer}}"
            },
            {
                "label": "Внешняя планета: наибольший фазовый угол",
                "tex": "\\sin\\alpha_{\\max}=\\frac{a_\\oplus}{a}"
            },
            {
                "label": "Квадратура",
                "tex": "\\cos\\theta=\\frac{a_\\oplus}{a}"
            }
        ],
        "note": "Для круговых копланарных орбит."
    },
    {
        "id": "solar-incidence",
        "category": "Фотометрия и звёзды",
        "level": "base",
        "title": "Поток на горизонтальную площадку",
        "formulas": [
            {
                "label": "Поток у планеты",
                "tex": "F_\\star=\\frac{L_\\star}{4\\pi r^2}"
            },
            {
                "label": "На площадку",
                "tex": "P=SF_\\star\\max(0,\\sin h_\\star)"
            }
        ]
    },
    {
        "id": "first-vertical",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Светило на первом вертикале",
        "formulas": [
            {
                "tex": "\\sin h=\\frac{\\sin\\delta}{\\sin\\varphi}"
            }
        ],
        "note": "При астрономическом азимуте A=±90°."
    },
    {
        "id": "rise-azimuth",
        "category": "Небесная сфера и время",
        "level": "selection",
        "title": "Азимут восхода/захода",
        "formulas": [
            {
                "tex": "\\cos A_0=\\frac{\\sin\\delta}{\\cos\\varphi}"
            }
        ],
        "note": "Для h=0; знак/точное значение A зависит от системы отсчёта азимута."
    },
    {
        "id": "expectation",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Плотность вероятности и математическое ожидание",
        "formulas": [
            {
                "label": "Нормировка",
                "tex": "\\int f(x)\\,dx=1"
            },
            {
                "label": "Ожидание",
                "tex": "\\mathbb E[X]=\\int x f(x)\\,dx"
            }
        ]
    },
    {
        "id": "mean-variance",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Среднее, дисперсия, стандартное отклонение",
        "formulas": [
            {
                "label": "Среднее",
                "tex": "\\bar x=\\frac1N\\sum_{i=1}^{N}x_i"
            },
            {
                "label": "Дисперсия",
                "tex": "D=\\frac1N\\sum_{i=1}^{N}(x_i-\\bar x)^2"
            },
            {
                "label": "Выборочное σ",
                "tex": "s=\\sqrt{\\frac1{N-1}\\sum_{i=1}^{N}(x_i-\\bar x)^2}"
            }
        ]
    },
    {
        "id": "median",
        "category": "Математика и статистика",
        "level": "base",
        "title": "Медиана выборки",
        "formulas": [
            {
                "label": "N нечётно",
                "tex": "{\\rm Me}=x_{((N+1)/2)}"
            },
            {
                "label": "N чётно",
                "tex": "{\\rm Me}=\\frac12\\left(x_{(N/2)}+x_{(N/2+1)}\\right)"
            }
        ],
        "note": "x₍ₖ₎ — k-й элемент выборки, упорядоченной по возрастанию."
    },
    {
        "id": "probability-basics",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Вероятность: независимые события и формула Байеса",
        "formulas": [
            {
                "label": "Хотя бы одно из независимых",
                "tex": "P=1-\\prod_i(1-p_i)"
            },
            {
                "label": "Условная вероятность",
                "tex": "P(A\\mid B)=\\frac{P(AB)}{P(B)}"
            },
            {
                "label": "Формула Байеса",
                "tex": "P(A\\mid B)=\\frac{P(B\\mid A)\\,P(A)}{P(B)}"
            }
        ]
    },
    {
        "id": "poisson-counting",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Пуассоновская статистика счёта",
        "formulas": [
            {
                "label": "Стандарт",
                "tex": "\\sigma_N=\\sqrt N"
            },
            {
                "label": "Относительная ошибка",
                "tex": "\\frac{\\sigma_N}{N}=\\frac1{\\sqrt N}"
            }
        ]
    },
    {
        "id": "error-propagation",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Распространение независимых погрешностей",
        "formulas": [
            {
                "tex": "\\sigma_f^2=\\sum_i\\left(\\frac{\\partial f}{\\partial x_i}\\right)^2\\sigma_{x_i}^2"
            }
        ]
    },
    {
        "id": "relative-error-power",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Относительная погрешность степенной зависимости",
        "formulas": [
            {
                "label": "Для f=xᵃyᵇ…",
                "tex": "\\left(\\frac{\\sigma_f}{f}\\right)^2=a^2\\left(\\frac{\\sigma_x}{x}\\right)^2+b^2\\left(\\frac{\\sigma_y}{y}\\right)^2+\\cdots"
            }
        ]
    },
    {
        "id": "power-law-log",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Степенной закон в логарифмических осях",
        "formulas": [
            {
                "label": "Линеаризация",
                "tex": "y=Ax^B\\ \\Leftrightarrow\\ \\log_{10}y=\\log_{10}A+B\\log_{10}x"
            },
            {
                "label": "Показатель по графику",
                "tex": "B=\\frac{\\Delta\\log_{10}y}{\\Delta\\log_{10}x}"
            }
        ]
    },
    {
        "id": "fourier-series",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Ряд Фурье",
        "formulas": [
            {
                "label": "Разложение",
                "tex": "f(x)=\\frac{a_0}{2}+\\sum_{n=1}^{\\infty}\\left(a_n\\cos nx+b_n\\sin nx\\right)"
            },
            {
                "label": "Коэффициенты",
                "tex": "a_n=\\frac1\\pi\\int_{-\\pi}^{\\pi}f(x)\\cos nx\\,dx,\\qquad b_n=\\frac1\\pi\\int_{-\\pi}^{\\pi}f(x)\\sin nx\\,dx"
            }
        ],
        "note": "Чётная f ⇒ bₙ=0; нечётная f ⇒ aₙ=0."
    },
    {
        "id": "rotation-2d",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Матрица поворота на плоскости",
        "formulas": [
            {
                "tex": "R(\\theta)=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix}"
            }
        ]
    },
    {
        "id": "rotation-3d",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Матрицы поворота вокруг осей",
        "formulas": [
            {
                "label": "Вокруг x",
                "tex": "R_x(\\theta)=\\begin{pmatrix}1&0&0\\\\0&\\cos\\theta&-\\sin\\theta\\\\0&\\sin\\theta&\\cos\\theta\\end{pmatrix}"
            },
            {
                "label": "Вокруг y",
                "tex": "R_y(\\theta)=\\begin{pmatrix}\\cos\\theta&0&\\sin\\theta\\\\0&1&0\\\\-\\sin\\theta&0&\\cos\\theta\\end{pmatrix}"
            },
            {
                "label": "Вокруг z",
                "tex": "R_z(\\theta)=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta&0\\\\\\sin\\theta&\\cos\\theta&0\\\\0&0&1\\end{pmatrix}"
            }
        ],
        "note": "При последовательных поворотах матрицы перемножаются в порядке применения к вектору."
    },
    {
        "id": "vector-products",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Скалярное и векторное произведения",
        "formulas": [
            {
                "label": "Скалярное",
                "tex": "\\vec a\\cdot\\vec b=ab\\cos\\theta"
            },
            {
                "label": "Векторное",
                "tex": "|\\vec a\\times\\vec b|=ab\\sin\\theta"
            },
            {
                "label": "Скалярное в координатах",
                "tex": "\\vec a\\cdot\\vec b=a_xb_x+a_yb_y+a_zb_z"
            },
            {
                "label": "Векторное в координатах",
                "tex": "\\vec a\\times\\vec b=(a_yb_z-a_zb_y,\\ a_zb_x-a_xb_z,\\ a_xb_y-a_yb_x)"
            }
        ]
    },
    {
        "id": "line-integral",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Криволинейный интеграл первого рода",
        "formulas": [
            {
                "label": "По графику y(x)",
                "tex": "\\int_C f\\,ds=\\int_{x_1}^{x_2}f(x,y(x))\\sqrt{1+\\left(\\frac{dy}{dx}\\right)^2}\\,dx"
            }
        ]
    },
    {
        "id": "simple-odes",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Три базовых дифференциальных уравнения",
        "formulas": [
            {
                "label": "Экспоненциальный спад",
                "tex": "\\dot x+ax=0\\Rightarrow x=C e^{-at}"
            },
            {
                "label": "Гармонические колебания",
                "tex": "\\ddot x+\\omega^2x=0\\Rightarrow x=A\\cos(\\omega t+\\phi)"
            },
            {
                "label": "Экспоненты",
                "tex": "\\ddot x-a^2x=0\\Rightarrow x=C_1e^{at}+C_2e^{-at}"
            }
        ]
    },
    {
        "id": "triangle-laws",
        "category": "Математика и статистика",
        "level": "base",
        "title": "Плоский треугольник",
        "formulas": [
            {
                "label": "Косинусы",
                "tex": "c^2=a^2+b^2-2ab\\cos C"
            },
            {
                "label": "Синусы",
                "tex": "\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}"
            }
        ]
    },
    {
        "id": "circle-overlap",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Площадь пересечения двух одинаковых кругов",
        "formulas": [
            {
                "tex": "S=2R^2\\arccos\\frac{d}{2R}-\\frac d2\\sqrt{4R^2-d^2}"
            }
        ],
        "note": "Полезно для частичных затмений; d — расстояние между центрами дисков."
    },
    {
        "id": "sphere-geometry",
        "category": "Математика и статистика",
        "level": "selection",
        "title": "Сфера и сферическая шапка",
        "formulas": [
            {
                "label": "Площадь сферы",
                "tex": "S=4\\pi R^2"
            },
            {
                "label": "Объём шара",
                "tex": "V=\\frac43\\pi R^3"
            },
            {
                "label": "Площадь шапки",
                "tex": "S_{\\rm cap}=2\\pi Rh"
            },
            {
                "label": "Объём шапки",
                "tex": "V_{\\rm cap}=\\frac{\\pi h^2}{3}(3R-h)"
            }
        ]
    },
    {
        "id": "rotating-effective-g",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Эффективная тяжесть на вращающемся теле",
        "formulas": [
            {
                "label": "На экваторе",
                "tex": "g_{\\rm eff}=g-\\omega^2R"
            },
            {
                "label": "На широте φ",
                "tex": "g_{\\rm eff,rad}\\simeq g-\\omega^2R\\cos^2\\varphi"
            },
            {
                "label": "Линейная скорость на широте φ",
                "tex": "v=\\frac{2\\pi R\\cos\\varphi}{T_{\\rm sid}}"
            }
        ],
        "note": "Сферическая модель, без учёта сплюснутости."
    },
    {
        "id": "vertical-launch",
        "category": "Небесная механика",
        "level": "base",
        "title": "Вертикальный подъём до заданной высоты",
        "formulas": [
            {
                "tex": "v_0=\\sqrt{2GM\\left(\\frac1R-\\frac1{R+h}\\right)}"
            }
        ]
    },
    {
        "id": "kozai-integral",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Интеграл Лидова–Козаи",
        "formulas": [
            {
                "tex": "\\sqrt{1-e^2}\\cos i={\\rm const}"
            }
        ],
        "note": "Квадрупольное приближение в иерархической тройной системе."
    },
    {
        "id": "basic-kinematics",
        "category": "Небесная механика",
        "level": "base",
        "title": "Равноускоренное движение",
        "formulas": [
            {
                "label": "Скорость",
                "tex": "v=v_0+at"
            },
            {
                "label": "Координата",
                "tex": "x=x_0+v_0t+\\frac12at^2"
            },
            {
                "label": "Без времени",
                "tex": "v^2-v_0^2=2a(x-x_0)"
            }
        ]
    },
    {
        "id": "momentum-conservation",
        "category": "Небесная механика",
        "level": "base",
        "title": "Импульс и его сохранение",
        "formulas": [
            {
                "label": "Импульс",
                "tex": "\\vec p=m\\vec v"
            },
            {
                "label": "Импульс силы",
                "tex": "\\Delta\\vec p=\\int\\vec F\\,dt"
            },
            {
                "label": "Замкнутая система",
                "tex": "\\sum\\vec p_{\\rm before}=\\sum\\vec p_{\\rm after}"
            },
            {
                "label": "Абсолютно неупругое столкновение",
                "tex": "(m_1+m_2)\\vec v= m_1\\vec v_1+m_2\\vec v_2"
            }
        ]
    },
    {
        "id": "center-of-mass",
        "category": "Небесная механика",
        "level": "base",
        "title": "Центр масс",
        "formulas": [
            {
                "label": "Положение",
                "tex": "\\vec r_c=\\frac{\\sum_i m_i\\vec r_i}{\\sum_i m_i}"
            },
            {
                "label": "Скорость",
                "tex": "\\vec v_c=\\frac{\\sum_i m_i\\vec v_i}{\\sum_i m_i}"
            }
        ],
        "note": "Без внешних сил центр масс движется равномерно; в однородном поле g — как одна точка (распад снаряда в полёте)."
    },
    {
        "id": "kinetic-work-energy",
        "category": "Небесная механика",
        "level": "base",
        "title": "Кинетическая энергия и работа",
        "formulas": [
            {
                "label": "Кинетическая энергия",
                "tex": "K=\\frac{mv^2}{2}"
            },
            {
                "label": "Теорема о работе",
                "tex": "A_{\\rm net}=\\Delta K"
            },
            {
                "label": "Консервативная система",
                "tex": "E=K+U={\\rm const}"
            },
            {
                "label": "Медленное перемещение во внешнем поле",
                "tex": "A_{\\rm ext}=\\Delta U"
            }
        ]
    },
    {
        "id": "archimedes-force",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Сила Архимеда",
        "formulas": [
            {
                "tex": "F_A=\\rho_{\\rm fluid}\\,g\\,V_{\\rm displaced}"
            },
            {
                "label": "Давление столба жидкости",
                "tex": "p=p_0+\\rho gh"
            }
        ]
    },
    {
        "id": "polar-acceleration",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Ускорение в полярных координатах",
        "formulas": [
            {
                "label": "Радиальная компонента",
                "tex": "a_r=\\ddot r-r\\dot\\varphi^2"
            },
            {
                "label": "Трансверсальная компонента",
                "tex": "a_\\varphi=r\\ddot\\varphi+2\\dot r\\dot\\varphi"
            },
            {
                "label": "Связь с декартовыми",
                "tex": "x=r\\cos\\varphi,\\qquad y=r\\sin\\varphi"
            }
        ]
    },
    {
        "id": "spherical-jacobian",
        "category": "Математика и статистика",
        "level": "rare",
        "title": "Якобиан сферических координат",
        "formulas": [
            {
                "label": "Якобиан",
                "tex": "J(r,\\theta,\\varphi)=r^2\\sin\\theta"
            },
            {
                "label": "Элемент объёма",
                "tex": "dV=r^2\\sin\\theta\\,dr\\,d\\theta\\,d\\varphi"
            }
        ],
        "note": "Здесь θ — полярный угол (или зенитное расстояние)."
    },
    {
        "id": "convection-gradient",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Критерий конвекции в атмосфере",
        "formulas": [
            {
                "label": "Адиабатический градиент",
                "tex": "\\left|\\frac{dT}{dz}\\right|_{\\rm ad}=\\frac{\\gamma-1}{\\gamma}\\frac{\\bar m g}{k_B}"
            },
            {
                "label": "Конвективная неустойчивость",
                "tex": "\\left|\\frac{dT}{dz}\\right|>\\left|\\frac{dT}{dz}\\right|_{\\rm ad}"
            },
            {
                "label": "Адиабатический градиент в звезде",
                "tex": "\\frac{dT}{dr}=\\frac{\\gamma-1}{\\gamma}\\,\\frac{T}{P}\\,\\frac{dP}{dr}"
            }
        ]
    },
    {
        "id": "stellar-eos-gas-radiation",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Уравнение состояния в недрах звезды",
        "formulas": [
            {
                "tex": "P=P_{\\rm gas}+P_{\\rm rad}=\\frac{\\rho k_BT}{\\bar m}+\\frac13aT^4"
            },
            {
                "label": "Радиационная постоянная",
                "tex": "a=\\frac{4\\sigma}{c}"
            }
        ]
    },
    {
        "id": "planck-units",
        "category": "Атомная, квантовая и ядерная физика",
        "level": "rare",
        "title": "Планковские единицы",
        "formulas": [
            {
                "label": "Масса",
                "tex": "m_{\\rm P}=\\sqrt{\\frac{\\hbar c}{G}}"
            },
            {
                "label": "Импульс",
                "tex": "p_{\\rm P}=\\sqrt{\\frac{\\hbar c^3}{G}}=m_{\\rm P}c"
            },
            {
                "label": "Плотность",
                "tex": "\\rho_{\\rm P}=\\frac{c^5}{\\hbar G^2}"
            },
            {
                "label": "Давление",
                "tex": "P_{\\rm P}=\\frac{c^7}{\\hbar G^2}"
            },
            {
                "label": "Длина",
                "tex": "l_{\\rm P}=\\sqrt{\\frac{\\hbar G}{c^3}}\\approx1.6\\times10^{-35}\\ {\\rm m}"
            },
            {
                "label": "Время",
                "tex": "t_{\\rm P}=\\frac{l_{\\rm P}}{c}\\approx5.4\\times10^{-44}\\ {\\rm s}"
            }
        ]
    },
    {
        "id": "blackbody-photon-number",
        "category": "Газ, излучение и плазма",
        "level": "selection",
        "title": "Число фотонов чёрного излучения",
        "formulas": [
            {
                "label": "Концентрация фотонов",
                "tex": "n_\\gamma=\\frac{2\\zeta(3)}{\\pi^2}\\left(\\frac{k_BT}{\\hbar c}\\right)^3"
            },
            {
                "label": "Поток фотонов с поверхности АЧТ",
                "tex": "\\frac{\\dot N_\\gamma}{S}=\\frac{c}{4}n_\\gamma\\propto T^3"
            }
        ]
    },
    {
        "id": "rayleigh-scattering",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Рэлеевское рассеяние",
        "formulas": [
            {
                "tex": "I_{\\rm scat}\\propto\\lambda^{-4}"
            }
        ],
        "note": "Короткие волны рассеиваются намного сильнее длинных."
    },
    {
        "id": "brewster-critical-angle",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Угол Брюстера и полное внутреннее отражение",
        "formulas": [
            {
                "label": "Скорость света в среде",
                "tex": "v=\\frac{c}{n}"
            },
            {
                "label": "Критический угол, n₁>n₂",
                "tex": "\\sin\\theta_c=\\frac{n_2}{n_1}"
            },
            {
                "label": "Угол Брюстера",
                "tex": "\\tan\\theta_B=\\frac{n_2}{n_1}"
            }
        ]
    },
    {
        "id": "accretion-luminosity",
        "category": "Фотометрия и звёзды",
        "level": "selection",
        "title": "Светимость аккреции",
        "formulas": [
            {
                "label": "Через эффективность",
                "tex": "L=\\eta\\dot M c^2"
            },
            {
                "label": "Ньютоновская оценка",
                "tex": "L_{\\rm acc}\\simeq\\frac{GM\\dot M}{R}"
            },
            {
                "label": "Эффективность в ньютоновской оценке",
                "tex": "\\eta\\simeq\\frac{GM}{Rc^2}"
            }
        ]
    },
    {
        "id": "tisserand-parameter",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Параметр Тиссерана",
        "formulas": [
            {
                "label": "По отношению к возмущающей планете",
                "tex": "T=\\frac{a_p}{a}+2\\sqrt{\\left(1+\\frac{m_p}{M_\\odot}\\right)\\frac{a}{a_p}(1-e^2)}\\cos i"
            },
            {
                "label": "Если mₚ≪M☉",
                "tex": "T\\simeq\\frac{a_p}{a}+2\\sqrt{\\frac{a}{a_p}(1-e^2)}\\cos i"
            }
        ]
    },
    {
        "id": "titius-bode",
        "category": "Небесная механика",
        "level": "rare",
        "title": "Правило Тициуса–Боде",
        "formulas": [
            {
                "tex": "\\frac{a}{\\rm AU}=0.4+0.3\\cdot2^n"
            }
        ],
        "details": [
            "n = −∞ для Меркурия, n = 0 для Венеры, далее n = 1, 2, 3, …",
            "Это историческое эмпирическое правило без физического обоснования."
        ]
    },
    {
        "id": "laplace-runge-lenz",
        "category": "Небесная механика",
        "level": "selection",
        "title": "Вектор Лапласа–Рунге–Ленца",
        "formulas": [
            {
                "label": "Через импульс p=m v",
                "tex": "\\vec A=\\vec p\\times(\\vec r\\times\\vec p)-GMm^2\\frac{\\vec r}{r}"
            },
            {
                "label": "Вектор эксцентриситета",
                "tex": "\\vec e=\\frac{\\vec v\\times\\vec h}{GM}-\\frac{\\vec r}{r}"
            }
        ]
    },
    {
        "id": "pulsar-braking-index",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Индекс торможения пульсара",
        "formulas": [
            {
                "label": "Если I=const и ω̇=−Kωⁿ",
                "tex": "n=\\frac{\\omega\\ddot\\omega}{\\dot\\omega^2}"
            }
        ]
    },
    {
        "id": "pulsar-dispersion",
        "category": "Газ, излучение и плазма",
        "level": "rare",
        "title": "Мера дисперсии пульсара",
        "formulas": [
            {
                "label": "Мера дисперсии",
                "tex": "DM=\\int_0^d n_e\\,dl\\simeq\\langle n_e\\rangle\\,d"
            },
            {
                "label": "Задержка между частотами ν₁ < ν₂",
                "tex": "\\Delta t\\simeq4.15\\ {\\rm ms}\\cdot DM\\left[\\left(\\frac{1\\ {\\rm GHz}}{\\nu_1}\\right)^2-\\left(\\frac{1\\ {\\rm GHz}}{\\nu_2}\\right)^2\\right]"
            }
        ],
        "note": "DM в пк/см³. Низкие частоты приходят позже: задержка ∝ DM/ν²."
    },
    {
        "id": "fundamental-plane",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Фундаментальная плоскость эллиптических галактик",
        "formulas": [
            {
                "tex": "\\log_{10}R_e=1.4\\log_{10}\\sigma_0+0.36\\,\\mu_B+{\\rm const}"
            }
        ],
        "note": "Эмпирическая калибровка в форме, использованной в OWAO."
    },
    {
        "id": "specific-sfr",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Удельный темп звездообразования",
        "formulas": [
            {
                "tex": "{\\rm sSFR}=\\frac{\\rm SFR}{M_*}"
            },
            {
                "label": "В логарифмах",
                "tex": "\\log_{10}{\\rm sSFR}=\\log_{10}{\\rm SFR}-\\log_{10}M_*"
            },
            {
                "label": "Время набора звёздной массы",
                "tex": "t\\sim\\frac{M_*}{\\rm SFR}=\\frac{1}{\\rm sSFR}"
            }
        ]
    },
    {
        "id": "primordial-helium",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Первичный гелий",
        "formulas": [
            {
                "label": "Отношение n/p при закалке",
                "tex": "\\frac{n}{p}=e^{-\\Delta mc^2/kT},\\qquad \\Delta mc^2=1.29\\ {\\rm MeV}"
            },
            {
                "label": "Массовая доля гелия",
                "tex": "Y_p=\\frac{2(n/p)}{1+n/p}\\simeq0.25\\quad\\left(\\frac{n}{p}\\simeq\\frac17\\right)"
            }
        ],
        "note": "Почти все нейтроны к началу нуклеосинтеза оказываются в ядрах ⁴He."
    },
    {
        "id": "stellar-imf",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Начальная функция масс звёзд",
        "formulas": [
            {
                "label": "Солпитер",
                "tex": "\\xi(M)\\propto M^{-2.35}"
            },
            {
                "label": "Крупа",
                "tex": "\\xi(m)\\propto m^{-\\alpha},\\qquad \\alpha=\\begin{cases}0.3,&m<0.08\\\\1.3,&0.08<m<0.5\\\\2.3,&m>0.5\\end{cases}"
            }
        ],
        "note": "Масса m выражена в M☉; границы и показатели — в форме, использованной в OWAO."
    },
    {
        "id": "mass-luminosity-function-transform",
        "category": "Фотометрия и звёзды",
        "level": "rare",
        "title": "Из функции масс в функцию светимости",
        "formulas": [
            {
                "label": "Равенство чисел звёзд",
                "tex": "\\Phi(L)\\,dL=\\xi(M)\\,dM"
            },
            {
                "label": "Через производную dM/dL",
                "tex": "\\Phi(L)=\\xi(M)\\left|\\frac{dM}{dL}\\right|"
            }
        ]
    },
    {
        "id": "disk-mass-surface-density",
        "category": "Галактики и космология",
        "level": "selection",
        "title": "Масса осесимметричного диска",
        "formulas": [
            {
                "tex": "M(<R)=2\\pi\\int_0^R\\Sigma(r)\\,r\\,dr"
            },
            {
                "label": "Экспоненциальный диск до бесконечности",
                "tex": "\\Sigma(r)=\\Sigma_0e^{-r/r_d}\\quad\\Rightarrow\\quad M_{\\rm tot}=2\\pi\\Sigma_0r_d^2"
            }
        ]
    },
    {
        "id": "isothermal-sheet",
        "category": "Галактики и космология",
        "level": "rare",
        "title": "Самогравитирующий изотермический слой",
        "formulas": [
            {
                "tex": "I(z)=I_0\\operatorname{sech}^2\\!\\left(\\frac{z}{z_0}\\right)"
            }
        ]
    },
    {
        "id": "sphere-moving-triad",
        "category": "Небесная сфера и время",
        "level": "rare",
        "title": "Подвижный базис на небесной сфере",
        "formulas": [
            {
                "label": "Вдоль параллели",
                "tex": "\\mathbf l^0=\\frac{\\mathbf z^0\\times\\mathbf r^0}{\\cos b}"
            },
            {
                "label": "Вдоль меридиана",
                "tex": "\\mathbf b^0=\\frac{\\mathbf z^0}{\\cos b}-\\mathbf r^0\\tan b"
            }
        ]
    },
    {
        "id": "first-law-thermodynamics",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "Первое начало термодинамики",
        "formulas": [
            {
                "label": "Работа совершена газом",
                "tex": "dU=\\delta Q-p\\,dV"
            },
            {
                "label": "Работа газа",
                "tex": "A=\\int p\\,dV"
            },
            {
                "label": "Замкнутый цикл",
                "tex": "\\Delta U_{\\rm cycle}=0,\\qquad A_{\\rm cycle}=Q_{\\rm net}"
            }
        ]
    },
    {
        "id": "heat-engine-efficiency",
        "category": "Газ, излучение и плазма",
        "level": "base",
        "title": "КПД теплового цикла",
        "formulas": [
            {
                "tex": "\\eta=\\frac{A}{Q_{\\rm hot}}=1-\\frac{Q_{\\rm cold}}{Q_{\\rm hot}}"
            }
        ]
    },
    {
        "id": "particle-current-density",
        "category": "Электричество и магнетизм",
        "level": "rare",
        "title": "Плотность тока потока частиц",
        "formulas": [
            {
                "label": "Через концентрацию и скорость",
                "tex": "\\vec j=nq\\vec v"
            },
            {
                "label": "Через поток частиц ΦN",
                "tex": "j=q\\Phi_N"
            }
        ]
    },
    {
        "id": "radar-equation-scaling",
        "category": "Оптика и наблюдения",
        "level": "rare",
        "title": "Радиолокация: закон четвёртой степени расстояния",
        "formulas": [
            {
                "label": "Моностатический радар",
                "tex": "P_r=\\frac{P_tG^2\\lambda^2\\sigma_{\\rm radar}}{(4\\pi)^3R^4}"
            },
            {
                "label": "При прочих равных",
                "tex": "P_r\\propto\\frac{P_t}{R^4}"
            }
        ]
    },
    {
        "id": "const-spectral-atomic",
        "category": "Константы",
        "level": "selection",
        "title": "Спектральные линии и атомные данные",
        "formulas": [
            {
                "label": "Лайман-альфа",
                "tex": "\\lambda_{{\\rm Ly}\\alpha}=121.6\\ {\\rm nm}"
            },
            {
                "label": "Линии Бальмера Hα, Hβ, Hγ",
                "tex": "{\\rm H}\\alpha\\ 656.3,\\quad {\\rm H}\\beta\\ 486.1,\\quad {\\rm H}\\gamma\\ 434.0\\ {\\rm nm}"
            },
            {
                "label": "Предел серии Бальмера",
                "tex": "\\lambda_\\infty=364.6\\ {\\rm nm}"
            },
            {
                "label": "Линия 21 см",
                "tex": "\\nu_{21}=1420.4\\ {\\rm MHz}"
            },
            {
                "label": "hc в удобных единицах",
                "tex": "hc=1240\\ {\\rm eV\\,nm}"
            },
            {
                "label": "Электронвольт в кельвинах",
                "tex": "\\frac{1\\ {\\rm eV}}{k_B}=11\\,604\\ {\\rm K}"
            },
            {
                "label": "Молярные массы H₂, He, H₂O",
                "tex": "{\\rm H_2}\\ 2,\\quad {\\rm He}\\ 4,\\quad {\\rm H_2O}\\ 18\\ {\\rm g/mol}"
            },
            {
                "label": "Молярные массы N₂, O₂, CO₂, воздуха",
                "tex": "{\\rm N_2}\\ 28,\\quad {\\rm O_2}\\ 32,\\quad {\\rm CO_2}\\ 44,\\quad {\\rm air}\\ 29\\ {\\rm g/mol}"
            }
        ],
        "note": "Этих значений нет в справочных данных отбора."
    },
    {
        "id": "const-astro-extra",
        "category": "Константы",
        "level": "selection",
        "title": "Астрономические данные вне справочника",
        "formulas": [
            {
                "label": "Скорость 1 а.е./год",
                "tex": "1\\ {\\rm AU/yr}=4.74\\ {\\rm km/s}"
            },
            {
                "label": "Площадь всего неба",
                "tex": "4\\pi\\ {\\rm sr}=41\\,253\\ {\\rm deg^2}"
            },
            {
                "label": "Температуры классов O / B / A",
                "tex": "T_{\\rm O}>30\\,000\\ {\\rm K},\\quad T_{\\rm B}=10\\,000\\text{–}30\\,000\\ {\\rm K},\\quad T_{\\rm A}=7500\\text{–}10\\,000\\ {\\rm K}"
            },
            {
                "label": "Температуры классов F / G / K / M",
                "tex": "T_{\\rm F}=6000\\text{–}7500,\\quad T_{\\rm G}=5200\\text{–}6000,\\quad T_{\\rm K}=3700\\text{–}5200,\\quad T_{\\rm M}<3700\\ {\\rm K}"
            },
            {
                "label": "Масса Sgr A*",
                "tex": "M_{\\rm Sgr\\,A^*}\\approx4.3\\times10^6\\,M_\\odot"
            },
            {
                "label": "Расстояние до Большого Магелланова Облака",
                "tex": "d_{\\rm LMC}\\approx50\\ {\\rm kpc}"
            },
            {
                "label": "Температура реликтового излучения сегодня",
                "tex": "T_0=2.725\\ {\\rm K}"
            },
            {
                "label": "Возраст Вселенной",
                "tex": "t_0\\approx13.8\\ {\\rm Gyr}"
            },
            {
                "label": "Красное смещение рекомбинации",
                "tex": "z_{\\rm rec}\\approx1100"
            }
        ],
        "note": "Этих значений нет в справочных данных отбора."
    }
]


export const blitzFormulaCategories:
    readonly string[] = [
        'Базовая геометрия',
        'Небесная механика',
        'Небесная сфера и время',
        'Фотометрия и звёзды',
        'Оптика и наблюдения',
        'Газ, излучение и плазма',
        'Атомная, квантовая и ядерная физика',
        'Электричество и магнетизм',
        'СТО и ОТО',
        'Галактики и космология',
        'Математика и статистика',
        'Константы',
    ]


export type BlitzLevelOption = {
    value: BlitzLevel
    label: string
    hint: string
}


export const blitzLevels:
    readonly BlitzLevelOption[] = [
        {
            value: 'base',
            label: 'База',
            hint: 'ВсОШ 9–10, обычно уже известны',
        },
        {
            value: 'selection',
            label: 'Отбор',
            hint: 'нужно для отборочных тестов',
        },
        {
            value: 'rare',
            label: 'Редкое',
            hint: 'встречалось 1–2 раза',
        },
    ]


/*
 * «База» по умолчанию выключена:
 * эти формулы обычно уже известны.
 */
export const defaultBlitzLevels:
    readonly BlitzLevel[] = [
        'selection',
        'rare',
    ]
