---
title: Centrifugal pumps
description: Head, power, efficiency, pressure loss, NPSH and affinity laws.
fag: Centrifugalpumper
order: 1
da: centrifugalpumper
---

## Pump head

Between the suction branch (1) and the discharge branch (2):

$$
H = \frac{p_2 - p_1}{\rho g} + \frac{v_2^2 - v_1^2}{2g} + (z_2 - z_1)
$$

## Power and efficiency

Hydraulic power:

$$
P_{\text{hyd}} = \rho \, g \, q \, H
$$

Overall efficiency of pump and motor, measured against the electrical power input:

$$
\eta = \frac{P_{\text{hyd}}}{P_{\text{el}}}
$$

## Pressure loss

Friction loss in straight pipes (Darcy–Weisbach) and minor losses in components:

$$
\Delta p_f = \lambda \, \frac{L}{d} \, \frac{\rho v^2}{2}
\qquad
\Delta p_e = \zeta \, \frac{\rho v^2}{2}
$$

## NPSH

$$
\text{NPSH}_\text{a} = \frac{p_1 + \tfrac{1}{2}\rho v_1^2 - p_{\text{damp}}}{\rho g}
\qquad\text{requirement: } \text{NPSH}_\text{a} > \text{NPSH}_\text{r}
$$

where $p_1$ is the absolute pressure at the suction branch and $p_{\text{damp}}$ is the vapour pressure of the liquid at the actual temperature.

## Affinity laws

Apply to the same pump with the same impeller and the same liquid, when only the speed is changed:

$$
\frac{q_2}{q_1} = \frac{n_2}{n_1}
\qquad
\frac{H_2}{H_1} = \left(\frac{n_2}{n_1}\right)^2
\qquad
\frac{P_2}{P_1} = \left(\frac{n_2}{n_1}\right)^3
$$

## Symbols

| Symbol | Meaning | Unit |
|---|---|---|
| $q$ | volume flow rate | m³/s |
| $H$ | head | m |
| $p$ | pressure | Pa |
| $v$ | flow velocity | m/s |
| $z$ | height above reference level | m |
| $\rho$ | density | kg/m³ |
| $g$ | acceleration due to gravity, 9.81 | m/s² |
| $\lambda$ | pipe friction factor | – |
| $\zeta$ | loss coefficient for minor losses | – |
| $L$, $d$ | pipe length, inside diameter | m |
| $n$ | speed | rpm |
| $P_{\text{hyd}}$ | hydraulic power | W |
| $P_{\text{el}}$ | electrical power input | W |
| $p_{\text{damp}}$ | vapour pressure of the liquid | Pa |
| $\text{NPSH}_\text{a}$, $\text{NPSH}_\text{r}$ | available and required NPSH | m |
| $\eta$ | efficiency | – |
