/*
 * Страница «Теория» блица: приёмы, которые
 * повторяются в блиц-тестах прошлых лет
 * (Q21–Q26, OWAO 1–5).
 *
 * В текстах формулы внутри строки пишутся
 * между знаками $…$ (KaTeX, строчный режим).
 * Отдельные формулы — в поле formulas.
 * String.raw нужен, чтобы не удваивать «\».
 */

const tex = String.raw


export type BlitzMethodFormula = {
    label?: string
    tex: string
}


export type BlitzMethod = {
    id: string
    title: string
    // Одна строка: когда это нужно.
    summary: string
    rules: readonly string[]
    formulas: readonly BlitzMethodFormula[]
    example: {
        task: string
        solution: readonly string[]
    }
}


export const blitzMethods: readonly BlitzMethod[] = [
    {
        id: 'units',
        title: 'Единицы и малые углы',
        summary:
            'Половина блица — это перевод единиц и правило малого угла.',
        rules: [
            tex`При $d \ll D$ угол в радианах $\theta \approx d/D$; $1\ \text{рад} = 206\,265''$.`,
            tex`Удобная форма: 1 а.е. с расстояния 1 пк видна под углом $1''$, поэтому $\theta[''] = d[\text{а.е.}]\,/\,D[\text{пк}]$.`,
            tex`$1\ \text{а.е./год} \approx 4.74\ \text{км/с}$ — отсюда множитель 4.74 в тангенциальной скорости.`,
            'Проверяй размерность ответа: если в оценке получились лишние единицы, где-то потерян множитель.',
        ],
        formulas: [
            {
                label: 'Малый угол',
                tex: tex`\theta[''] = 206\,265\,\frac{d}{D} = \frac{d[\text{а.е.}]}{D[\text{пк}]}`,
            },
            {
                label: 'Тангенциальная скорость',
                tex: tex`v_t[\text{км/с}] = 4.74\,\mu[''/\text{год}]\;D[\text{пк}]`,
            },
        ],
        example: {
            task: tex`Звезда на расстоянии 50 пк имеет собственное движение $0.2''$/год. Какова её тангенциальная скорость?`,
            solution: [
                tex`$v_t = 4.74 \cdot 0.2 \cdot 50 \approx 47$ км/с.`,
            ],
        },
    },
    {
        id: 'logarithms',
        title: 'Логарифмы и звёздные величины',
        summary:
            'Величины — логарифмическая шкала: складывать можно только потоки.',
        rules: [
            tex`Разность величин — это отношение потоков: $5^m$ = 100 раз, $1^m \approx 2.512$ раза.`,
            tex`Полезно помнить: $\lg 2 \approx 0.301$, $\lg 3 \approx 0.477$, $\ln 10 \approx 2.303$.`,
            tex`Блеск нескольких источников складывается в потоках: перевести каждую величину в $10^{-0.4m}$, сложить, вернуться к величине.`,
            tex`Две одинаковые звезды ярче одной на $2.5\lg 2 \approx 0.75^m$.`,
        ],
        formulas: [
            {
                label: 'Формула Погсона',
                tex: tex`m_1 - m_2 = -2.5\lg\frac{F_1}{F_2}`,
            },
            {
                label: 'Суммарная величина',
                tex: tex`m = -2.5\lg\sum_i 10^{-0.4 m_i}`,
            },
            {
                label: 'Модуль расстояния',
                tex: tex`m - M = 5\lg d[\text{пк}] - 5`,
            },
        ],
        example: {
            task: tex`Двойная звезда состоит из компонентов $3.0^m$ и $4.0^m$. Какова её суммарная величина?`,
            solution: [
                tex`Вынесем поток яркого компонента: $m = 3.0 - 2.5\lg\left(1 + 10^{-0.4}\right) = 3.0 - 2.5\lg 1.398$.`,
                tex`$\lg 1.398 \approx 0.146$, поэтому $m \approx 3.0 - 0.36 = 2.64^m$.`,
            ],
        },
    },
    {
        id: 'small-quantities',
        title: 'Малые величины и дифференциал',
        summary:
            'Когда что-то меняется на проценты, считай изменение, а не саму величину.',
        rules: [
            tex`При $|x| \ll 1$: $(1+x)^n \approx 1 + nx$, $\sqrt{1+x} \approx 1 + x/2$, $\frac{1}{1+x} \approx 1 - x$.`,
            tex`Углы в радианах: $\sin x \approx \tan x \approx x$, $\cos x \approx 1 - x^2/2$; ещё $e^x \approx 1 + x$, $\ln(1+x) \approx x$.`,
            tex`Малое изменение функции: $\Delta f \approx f'(x)\,\Delta x$.`,
            tex`Для $f \propto x^a y^b$ относительные изменения складываются с весами-показателями.`,
        ],
        formulas: [
            {
                label: 'Степенная зависимость',
                tex: tex`f \propto x^a y^b \;\Rightarrow\; \frac{\Delta f}{f} \approx a\,\frac{\Delta x}{x} + b\,\frac{\Delta y}{y}`,
            },
        ],
        example: {
            task: 'Радиус звезды вырос на 2 %, а температура упала на 1 %. Как изменилась светимость?',
            solution: [
                tex`$L \propto R^2 T^4$, поэтому $\frac{\Delta L}{L} \approx 2 \cdot 2\% + 4 \cdot (-1\%) = 0$.`,
                'Светимость почти не изменилась.',
            ],
        },
    },
    {
        id: 'scaling',
        title: 'Отношения вместо подстановки',
        summary:
            'Если спрашивают «во сколько раз», константы сокращаются — не подставляй их.',
        rules: [
            'Раздели формулу саму на себя для двух случаев: всё, что не меняется, уйдёт.',
            tex`Сначала найди, как ответ зависит от данных ($\propto$), потом подставь одно известное значение — «калибровку».`,
            tex`В единицах а.е., год и $M_\odot$ третий закон Кеплера не содержит $G$.`,
            tex`В солнечных единицах: $L/L_\odot = (R/R_\odot)^2\,(T/T_\odot)^4$.`,
        ],
        formulas: [
            {
                label: 'Кеплер III в удобных единицах',
                tex: tex`T^2[\text{год}] = \frac{a^3[\text{а.е.}]}{M_1 + M_2\,[M_\odot]}`,
            },
            {
                label: 'Светимость в солнечных единицах',
                tex: tex`\frac{L}{L_\odot} = \left(\frac{R}{R_\odot}\right)^2 \left(\frac{T}{T_\odot}\right)^4`,
            },
        ],
        example: {
            task: 'Спутник A обращается по круговой орбите радиусом 4 радиуса планеты, спутник B — у самой поверхности. Во сколько раз период A больше?',
            solution: [
                tex`$T \propto r^{3/2}$, поэтому $T_A/T_B = 4^{3/2} = 8$.`,
            ],
        },
    },
    {
        id: 'vectors',
        title: 'Векторы',
        summary:
            'Углы между направлениями, нормаль к плоскости орбиты, проекции.',
        rules: [
            tex`Скалярное произведение даёт угол и проекцию: $\vec a \cdot \vec b = a_x b_x + a_y b_y + a_z b_z = ab\cos\theta$.`,
            tex`Векторное произведение перпендикулярно обоим векторам, его модуль $ab\sin\theta$ — площадь параллелограмма.`,
            tex`Момент $\vec h = \vec r \times \vec v$ перпендикулярен плоскости орбиты, поэтому наклонение $\cos i = h_z / h$.`,
            tex`Направление на светило — единичный вектор $(\cos\delta\cos\alpha,\ \cos\delta\sin\alpha,\ \sin\delta)$.`,
        ],
        formulas: [
            {
                label: 'Скалярное произведение',
                tex: tex`\cos\theta = \frac{\vec a \cdot \vec b}{ab}`,
            },
            {
                label: 'Векторное произведение',
                tex: tex`\vec a \times \vec b = \begin{pmatrix} a_y b_z - a_z b_y \\ a_z b_x - a_x b_z \\ a_x b_y - a_y b_x \end{pmatrix}`,
            },
            {
                label: 'Угол между светилами',
                tex: tex`\cos\theta = \sin\delta_1\sin\delta_2 + \cos\delta_1\cos\delta_2\cos(\alpha_1 - \alpha_2)`,
            },
        ],
        example: {
            task: tex`Найди угловое расстояние между точками $(\alpha = 0^\circ, \delta = 0^\circ)$ и $(\alpha = 60^\circ, \delta = 30^\circ)$.`,
            solution: [
                tex`Векторы: $(1, 0, 0)$ и $(\cos 30^\circ\cos 60^\circ,\ \cos 30^\circ\sin 60^\circ,\ \sin 30^\circ) = (0.433,\ 0.750,\ 0.500)$.`,
                tex`Скалярное произведение $0.433$, поэтому $\theta = \arccos 0.433 \approx 64.3^\circ$.`,
            ],
        },
    },
    {
        id: 'rotation-matrices',
        title: 'Матрицы поворота',
        summary:
            'Переход между системами координат: экваториальной, эклиптической, орбитальной.',
        rules: [
            tex`Матрица $R_x(\theta)$ поворачивает вектор на угол $\theta$ вокруг оси $x$ против часовой стрелки, если смотреть с конца оси.`,
            tex`Координаты того же вектора в осях, повёрнутых на $\theta$, дают обратная матрица $R(-\theta) = R(\theta)^{\mathsf T}$.`,
            tex`Эклиптическая система — экваториальная, повёрнутая вокруг оси $x$ (направление на точку весеннего равноденствия) на $\varepsilon \approx 23.44^\circ$.`,
            tex`Порядок поворотов важен: матрицы не переставляются. Из плоскости орбиты в эклиптику — сначала $\omega$, потом $i$, потом $\Omega$.`,
        ],
        formulas: [
            {
                label: 'Поворот вокруг оси x',
                tex: tex`R_x(\theta) = \begin{pmatrix} 1 & 0 & 0 \\ 0 & \cos\theta & -\sin\theta \\ 0 & \sin\theta & \cos\theta \end{pmatrix}`,
            },
            {
                label: 'Поворот вокруг оси z',
                tex: tex`R_z(\theta) = \begin{pmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{pmatrix}`,
            },
            {
                label: 'Экваториальные → эклиптические',
                tex: tex`\vec r_{\rm ecl} = R_x(-\varepsilon)\,\vec r_{\rm eq}`,
            },
            {
                label: 'То же покомпонентно (x не меняется)',
                tex: tex`y' = y\cos\varepsilon + z\sin\varepsilon,\qquad z' = -y\sin\varepsilon + z\cos\varepsilon`,
            },
            {
                label: 'Из плоскости орбиты в эклиптику',
                tex: tex`\vec r = R_z(\Omega)\,R_x(i)\,R_z(\omega) \begin{pmatrix} r\cos\nu \\ r\sin\nu \\ 0 \end{pmatrix}`,
            },
        ],
        example: {
            task: tex`Найди эклиптическую широту звезды с $\alpha = 6^{\rm h}$, $\delta = +30^\circ$.`,
            solution: [
                tex`$\alpha = 90^\circ$, поэтому $\vec r_{\rm eq} = (0,\ \cos 30^\circ,\ \sin 30^\circ) = (0,\ 0.866,\ 0.500)$.`,
                tex`$z' = -0.866 \cdot \sin 23.44^\circ + 0.500 \cdot \cos 23.44^\circ = -0.344 + 0.459 = 0.114$, $\beta = \arcsin 0.114 \approx 6.6^\circ$.`,
                tex`Проверка: при $\alpha = 6^{\rm h}$ звезда лежит на колюре солнцестояний, и $\beta = \delta - \varepsilon = 6.56^\circ$.`,
            ],
        },
    },
    {
        id: 'spherical-trigonometry',
        title: 'Сферическая тригонометрия',
        summary:
            'Треугольники на небесной сфере и на поверхности планет.',
        rules: [
            'Стороны сферического треугольника — дуги больших кругов, измеряются углами.',
            tex`Параллактический треугольник «полюс — зенит — светило»: стороны $90^\circ - \varphi$, $90^\circ - \delta$, $z$; угол у полюса — часовой угол $t$.`,
            tex`Кратчайший путь по поверхности сферы — дуга большого круга длиной $R\theta$, а не путь вдоль параллели.`,
            tex`Площадь треугольника на сфере — через сферический избыток $A + B + C - \pi$.`,
        ],
        formulas: [
            {
                label: 'Теорема косинусов',
                tex: tex`\cos a = \cos b\cos c + \sin b\sin c\cos A`,
            },
            {
                label: 'Теорема синусов',
                tex: tex`\frac{\sin a}{\sin A} = \frac{\sin b}{\sin B} = \frac{\sin c}{\sin C}`,
            },
            {
                label: 'Высота светила',
                tex: tex`\cos z = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos t`,
            },
            {
                label: 'Площадь треугольника',
                tex: tex`S = R^2\,(A + B + C - \pi)`,
            },
        ],
        example: {
            task: tex`Каково кратчайшее расстояние по поверхности Земли между точками $(\varphi = 60^\circ, \lambda = 30^\circ)$ и $(\varphi = 60^\circ, \lambda = 90^\circ)$?`,
            solution: [
                tex`$\cos\theta = \sin^2 60^\circ + \cos^2 60^\circ \cos 60^\circ = 0.75 + 0.125 = 0.875$, $\theta \approx 29.0^\circ = 0.505$ рад.`,
                tex`$L = R\theta \approx 6371 \cdot 0.505 \approx 3220$ км. Путь вдоль параллели длиннее: $R \cdot 60^\circ \cdot \cos 60^\circ \approx 3340$ км.`,
            ],
        },
    },
    {
        id: 'plane-geometry',
        title: 'Плоская геометрия',
        summary:
            'Треугольники «Солнце — Земля — планета», горизонт, тени и касательные.',
        rules: [
            'Теоремы косинусов и синусов решают почти любую задачу о конфигурации планет.',
            tex`Внутренняя планета видна дальше всего от Солнца, когда луч зрения касается её орбиты: $\sin\varepsilon_{\max} = a/a_\oplus$.`,
            tex`Дальность горизонта с высоты $h \ll R$: $d \approx \sqrt{2Rh}$; угловой радиус планеты с высоты $h$: $\sin\rho = R/(R+h)$.`,
            'Для теней и затмений ищи подобные треугольники и касательные к шарам.',
        ],
        formulas: [
            {
                label: 'Теорема косинусов',
                tex: tex`c^2 = a^2 + b^2 - 2ab\cos C`,
            },
            {
                label: 'Горизонт',
                tex: tex`d = \sqrt{(R+h)^2 - R^2} \approx \sqrt{2Rh}`,
            },
        ],
        example: {
            task: tex`Какова наибольшая элонгация Венеры ($a = 0.723$ а.е.), если орбиты круговые?`,
            solution: [
                tex`$\sin\varepsilon_{\max} = 0.723$, $\varepsilon_{\max} \approx 46.3^\circ$.`,
            ],
        },
    },
    {
        id: 'graphs',
        title: 'Графики и линеаризация',
        summary:
            'Чтобы прочитать закон с графика, преврати его в прямую.',
        rules: [
            tex`Степенной закон $y = Ax^n$ — прямая в координатах $\lg y$ от $\lg x$, наклон равен $n$.`,
            tex`Экспонента $y = Ae^{-x/x_0}$ — прямая в координатах $\ln y$ от $x$, наклон $-1/x_0$ (в $\lg y$ наклон $-0.434/x_0$).`,
            'Наклон считай по двум далёким точкам прямой, а не по соседним.',
            tex`Ось звёздных величин уже логарифмическая: прямая $m(\lg t)$ означает степенной закон для потока.`,
        ],
        formulas: [
            {
                label: 'Показатель степени по двум точкам',
                tex: tex`n = \frac{\lg y_2 - \lg y_1}{\lg x_2 - \lg x_1}`,
            },
            {
                label: 'Время спада в e раз',
                tex: tex`x_0 = \frac{x_2 - x_1}{\ln(y_1/y_2)}`,
            },
        ],
        example: {
            task: 'Поток от источника падает по экспоненте и уменьшается вдвое за 3 дня. За какое время он падает в e раз?',
            solution: [
                tex`$x_0 = 3 / \ln 2 \approx 4.3$ дня.`,
            ],
        },
    },
    {
        id: 'errors',
        title: 'Погрешности и статистика',
        summary:
            'Как погрешности данных переходят в ответ и сколько нужно наблюдать.',
        rules: [
            tex`Для суммы и разности складываются квадраты абсолютных погрешностей, для произведения степеней — квадраты относительных с весами-показателями.`,
            tex`Счёт фотонов подчиняется Пуассону: $\sigma_N = \sqrt N$, отношение сигнал/шум $\sqrt N$.`,
            'Чтобы улучшить сигнал/шум вдвое, наблюдать нужно в 4 раза дольше.',
            tex`Среднее из $n$ независимых измерений точнее одного измерения в $\sqrt n$ раз.`,
        ],
        formulas: [
            {
                label: 'Общий случай',
                tex: tex`\sigma_f^2 = \sum_i \left(\frac{\partial f}{\partial x_i}\right)^2 \sigma_i^2`,
            },
            {
                label: 'Произведение степеней',
                tex: tex`f = x^a y^b:\quad \left(\frac{\sigma_f}{f}\right)^2 = a^2\left(\frac{\sigma_x}{x}\right)^2 + b^2\left(\frac{\sigma_y}{y}\right)^2`,
            },
            {
                label: 'Расстояние по модулю расстояния',
                tex: tex`\frac{\sigma_d}{d} = \frac{\ln 10}{5}\,\sigma_{m-M} \approx 0.46\,\sigma_{m-M}`,
            },
        ],
        example: {
            task: tex`Параллакс звезды $10 \pm 1$ мсд. Каково расстояние и его погрешность?`,
            solution: [
                tex`$d = 1/\varpi = 100$ пк. $d \propto \varpi^{-1}$, поэтому $\sigma_d/d = \sigma_\varpi/\varpi = 10\%$.`,
                tex`$d = 100 \pm 10$ пк.`,
            ],
        },
    },
    {
        id: 'integrals',
        title: 'Интегралы и усреднения',
        summary:
            'Масса по профилю плотности, степенные законы и случайная ориентация.',
        rules: [
            tex`Масса шара по плотности: $M(r) = \int_0^r 4\pi r'^2 \rho(r')\,dr'$; при $\rho \propto r^{-k}$ ($k < 3$) $M(r) \propto r^{3-k}$.`,
            tex`$\int x^n\,dx = \frac{x^{n+1}}{n+1}$: если $n + 1 < 0$, интеграл до бесконечности определяется нижней границей.`,
            tex`Случайная ориентация орбиты: $\langle\sin i\rangle = \pi/4$, $\langle\sin^3 i\rangle = 3\pi/16$, а для случайного направления $\langle\cos^2\theta\rangle = 1/3$.`,
            tex`Уравнение $\dot y = -y/\tau$ даёт $y = y_0 e^{-t/\tau}$.`,
        ],
        formulas: [
            {
                label: 'Масса по плотности',
                tex: tex`M(r) = \int_0^r 4\pi r'^2 \rho(r')\,dr'`,
            },
            {
                label: 'Элемент объёма в сферических координатах',
                tex: tex`dV = r^2 \sin\theta\,dr\,d\theta\,d\varphi`,
            },
        ],
        example: {
            task: tex`Плотность облака $\rho = \rho_0\,(r_0/r)^2$ до радиуса $R$. Найди его массу.`,
            solution: [
                tex`$M = \int_0^R 4\pi r^2 \rho_0 \frac{r_0^2}{r^2}\,dr = 4\pi\rho_0 r_0^2 R$.`,
            ],
        },
    },
]
