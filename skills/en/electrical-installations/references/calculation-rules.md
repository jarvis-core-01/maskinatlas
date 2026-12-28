# The rules the problems are calculated by

Danish abbreviations in the problems: OB = overload protection, KB = short-circuit protection, FB or BIB = fault protection (formerly protection against indirect contact). P_k, P_kr and P_Cu are the transformer's short-circuit losses, and e_k and e_r are u_kr and u_Rr. "NA" after an MCB means that the neutral is switched too.

The Danish problems are based on IEC 60909-0 and DS/HD 60364, but with some fixed choices that are rarely stated. If the problem says otherwise, the problem applies.

## Short circuit at low voltage

| What | Use | Why |
|---|---|---|
| Voltage factor for I_k,max | c_max = 1.1 | The grid may be high, and the voltage before the fault is unknown |
| Voltage factor for I_k,min | c_min = 0.9 | The smallest current must still trip the device |
| Conductor resistance for I_k,max | R20 (cold) | Gives the largest current |
| Conductor resistance for I_k,min | 1.5·R20 | The cable heats up during the short circuit (115-170 °C on average) |
| Reactance | the same in both cases | X does not depend on temperature |
| Transformers in parallel | all for I_k,max, one for I_k,min | The other may be out for maintenance |
| Separate PE close to the phases | x_PE = 0.3 Ω/km | A wider loop than in the cable. Older solutions use 0.2 |

**The impedance of the grid** is worked backwards from what the grid company states, and c belongs in both places:

- From currents: Z_Q,min = U_n·c_max/(√3·I_k,max) and Z_Q,max = U_n·c_min/(√3·I_k,min).
- From powers: Z_Q,min = c_max·U_n²/S_k,max and Z_Q,max = c_min·U_n²/S_k,min.
- The angle is arctan(1/(R/X)) or arccos(cos φ_k). The smallest and largest impedance can have different angles.
- If only one short-circuit power is given, c is normally left out for the grid. State it as an assumption.
- "Min" and "max" swap: Z_min belongs to I_k,max.

**Cable cabinet** (service cable from the public grid), when nothing is stated: I_k3,max = 16 kA at cos φ = 0.3, and I_k1,min = 5·I_n for the service fuse, taken as pure resistance (cos φ = 1).

**Formulas at a board** (Z_net is grid plus transformer):

- I_k3,max = U_n·c_max/(√3·|Z_net,min + ΣZ_W,min|)
- I_k2,max = √3/2·I_k3,max
- I_k2,min = U_n·c_min/(2·|Z_net,max + ΣZ_W,max|)
- I_k1,min phase-neutral = U_n·c_min/(√3·|Z_net,max + 2·ΣZ_W,max|)
- I_ef,min phase-PE = U_n·c_min/(√3·|Z_net,max + ΣZ_W,max + ΣZ_PE,max|)

If PE is a conductor in the cable with the same cross-section, I_ef,min equals I_k1,min. If the board's I_k,min is given, you can continue from it without knowing the grid: Z_net,max = U_0·c_min/I_k,min. The problems do this even when it is called I_k3,min; the return path upstream is then left out, which must be mentioned if the result is close to the limit.

**If cos φ is missing** for a short-circuit current, use a typical value: cos φ ≈ 1.3/√I_k (I_k in kA), at most 0.95 and at least 0.2. It gives 0.95 at 1.5 kA, about 0.5 at 7 kA and about 0.25 at 25 kA. If the current is written as "14 kA∠−48°", that is the angle of the current, and the impedance has +48°.

- **The smallest current** is the smallest of the three. Far out it is the single-phase one (or phase-PE), but right at the transformer it is the two-phase one.
- c is always in the numerator. For the grid impedance it is only used when both the largest and the smallest value are given.
- The neutral and PE loop uses the same Z_T and Z_Q as the three-phase fault. That holds for a Dyn transformer.

**Transformer:** Z_T = U²·u_k/S with the angle arccos(P_k/(S·u_k)). Use the voltage the currents are calculated at.

**Peak current:** i_p = κ·√2·I_k3 with κ = 1.02 + 0.98·e^(−3·R/X).

## Which current is used for what?

| Check | Current |
|---|---|
| Breaking capacity: I_cu or I_cn ≥ | I_k3,max where the device sits |
| I²t of MCB, MCCB and motor starter against k²S² | I_k3,max at the device (it lets most through at a high current) |
| Fuse melting time against k²S² | I_k,min at the end of the cable (the fuse is slowest at a low current) |
| Fault protection | I_ef,min at the end of the cable |
| Setting of the S and I releases | I_k,min at the end of the cable |
| Selectivity | I_k3,max at the downstream device |
| The board's withstand (I_pk, I_cw) | i_p and I_k3,max at the board |

## Cables

1. I_B ≤ I_n ≤ I_z, where I_z is corrected for the conditions. For an MCCB, I_n = I_1 = L·I_n,relay.
2. I_2 ≤ 1.45·I_z is met for gG, MCB and MCCB when point 1 is. State it.
3. Each stretch has its own method and factors. The worst one decides the cross-section.
4. I_z,min = I_n/(k_t·k_s·…). The factors are multiplied in the denominator.

- **Installation:** ladder, perforated tray and free air are method E. Directly on a wall or ceiling, solid tray or embedded in masonry is C. Conduit in a wall, concrete or foundation is B2. An insulated wall is A2 in conduit and A1 for a cable laid directly. Conduit in the ground is D1, directly in the ground D2. `opslag metode` lists the rest.
- **Temperature:** air is based on 30 °C and ground on 20 °C: k_t = √((Θ_max − Θ)/(Θ_max − Θ_ref)). Θ_max is 70 °C for PVC, 90 °C for XLPE and 60 °C for rubber cable (H07RN-F). The formula also works between the steps of the table, e.g. 37 °C.
- **Grouping:** cables in one layer on a tray or ladder have their own factors (B.52.20). "Bundled", in conduit or trunking is the strictest row (B.52.17, row 1). Count all loaded circuits including your own, and each parallel cable counts as a circuit. Cables loaded at most 30 % do not count (523.5). The factors apply to cables of similar size, i.e. within three adjacent cross-sections. If they span more, F = 1/√n is used instead (B.52.5.1); enter the others in `andre_S` and the script does it.
- **Good spacing:** with more than two cable diameters between cables or conduits, k_s = 1. This applies for instance to conduits through a foundation 25 cm apart (enter `"ks": 1`).
- **Short passages through a wall** below about 35 cm can normally be ignored (523.8), but not if the wall or foundation is thermally insulated.
- **Cover profile:** a cable under a U-profile on a wall is normally method C. State it as an assumption, as B2 gives one step more.
- **XLPE in the ground** is sized for 70 °C, i.e. with the PVC table and k_t for 70 °C, so the soil does not dry out (note 2 to B.52.6.1 d). Older solutions use the 90 °C table. The script uses 70 °C and also shows 90 °C; give both if they lead to different sizes.
- **Through insulation:** over more than 0.5 m the capacity for method C is halved (`"k_iso": 0.5`). Shorter stretches reduce it less (table 52.2), but the table covers small cross-sections. Large cables are therefore often calculated with 0.5 all the way.
- **Single-phase:** two loaded conductors. **Three-phase with neutral:** three, unless the third harmonic exceeds 15 %.
- **Third harmonic:** 15-33 % gives a factor of 0.86 on the phase current. Above 33 %, size by the neutral current I_N = 3·p·I_B (factor 0.86 up to 45 %, then 1).
- **PE:** S up to 16 mm², 16 up to 35 mm², then S/2. If PE is another metal, multiply by k1/k2 (Al to Cu: 94/143 for XLPE and 76/115 for PVC).
- **k:** Cu 115 (PVC) and 143 (XLPE), Al 76 and 94. A PE conductor lying on its own and cold when the fault starts has a higher value (Cu XLPE 176); some solutions use it for a separate PE.
- **Power factor correction:** the Danish grid rules require cos φ of at least 0.9 (and not capacitive). Round the number of units up and recalculate the current afterwards.
- **Voltage drop:** resistance at service temperature 1.25·R20. ΔU = √3·Re(I·Z) three-phase and 2·Re(I·Z) single-phase. The guide limits are 3 % for lighting and 5 % for other use from the public grid, and 6 and 8 % from your own transformer (G.52.1). They apply all the way from the supply point, so add the drop in the service and distribution cables.

## Protection

- **gG:** I_n ≥ I_B. Cable: t_melt ≤ (k·S/I_k,min)². Breaking capacity is rarely a problem: typically 120 kA for NH and 50 kA for D0.
- **MCB:** I_n ≥ I_B, lower tripping limit above the inrush current, upper limit below I_k,min. Boards for ordinary persons: I_cn (EN 60898). Industrial boards: I_cu (EN 60947-2). Heat and neighbours lower the current it can carry: about 3 % per 10 °C above 30 °C and about 0.8 with six side by side.
- **MCCB:** L is rounded **up** to the next step (ABB Ekip: 0.04). The cable is sized by I_1, not by the size of the breaker. If the starting current is unknown, set it to 2·I_B and say so.
- **Manual motor starter:** set to the full-load current, and the cable follows the setting. I_i is fixed (typically 12-15 times the top of the range): starting current ≤ 0.8·I_i and I_k,min ≥ 1.2·I_i.
- **Overload and short circuit are linked:** if the cable is protected against overload, and the device can break I_k3,max, the cable is normally protected against short circuits too (435.1). Show it with I²t anyway when the curve is available, as the rule does not hold for every current-limiting breaker.
- **Direct-on-line motor** without data: about 6·I_n for some seconds and an inrush peak of about twice that.
- **RCD:** 5·I_ΔN gives disconnection in time. Total leakage at most 0.3·I_ΔN.

## Disconnection times at 230 V to earth

| System | Final circuits: up to 63 A with socket outlets, up to 32 A fixed | Distribution circuits and the rest |
|---|---|---|
| TN | 0.4 s | 5 s |
| TT | 0.2 s | 1 s |

## 10 kV

- c is 1.1 for the largest and 1.0 for the smallest current. This also applies to a fault on the low-voltage side of the transformer when it is calculated from the 10 kV grid.
- The cables are calculated with R20 in both cases. The factor 1.5 belongs to low voltage.
- Ring: the smallest current is calculated the long way round. A closed ring gives the largest.
- Line relay: I> between the largest load (the whole ring from one side) and the capacity of the cable. I>> ≤ 0.75·I_k2,min. The cable's short-time current gives the time: t ≤ (I_k1s/I_k)²·1 s − t_e (conductor with I_k3, screen with I_k2). Time selectivity: 0.2 s between two relays.
- Transformer relay: I> = 1.2·I_rT, faults on the secondary side cleared within 2 s. I>> lies above the inrush (15·I_rT) and above the secondary fault seen from the primary side.
- Faults on the secondary side are seen on the primary side divided by the ratio. A single-phase fault in a Dyn transformer is seen as I'_k3/√3.
- Earth fault in an isolated network: I_E = 3·I_C0, leading by 90°. Subtract the arc-suppression coil.
- Earthing conductor: S = I/226·√(t/ln((300 + 234.5)/(Θ_i + 234.5))), at least 16 mm² Cu.
