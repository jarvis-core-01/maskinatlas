---
title: Centrifugalpumper
description: Løftehøjde, effekt, virkningsgrad, tryktab, NPSH og affinitetslove.
fag: TM – Anlæg for transport af væsker
order: 1
---

## Pumpens løftehøjde

Mellem sugestuds (1) og trykstuds (2):

$$
H = \frac{p_2 - p_1}{\rho g} + \frac{v_2^2 - v_1^2}{2g} + (z_2 - z_1)
$$

## Effekt og virkningsgrad

Hydraulisk effekt:

$$
P_{\text{hyd}} = \rho \, g \, q \, H
$$

Samlet virkningsgrad for pumpe og motor, målt mod den optagne elektriske effekt:

$$
\eta = \frac{P_{\text{hyd}}}{P_{\text{el}}}
$$

## Tryktab

Friktionstab i lige rør (Darcy–Weisbach) og enkelttab i komponenter:

$$
\Delta p_f = \lambda \, \frac{L}{d} \, \frac{\rho v^2}{2}
\qquad
\Delta p_e = \zeta \, \frac{\rho v^2}{2}
$$

## NPSH

$$
\text{NPSH}_\text{a} = \frac{p_1 + \tfrac{1}{2}\rho v_1^2 - p_{\text{damp}}}{\rho g}
\qquad\text{krav: } \text{NPSH}_\text{a} > \text{NPSH}_\text{r}
$$

hvor $p_1$ er det absolutte tryk ved sugestudsen og $p_{\text{damp}}$ væskens damptryk ved den aktuelle temperatur.

## Affinitetslove

Gælder for samme pumpe med samme løbehjul og samme væske, når kun omdrejningstallet ændres:

$$
\frac{q_2}{q_1} = \frac{n_2}{n_1}
\qquad
\frac{H_2}{H_1} = \left(\frac{n_2}{n_1}\right)^2
\qquad
\frac{P_2}{P_1} = \left(\frac{n_2}{n_1}\right)^3
$$

## Symboler

| Symbol | Betydning | Enhed |
|---|---|---|
| $q$ | volumenstrøm | m³/s |
| $H$ | løftehøjde | m |
| $p$ | tryk | Pa |
| $v$ | strømningshastighed | m/s |
| $z$ | højde over referenceplan | m |
| $\rho$ | densitet | kg/m³ |
| $g$ | tyngdeacceleration, 9,81 | m/s² |
| $\lambda$ | rørfriktionstal | – |
| $\zeta$ | modstandstal for enkelttab | – |
| $L$, $d$ | rørlængde, indvendig diameter | m |
| $n$ | omdrejningstal | o/min |
| $P_{\text{hyd}}$ | hydraulisk effekt | W |
| $P_{\text{el}}$ | optaget elektrisk effekt | W |
| $p_{\text{damp}}$ | væskens damptryk | Pa |
| $\text{NPSH}_\text{a}$, $\text{NPSH}_\text{r}$ | tilgængelig og krævet NPSH | m |
| $\eta$ | virkningsgrad | – |
