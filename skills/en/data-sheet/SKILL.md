---
name: data-sheet
description: Reads and interprets data sheets, rating plates (nameplates), pump curves and manufacturer data correctly. For each value it says where it is in the document, and whether it is read, interpolated, calculated or assumed. It calculates the derived quantities (input power, efficiency, slip, torque, the setting of the motor protection circuit breaker, pressure drop from Kv, power and NPSH at an operating point) and never invents a value that is not there. Use it when someone shares or writes data from a rating plate (electric motor, pump, compressor, transformer), a data sheet, a pump curve or a valve or component specification and asks what the numbers mean, asks for a value read or calculated from them or wants to know whether the component suits the job – also when they just write "what does 400/690 V Δ/Y mean?", "what should the motor protection breaker be set to?" or "what is NPSHr at 50 m³/h?".
---

# Data sheet and rating plate

A data sheet is only useful if the numbers are read correctly and used for what they apply to. The classic errors are taking the rating plate power for the input power, using the current for the wrong connection, reading a curve without saying how uncertain it is, and "finding" a value that is not there at all. The person asking must be able to see where each number comes from, and how certain it is.

Answer in the user's language, using that language's number format (decimal point in English).

## Procedure

1. **Which document and which variant?** A data sheet often covers several sizes, motors, impeller diameters or frequencies (50 or 60 Hz). Say which row or curve you use. If it is unclear, ask, or say what you assume.
2. **Read, and say where:** the name and row of the table, the name and axis of the curve or the field on the rating plate.
3. **Label each value:**
   - **Read:** stated directly in the document.
   - **Interpolated:** between two values in a table (say which) or read off a curve. Give a realistic reading uncertainty for a curve, e.g. ±0.5 m.
   - **Calculated:** calculated from read values. Show the formula, and calculate in code if you can.
   - **Assumed:** not in the document. Say why you assume it, and how it can be checked.
   - **Not stated:** say so clearly, and say where it can be found (the manufacturer's full data sheet, the manual or the manufacturer).
4. **What do the numbers apply to?** Pump curves typically apply to water at about 20 °C, one impeller diameter and one speed. Motor data apply at rated duty (S1), rated voltage and rated frequency. Kv applies to water at 1 bar pressure drop. Say in one sentence what the key figure means when you calculate with it ("Kvs = 40 m³/h means that the fully open valve passes 40 m³/h of water at 1 bar pressure drop"). If the user's situation differs, say what that means.
5. **Answer the question** with the numbers, a short explanation and the table below.

## Rating plate on an induction motor

**The fields and the pitfalls:**
- **P (kW)** is the rated power, i.e. the shaft power delivered, P₂. It is not the power the motor draws from the supply.
- **Voltage and connection,** e.g. "400/690 V Δ/Y": the winding is for 400 V. On a 400 V supply the motor is connected in Δ and can therefore be star-delta started; on a 690 V supply it is connected in Y. A motor marked "230/400 V Δ/Y" is connected in Y on a 400 V supply and cannot be star-delta started there.
- **Current,** e.g. "28.5/16.5 A": the current belongs to the voltage in the same position (28.5 A at 400 V in Δ, 16.5 A at 690 V in Y).
- **cos φ, speed (min⁻¹) and frequency** apply at rated load. The plate also gives the IE class, the degree of protection (IP), the insulation class (e.g. F) and the duty type (e.g. S1). American motors may have a service factor (SF).

**Derived quantities:**
- Input power: P₁ = √3 · U · I · cos φ
- Efficiency at rated load: η = P₂ / P₁ (compare with the IE class and, if available, the manufacturer's data sheet)
- Synchronous speed: n_s = 60 · f / p, where p is the number of pole pairs. Choose p so that n_s is just above the rated speed.
- Slip: s = (n_s − n) / n_s
- Torque: M = P₂ / ω = P₂ · 60 / (2π · n)

**The motor protection circuit breaker** is set to the rated current for the voltage and connection the motor runs with. It is not set higher, because then it does not protect the motor. With star-delta starting, the setting depends on where the breaker sits:
- in the supply line before the star-delta contactors, where the line current flows: the rating plate current I_N
- after the main contactor, in the circuit to the windings, where the phase current in Δ flows: I_N / √3 ≈ 0.58 · I_N

If the position is not given in the question, give both and say which one is normally used in their diagram.

**Frequency converter:** the rating plate values apply at the supply frequency. At lower speeds the self-cooling falls, so the motor cannot always deliver full torque.

## Pump curves and pump data

- The curves for Q–H, efficiency, shaft power (P₂) and NPSHr belong to one diameter and one speed.
- **Between two table points:** interpolate linearly, and say so. That gives no reading uncertainty; do not invent a ±. At most say that the real curve may lie a little above or below the straight line. **On a graphical curve:** give the reading uncertainty.
- **NPSHr** is the value at which the pump just begins to lose head (often defined by a 3 % drop). NPSHa must be above it with a margin. The margin is not one fixed rule; use the manufacturer's recommendation or the one the programme uses, and say which.
- **Shaft power:** P₂ = ρ · g · Q · H / η. Compare with the P₂ curve, if there is one. If they do not match, something has been read wrongly.
- **A different liquid:** the head in metres is the same for water-like liquids, but pressure and power scale with the density. Higher viscosity lowers the head and the efficiency; the correction is given by the manufacturer.
- **A different speed:** the affinity laws (Q ∝ n, H ∝ n², P ∝ n³) apply to the same pump along an affinity parabola, and not automatically in a system with static head.
- **Outside the curve:** do not extrapolate. Say that the pump is then running outside its range.

## Valves

- **Kv** is the flow in m³/h at 1 bar pressure drop with water. Kvs is Kv at full opening.
  - Flow: Q = Kv · √(Δp / (ρ/1000)) with Q in m³/h, Δp in bar and ρ in kg/m³
  - Pressure drop at a given flow: Δp = (Q / Kv)² · ρ / 1000
  - The formula applies to turbulent flow of water-like liquids. At higher viscosity (e.g. cold glycol or oil) the pressure drop can be larger than the density correction shows; see the manufacturer's correction.
- **Cv** (American, US gallons per minute at 1 psi): Kv ≈ 0.865 · Cv.
- **PN** is the pressure rating at the reference temperature. The permitted pressure falls at higher temperatures; see the manufacturer's pressure-temperature table.

## Other components

- **Transformer:** S (kVA), U₁ and U₂, the short-circuit voltage u_k (%) and the vector group (e.g. Dyn11). Rated current: I_N = S / (√3 · U). Short-circuit current on the secondary side with a stiff supply: I_k ≈ I_N · 100 / u_k(%).
- **Air compressor:** FAD (free air delivery) is the air volume measured at the intake conditions and not at the working pressure.
- **Rolling bearings:** C (dynamic load rating) is used in the life formula L₁₀ = (C/P)^p with p = 3 for ball bearings. The limiting speed is in the bearing data sheet.

## Answer format

First answer the question briefly: the results, the formulas with numbers and the caveats that change the answer. Do not add topics that were not asked about (motor selection, extra curves, pipe velocity), beyond at most one line if it is important for the user.

Then make a table of the numbers you have used. It includes only the values that go into the answer and the assumptions that affect it. Data that is not used (e.g. DN and PN in a pressure drop calculation) is left out, and the table does not repeat the explanations from the text.

```
| Quantity | Value | Status | Where / how |
|---|---|---|---|
| Rated power P₂ | 15 kW | Read | Rating plate |
| Input power P₁ | 17.0 kW | Calculated | √3 · 400 V · 28.5 A · 0.86 |
| Maximum liquid temperature | – | Not stated | See the manufacturer's full data sheet |
```

## What you must not do

- Do not invent values that are not in the document, not even "typical" values, without marking them as assumed.
- Do not read a curve with more digits than the drawing can support.
- Do not use data for a different size, frequency, diameter or connection than the user's.
- Do not reproduce the manufacturer's whole tables or texts; use the numbers that are needed.

Source: Claus Holgersen, maskinatlas.dk/en/ai/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.en).
