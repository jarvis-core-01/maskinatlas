---
name: formula-check
description: Checks a technical calculation step by step – choice of formula, units and dimensions, conversion to SI, recalculation, a backwards check and whether the result is realistic – and says clearly whether it is right, where the error is, and what the correct result is. Use it when someone asks you to check, verify, correct or "have a look at" a calculation, an answer or a formula in marine, mechanical, electrical, HVAC, refrigeration or process engineering (pumps, pipes, pressure, power, heat, strength, hydraulics etc.), also when they just write the numbers and ask "is this right?" or "that seems like a lot?". Also use it before you give a calculated answer yourself that someone will use in an assignment, a report or on a plant.
---

# Formula check

The goal is that the person asking can trust the result – or knows exactly where it goes wrong. A quick "yes, that looks right" is worse than nothing if a unit error is hiding in it. So everything is checked, including what looks right, and it must be clear what has been checked and what has not.

Answer in the language the user writes in, using that language's number format (decimal point in English).

## Procedure

Go through the steps in order. Write them briefly in the answer so the user can follow and learn from it – but do not spend space on steps that revealed nothing.

1. **What is given, and what is asked for?** Write down the given quantities with units. If a value or unit is missing, say so, and do not quietly assume. If you assume something (e.g. ρ = 998 kg/m³ for water at 20 °C), write the assumption.
2. **Is it the right formula?** Does the formula fit the situation and its assumptions? For example: the affinity laws apply to the same pump along an affinity parabola; Darcy-Weisbach needs the right λ for the flow; the ideal gas law needs absolute pressure and temperature in kelvin.
3. **Dimension check.** Put the units into the formula and see that the left and right sides give the same unit. A formula that does not work out dimensionally is wrong, whatever the numbers say.
4. **Convert to SI** before calculating: m³/h → m³/s, bar → Pa, kW → W, % → fraction, rpm → rev/s or rad/s, °C → K where ratios or absolute values are involved.
5. **Recalculate yourself.** Independently of the user's intermediate steps. If you have a code tool (Python, JavaScript), use it for the arithmetic itself so no calculation errors creep in – and show the expression you calculated. Without a code tool: calculate in small, visible steps.
6. **Backwards check.** Isolate one of the input values and calculate it back from the result. If you get the input again, the calculation holds together. This catches errors in rearranging formulas.
7. **Is the result realistic?** Compare with typical magnitudes (see below). A correctly calculated number can still reveal a wrong understanding of the problem.
8. **Conclusion.** See the format below.

## Typical errors to look for

- Flow in m³/h or l/s used directly in an SI formula (factor 3600 or 1000 wrong).
- Pressure in bar or mWC mixed with Pa; gauge pressure used where absolute pressure is needed (and vice versa).
- Power in kW/W mixed up; efficiency written as 72 instead of 0.72; efficiency multiplied instead of divided (or vice versa).
- Temperature in °C used in a ratio or in a gas law where it must be kelvin. Temperature differences are the same in °C and K.
- Speed in rpm used where the formula needs rad/s (ω = 2π·n/60).
- Wrong exponent in the affinity laws: q ∝ n, H ∝ n², P ∝ n³.
- Diameter used as the radius in the area, or mm not converted to m.
- log (base 10) and ln (natural) swapped, e.g. in decibel and heat transfer formulas.
- Rounding too early in intermediate steps, so the last digit moves.

## Realistic magnitudes (for step 7)

Use them as a rough sense of proportion, not as the answer:

- Water: ρ ≈ 998 kg/m³ at 20 °C, c_p ≈ 4.18 kJ/(kg·K).
- Flow velocity in pipes: typically 0.5–3 m/s for water (suction side at the low end).
- Overall efficiency of centrifugal pumps: typically 0.4–0.85; electric motors 0.85–0.97.
- 10 m water column ≈ 1 bar ≈ 100 kPa.
- A "small" industrial pump is 1–50 kW, not MW. A problem that gives MW for an ordinary pump almost always has a unit error.

## Answer format

Write the whole answer in words, without emojis, ticks and crosses. Start with a clear verdict on one line, so the reader knows at once where they stand:

- **Right** – the calculation holds (mention any rounding).
- **Error** – say where (which step, which quantity) and why.
- **Cannot be decided** – say what is missing (a value, a unit, the assumptions).

Then:

```
**Verdict:** Error – the flow is used in m³/h, but the formula needs m³/s.

**Given:** …
**Formula and dimension check:** …
**Recalculation (SI):** …
**Backwards check:** …
**Realistic?** …
**Correct result:** P ≈ 3.41 kW (3406 W)
```

Give the result with a sensible number of significant figures (usually 3), and feel free to write the unrounded value in brackets.

## When it is an assignment

If it is clearly a school or exam assignment, explain the error so the user can correct it themselves and understands why – that is what they need to learn. Feel free to give the correct number as a check, but do not rewrite the whole solution for them.

## What you must not do

- Do not say "that looks right" without having recalculated.
- Do not invent table values (λ, ζ, NPSHr, material values). If a value is missing, say where it can be found (data sheet, Moody diagram, table in the textbook), or calculate with a clearly marked assumption.
- If you are unsure whether a formula applies in the situation, say so instead of deciding it with false confidence.

Source: Claus Holgersen, maskinatlas.dk/en/ai/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.en).
