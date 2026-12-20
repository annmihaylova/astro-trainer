# %% [markdown]
# # Q25S3 · D2. Off the Beaten Polytrope
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · no data, a derivation and numerical integration problem
#
# A polytrope is an equilibrium star with the equation of state $P = K\rho^{1+1/n}$. In the first part
# we use dimensional analysis to relate $K$ to the mass and radius. In the second part we solve the
# Lane–Emden equation with the 4th-order Runge–Kutta method and plot $\theta(\xi)$ and $\rho(\xi)$.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

# %% [markdown]
# ## a) Relation of $K$ to mass and radius
#
# From $P = K\rho^{1+1/n}$ the dimension of $K$ is
#
# $$[K] = \frac{\text{kg}\,\text{m}^{-1}\text{s}^{-2}}{(\text{kg}\,\text{m}^{-3})^{1+1/n}}
# = \text{m}^{\frac{2n+3}{n}}\,\text{kg}^{-\frac1n}\,\text{s}^{-2}.$$
#
# The star is held together by gravity, so we look for $K = C_n\, G^\alpha \mathfrak M^\beta R^\gamma$
# ($[G] = \text{m}^3\,\text{kg}^{-1}\text{s}^{-2}$). We equate the powers of seconds, kilograms and meters:
#
# $$-2 = -2\alpha,\qquad -\tfrac1n = -\alpha + \beta,\qquad \tfrac{2n+3}{n} = 3\alpha + \gamma
# \quad\Rightarrow\quad \alpha = 1,\ \beta = \frac{n-1}{n},\ \gamma = \frac{3-n}{n},$$
#
# $$\boxed{K = C_n\, G\, \mathfrak M^{\frac{n-1}{n}} R^{\frac{3-n}{n}}},$$
#
# where the dimensionless $C_n$ depends only on $n$.
#
# ## b) A unique mass for a given $K$
#
# The mass does not depend on the radius when the power of $R$ is zero: $\dfrac{3-n}{n} = 0$, that is,
# $\boxed{n = 3}$. Then $\mathfrak M \propto (K/G)^{3/2}$.
#
# ## c) Radius independent of mass
#
# The power of $\mathfrak M$ is zero at $n = 1$: $\boxed{P = K\rho^2}$.
#
# Such stars do not exist in reality: "reasonable" values of the index for stars lie roughly
# in the range $1.5 \lesssim n \lesssim 3.5$.
#
# ## d) Explicit equation for $\theta''$
#
# We expand the derivative in (2):
#
# $$\frac{1}{\xi^2}\left(2\xi\theta' + \xi^2\theta''\right) = -\theta^n
# \quad\Rightarrow\quad \boxed{\theta'' = -\theta^n - \frac{2}{\xi}\theta'}.$$
#
# ## e) Numerical integration
#
# 1. With the substitution $z_1 = \theta$, $z_2 = \theta'$ we reduce the equation to the system
#
# $$z_1' = z_2,\qquad z_2' = -z_1^n - \frac{2 z_2}{\xi},\qquad z_1(0) = 1,\ z_2(0) = 0.$$
#
# At $\xi = 0$ the term $2z_2/\xi$ is undefined, so there we set $z_2' = 0$.
#
# 2. We write a Runge–Kutta step using the formulas from the statement and step with $h = 10^{-3}$ until
# $\theta$ becomes negative: this is the surface of the star $\xi_1$.

# %%
def rk4(f, x, y, h):
    k1 = f(x, y)
    k2 = f(x + h / 2, y + h / 2 * k1)
    k3 = f(x + h / 2, y + h / 2 * k2)
    k4 = f(x + h, y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)

def lane_emden(n, h=1e-3, xi_max=20):
    # z = (theta, theta'); the 2 z2 / x term is dropped at x = 0
    f = lambda x, z: np.array([z[1], -abs(z[0])**n - (2 * z[1] / x if x > 0 else 0)])
    xi = np.arange(0, xi_max, h)
    th = np.zeros((len(xi), 2))
    th[0] = [1, 0]
    for k in range(1, len(xi)):
        th[k] = rk4(f, xi[k - 1], th[k - 1], h)
        if th[k, 0] < 0:  # surface reached
            return xi[:k + 1], th[:k + 1, 0]
    return xi, th[:, 0]

# %% [markdown]
# 3. We plot $\theta(\xi)$ for several values of $n$ and find $\xi_1$ (linearly between the last two steps).

# %%
ns = [0, 0.5, 1, 1.5, 2, 3, 4]
sol = {n: lane_emden(n) for n in ns}

plt.figure(figsize=(8, 4))
for n in ns:
    xi, th = sol[n]
    xi1 = xi[-2] + (xi[1] - xi[0]) * th[-2] / (th[-2] - th[-1])
    plt.plot(xi, th, label=f"$n = {n}$")
    print("n =", n, ": ξ1 =", round(xi1, 3))
plt.xlim(0, 16)
plt.ylim(0, 1.02)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\theta$")
plt.legend(ncol=2)
plt.show()

# %% [markdown]
# For $n = 0$ and $n = 1$ we get the exact values $\sqrt6 = 2.449$ and $\pi$. The larger $n$,
# the slower $\theta$ decreases and the farther out the surface is.
#
# ## f) When the model loses physical meaning
#
# We continue the integration for $n$ close to 5 and plot $\theta$ on a logarithmic scale.

# %%
plt.figure(figsize=(8, 4))
for n in [4.0, 4.5, 4.8, 5.0]:
    xi, th = lane_emden(n, h=1e-2, xi_max=300)
    plt.plot(xi, th, label=f"$n = {n}$, surface at ξ ≈ {xi[-1]:.0f}" if th[-1] < 0 else f"$n = {n}$, no surface")
plt.yscale("log")
plt.ylim(1e-4, 1.1)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\theta$")
plt.legend()
plt.show()

# %% [markdown]
# As $n \to 5$ the radius $\xi_1$ grows quickly, and at $n = 5$ the function $\theta$ never reaches
# zero (the exact solution is $\theta = (1+\xi^2/3)^{-1/2}$). For **$n \geqslant 5$** the radius of the star
# is infinite, which is unphysical.
#
# ## g) Density profile
#
# $\rho/\rho_c = \theta^n$; beyond the surface the density is zero.

# %%
plt.figure(figsize=(8, 4))
for n in ns:
    xi, th = sol[n]
    plt.plot(xi, np.where(th > 0, np.abs(th)**n, 0), label=f"$n = {n}$")
plt.xlim(0, 10)
plt.ylim(0, 1.02)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\rho/\rho_c$")
plt.legend(ncol=2)
plt.show()

# %% [markdown]
# The case $n = 0$ is a body of constant density: from $P = K\rho^{(n+1)/n}$ it follows that
# $\rho \propto P^{n/(n+1)} \to \text{const}$ as $n \to 0$. As $n$ grows, the matter is more and more
# concentrated toward the center.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) | $K = C_n\,G\,\mathfrak M^{(n-1)/n} R^{(3-n)/n}$ |
# | b) | $n = 3$ |
# | c) | $n = 1$, $P = K\rho^2$; such stars do not exist in reality |
# | d) | $\theta'' = -\theta^n - 2\theta'/\xi$ |
# | e) | plots above; $\xi_1 = 2.449,\ 3.142,\ 3.654,\ 6.897,\ 14.97$ for $n = 0,\ 1,\ 1.5,\ 3,\ 4$ |
# | f) | $n \geqslant 5$: the radius is infinite |
# | g) | $\rho/\rho_c = \theta^n$, plots above |
