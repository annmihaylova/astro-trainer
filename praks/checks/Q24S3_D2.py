answer("t", "Лучший момент остановки, часы после полуночи", "Best moment to stop, hours after midnight", "ч|h", "h[i]",
       tol=0.17, astropy="h",
       mistakes=[(("h[np.argmax(S * t / np.sqrt((S + df['B'].values[1:]) * t))]", 0.1),
                  "Похоже, что фон на момент t умножен на всё время съёмки: фон меняется, его нужно интегрировать.",
                  "It looks like the background at time t was multiplied by the whole exposure: it changes and has to be integrated.")])
answer("gain", "Во сколько раз лучший SNR больше, чем в 4:00", "How many times the best SNR exceeds the SNR at 4:00", "",
       "snr[i] / snr4", rel=0.08, formula=("best / last", {"best": "snr[i]", "last": "snr4"}))

step("sky", "Фон неба от времени", "Sky background against time", ["t"], plot="B", array="df['B']")
step("sum", "Накопленный фон, интеграл B по времени", "Accumulated background, the integral of B over time", ["t", "gain"],
     array="Bint", code=r"cumtrapz|cumulative_trapezoid|cumsum|trapz|trapezoid|simpson|quad\(")
step("noise", "Шум как корень из полного числа фотонов", "Noise as the square root of the total photon count", ["t", "gain"],
     array="np.sqrt(S * t + Bint)", code=r"sqrt\(.*\+|\*\*\s*0\.5")
step("curve", "Кривая SNR(t)", "SNR(t) curve", ["t", "gain"], plot="snr", array="snr")
step("best", "Лучшее значение SNR", "Best SNR", ["gain"], value="snr[i]", rel=0.04)
step("last", "SNR в 4:00", "SNR at 4:00", ["gain"], value="snr4", rel=0.04)

plot("snr", "Отношение сигнал/шум от времени", "Signal-to-noise ratio against time", ["line", "points"],
     x=("h", "время, ч|time, h", ["t", "время", "time", "час", "hour", "ч", "h"]),
     y=("snr", "SNR", ["snr", "сигнал", "signal", "s/n", "отношение", "ratio", "c/ш"]), required=True)
plot("B", "Фон неба от времени", "Sky background against time", ["line", "points"],
     x=("df['t'] * 24", "время, ч|time, h", ["t", "время", "time", "час", "hour", "ч", "h"]),
     y=("df['B']", "яркость фона|sky brightness", ["b", "i", "фон", "яркост", "sky", "background", "brightness"]),
     log=(False, True))
