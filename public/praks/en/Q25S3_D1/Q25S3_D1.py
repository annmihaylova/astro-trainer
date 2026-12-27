# %% [markdown]
# # Q25S3 · D1. The End Is Not Nigh
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · data: `ast_cat.dat`
#
# Given a catalog of orbits of near-Earth asteroids ($e$, $a$, $i$, $\Omega$, $\omega$), write the matrix that takes
# the orbital frame to the ecliptic frame, count how many orbits are "linked" with the Earth's,
# and plot where they cross the ecliptic plane inside the Earth's orbit.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Rotation matrix
#
# Three rotations take $\mathcal{O}'$ to $\mathcal{O}$: by $\omega$ about $z'$, by $i$ about the line of nodes
# and by $\Omega$ about $z$:
#
# $$R_z(\varphi) = \begin{pmatrix}\cos\varphi & -\sin\varphi & 0\\ \sin\varphi & \cos\varphi & 0\\ 0&0&1\end{pmatrix},\qquad
# R_x(i) = \begin{pmatrix}1&0&0\\ 0&\cos i&-\sin i\\ 0&\sin i&\cos i\end{pmatrix},\qquad
# A = R_z(\Omega)\,R_x(i)\,R_z(\omega).$$
#
# The product is
#
# $$A = \begin{pmatrix}
# \cos\Omega\cos\omega - \sin\Omega\sin\omega\cos i & -\cos\Omega\sin\omega - \sin\Omega\cos\omega\cos i & \sin\Omega\sin i\\
# \sin\Omega\cos\omega + \cos\Omega\sin\omega\cos i & -\sin\Omega\sin\omega + \cos\Omega\cos\omega\cos i & -\cos\Omega\sin i\\
# \sin\omega\sin i & \cos\omega\sin i & \cos i
# \end{pmatrix},\qquad \vec r = A\,\vec r',\quad \vec r' = r(\cos\nu,\ \sin\nu,\ 0).$$
#
# ## b) How many orbits are linked with the Earth's

# %%
cols = ["full", "num", "name", "e", "a", "i", "Om", "w"]
df = pd.read_csv(DATA + "ast_cat.dat", header=None, names=cols)
e, a = df["e"].values, df["a"].values
Om, w = np.radians(df["Om"].values), np.radians(df["w"].values)
print(len(df), "asteroids")

# %% [markdown]
# An orbit crosses the ecliptic plane at its nodes. From the third row of the matrix $z = r\sin i\,\sin(\nu+\omega)$,
# so $\nu = -\omega$ at the ascending node and $\nu = \pi-\omega$ at the descending one:
#
# $$r_1 = \frac{a(1-e^2)}{1+e\cos\omega},\qquad r_2 = \frac{a(1-e^2)}{1-e\cos\omega}.$$
#
# The orbits are linked if exactly one node lies inside the Earth's orbit ($r < 1$ AU). If both nodes are inside
# or both are outside, the orbits can be pulled apart.

# %%
r1 = a * (1 - e**2) / (1 + e * np.cos(w))
r2 = a * (1 - e**2) / (1 - e * np.cos(w))
in1, in2 = r1 < 1, r2 < 1
linked = in1 != in2
print("linked:", linked.sum(), "orbits")

# %% [markdown]
# ## c) Crossing points inside the Earth's orbit
#
# For each linked orbit we take the node inside 1 AU. The ascending node lies in the direction $\Omega$,
# the descending one in the opposite direction:
#
# $$x = \pm r\cos\Omega,\qquad y = \pm r\sin\Omega.$$

# %%
r = np.where(in1, r1, r2)[linked]
sgn = np.where(in1, 1, -1)[linked]
x = sgn * r * np.cos(Om[linked])
y = sgn * r * np.sin(Om[linked])

t = np.linspace(0, 2 * np.pi, 400)
plt.figure(figsize=(7, 7))
plt.scatter(x, y, s=6, label="crossing points")
plt.plot(np.cos(t), np.sin(t), "k--", lw=1, label="Earth's orbit")
plt.plot(0, 0, "*", color="orange", ms=12, label="Sun")
plt.gca().set_aspect("equal")
plt.xlabel("$x$, AU")
plt.ylabel("$y$, AU")
plt.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=3, fontsize=8)
plt.show()

# %% [markdown]
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) | $A = R_z(\Omega)\,R_x(i)\,R_z(\omega)$, explicit form in the solution |
# | b) | 1317 orbits out of 3392 are linked |
# | c) | diagram in the solution: uneven filling, with a group of points very close to the Sun |
