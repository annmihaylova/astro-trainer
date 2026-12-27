# %% [markdown]
# # Q26S2 · D3. Вспышки озарения
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · данные: `solar_flares_2025.tsv`
#
# Дан каталог рентгеновских вспышек GOES за 2025 год: времена начала, максимума и конца, класс,
# поток и номер активной области. Изучить распределение по классам и длительностям, связь потока
# с длительностью, найти самые активные области и долю сильных вспышек.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.stats import spearmanr

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "solar_flares_2025.tsv", sep="\t",
                 parse_dates=["start_time", "peak_time", "end_time"])
df["letter"] = df["class"].str[0]
print(len(df), "вспышек")
df.head()

# %% [markdown]
# ## a) Распределение по классам

# %%
counts = df["letter"].value_counts().reindex(["B", "C", "M", "X"])
print(counts.to_string())

plt.figure(figsize=(8, 4))
plt.bar(counts.index, counts.values)
plt.yscale("log")
plt.xlabel("класс")
plt.ylabel("число вспышек")
plt.show()

# %% [markdown]
# Чаще всего встречается класс C, реже всего X. Вспышек B меньше, чем C, хотя в природе слабых вспышек
# больше: в 2025 году, около максимума цикла, фон Солнца сам был на уровне C, и слабые вспышки на нём не видны.
#
# ## b) Длительности

# %%
df["dur"] = (df["end_time"] - df["start_time"]).dt.total_seconds() / 60
med = df["dur"].median()

plt.figure(figsize=(8, 4))
plt.hist(df["dur"], bins=np.arange(0, 151, 2))
plt.axvline(med, color="C3", label="медиана")
plt.xlabel("длительность, мин")
plt.ylabel("число вспышек")
plt.legend()
plt.show()
print("медианная длительность:", round(med), "мин")

# %% [markdown]
# У распределения длинный хвост, поэтому берём медиану, а не среднее. Времена в каталоге даны
# с точностью до минуты, поэтому ответ $14 \pm 1$ мин.
#
# ## c) Поток и длительность

# %%
plt.figure(figsize=(8, 5))
plt.scatter(df["dur"], df["flux"], s=4, alpha=0.4)
plt.xscale("log")
plt.yscale("log")
plt.xlabel("длительность, мин")
plt.ylabel("$F$, Вт/м²")
plt.show()

rs, p = spearmanr(df["dur"], df["flux"])
print("коэффициент Спирмена r_s =", round(rs, 2))

# %% [markdown]
# Связь слабая положительная: мощные вспышки в среднем длятся дольше. Но при одной длительности поток
# меняется на два порядка, и мощность конкретной вспышки по ней не предсказать.
#
# ## d) Самые активные области
#
# Вспышки без номера области не считаем.

# %%
reg = df.dropna(subset=["region"]).copy()
reg["region"] = reg["region"].astype(int)
print("вспышек с номером области:", len(reg))
top = reg["region"].value_counts().head(5).index
table = pd.DataFrame({
    "всего": reg["region"].value_counts()[top],
    "M": reg[reg["letter"] == "M"]["region"].value_counts().reindex(top, fill_value=0),
    "X": reg[reg["letter"] == "X"]["region"].value_counts().reindex(top, fill_value=0),
})
table

# %% [markdown]
# ## e) Доля сильных вспышек
#
# Доля $f = N_{M+X}/N$, погрешность биномиальная: $\sigma_f = \sqrt{f(1-f)/N}$.

# %%
Ns = df["letter"].isin(["M", "X"]).sum()
N = len(df)
f = Ns / N
ef = np.sqrt(f * (1 - f) / N)
print("сильных вспышек", Ns, "из", N, ": доля", round(100 * f, 1), "±", round(100 * ef, 1), "%")
print("в среднем", round(Ns / 365, 2), "сильных вспышек в сутки")

# %% [markdown]
# Сильные вспышки редкие: в каталоге это примерно одна из восьми, M в несколько раз реже C, X ещё реже.
# Настоящая доля ещё меньше, потому что слабые вспышки на высоком фоне почти не регистрируются.
# Но около максимума цикла M-вспышки случаются почти каждый день, в этом смысле редки только X.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) Классы B / C / M / X | 122 / 2407 / 318 / 18; чаще всего C, реже всего X |
# | b) Медианная длительность | $14 \pm 1$ мин |
# | c) Поток и длительность | слабая положительная связь, $r_s = 0.24$ |
# | d) Пять самых активных областей (всего / M / X) | 4274: 55 / 6 / 4; 4246: 39 / 14 / 0; 4294: 39 / 9 / 0; 4168: 32 / 8 / 0; 4100: 26 / 6 / 0 |
# | e) Доля M и X | $11.7 \pm 0.6\,\%$ (336 из 2865): в каталоге редки, но это около 0.9 в сутки |
