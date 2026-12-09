---
name: machine-atlas-numbers
description: Looks up formulas, concepts and property data in Machine Atlas' own, worked-through data (maskinatlas.dk/en/ – over 500 formulas with symbols, units and example values, over 1,000 concepts and saturation tables for water/steam and the refrigerants R717, R744, R134a, R290, R1234yf, R32 and R600a) instead of remembering them, and writes the source so it can be looked up. Use it when someone asks for a formula, a definition, a symbol, a unit or a property value (saturation pressure, saturation temperature, enthalpy, entropy, latent heat of vaporisation, specific volume, density, vapour pressure) in marine, mechanical, electrical, refrigeration, HVAC and process engineering – also when they just write "what is h'' at 10 bar?", "which formula do I use for pressure loss in pipes?" or "the saturation pressure for R134a at −10 °C". Also use it before you calculate a problem yourself that needs a formula or a steam table value.
---

# Machine Atlas numbers

Machine Atlas (maskinatlas.dk/en/) is an open formula collection, concept dictionary and set of property tables for marine engineers (CC BY-SA 4.0). Every formula was worked through with its own example values before it went on the site, and the property tables are calculated with CoolProp. Use them instead of your memory: then the numbers are right, they are the same as on the site, and the student can look up the source and show it to the teacher.

Answer in the user's language, using that language's number format (decimal point in English).

## Look-up

The data is in `references/data/` and is looked up with `scripts/look_up.py` (Python standard library only). The files are large, so do not read them into the conversation; search with the script. The paths are relative to the skill folder.

```
python scripts/look_up.py formula pressure loss pipe     # search formulas with technical terms
python scripts/look_up.py formula --id st-darcy          # one formula
python scripts/look_up.py areas                          # the formula areas
python scripts/look_up.py concept cavitation             # search concepts
python scripts/look_up.py substance list                 # the substances and the range of the tables
python scripts/look_up.py substance water p=10bar        # saturated state at absolute pressure
python scripts/look_up.py substance r134a T=-10C         # saturated state at temperature
python scripts/look_up.py substance water p=20bar T=300C # the phase: superheated, subcooled or saturated
python scripts/look_up.py air T=25C                      # saturation pressure of water vapour in moist air
```

- Substance names: `water`, `r717` (ammonia), `r744` (CO₂), `r134a`, `r290` (propane), `r1234yf`, `r32`, `r600a` (isobutane).
- Pressure is absolute. Gauge pressure is written `barg`, e.g. `p=9barg`, and the script adds 1.01325 bar. If the problem just says "bar" and it is unclear whether it is gauge pressure, say what you assume.
- The script prints numbers with a decimal point so they can be used directly in a calculation. In the answer, write them in the number format of the user's language (decimal point in English).
- If the search does not find the right thing, try a synonym or the symbol: "pressure loss" or "head loss", "heat flow" or "power", "NPSH", "q_V".

## Procedure

1. **Find the right entry.** Read the formula's explanation and note, so you know it fits the situation (e.g. Darcy–Weisbach in kPa or the head loss in metres). If there are several variants, choose the one that fits, and say why.
2. **Use the numbers as they are.** If the script interpolates, say so, and say between which rows. The interpolation is accurate to better than 0.5 % up to a few kelvin below the critical point. Closer to it the script warns, because there r, v' and v'' can be several per cent wrong; pass on what the warning says.
3. **Calculate in SI in code** when a calculation is needed. The formula's symbol list gives meaning, unit and an example value. Convert to SI before substituting, and show the expression you calculated. The example values are realistic magnitudes, but not the user's numbers.
4. **Write the source** with each formula and each table value (see the format below). The script prints the link.
5. **If it is not in Machine Atlas, say so clearly**, and say where it can be found. If you nevertheless give a number from your own knowledge, mark it: "not from Machine Atlas – to my knowledge about …, check it in a steam table or with CoolProp".
6. **Answer briefly.** Give the numbers asked for, with four significant figures (179.9 °C, 2015 kJ/kg, 10.17 bar). The script's extra decimals are not accuracy. Add other numbers, formulas or variants only if they change the answer for the user, and then in one line.

## What the data covers

**Formulas.** 22 areas from thermodynamics, heat, flow, pumps and compressors to engines, steam, refrigeration, ventilation, strength of materials, machine elements, electrical engineering and control. Some formulas have a note ("Rule of thumb", "Simplified", "Approximation"). Repeat it when you use the formula, so it does not come across as an exact law.

**Concepts.** The definitions are written for the marine engineering programme. Use them with the same words and symbols, and feel free to mention the concepts under "See also" that help understanding.

**Property tables.** Saturated states only: saturation temperature and pressure, v′ and v″, h′, h″, r, s′ and s″.
- **Wet steam** (mixture): calculate yourself with the dryness fraction x, e.g. h = h′ + x · r (search `formula wet steam`).
- **Subcooled liquid**: h ≈ h′ at the liquid's temperature is a good approximation. Say that it is an approximation.
- **Superheated vapour and gas** are not in the tables. Use the calculator at maskinatlas.dk/en/property-tables/<substance>/ (the same CoolProp as the tables). If you have CoolProp in Python, calculate with the same reference state. In a sandbox environment you may install it (`pip install CoolProp`); on the user's own computer, ask first.

  ```python
  import CoolProp.CoolProp as CP
  CP.set_reference_state('R134a', 'IIR')                      # refrigerants; water uses IAPWS-95 unchanged
  h = CP.PropsSI('H', 'P', 20e5, 'T', 300 + 273.15, 'Water')  # J/kg; superheated steam at 20 bar and 300 °C
  ```

  Say in the answer that the value is calculated with CoolProp and not looked up in Machine Atlas' table.
- **Reference state.** Enthalpy and entropy depend on a chosen zero point. Water: IAPWS-95 (u = 0 and s = 0 for saturated liquid at the triple point). Refrigerants: IIR (h = 200 kJ/kg and s = 1 kJ/(kg·K) for saturated liquid at 0 °C). Differences such as Δh and r are the same in all references, but absolute h values from another log p,h diagram or another table may be offset. Do not mix references in the same calculation, and say so if the user's numbers come from another source.
- **Moist air**: `air` gives the saturation pressure of water vapour from −20 to 60 °C (over ice below 0 °C). Moisture content, relative humidity and enthalpy are calculated with the formulas in the ventilation area (`formula moist air`).

## Source format

Write the source right next to the number or the formula, so it can go with it into a report:

- Formula: Machine Atlas, formula *Pump shaft power* (pu-aksel), maskinatlas.dk/en/formulas/pumps-and-fans/#pu-aksel
- Concept: Machine Atlas, concept *Cavitation*, maskinatlas.dk/en/concepts/centrifugal-pumps/#kavitation
- Substance: Machine Atlas, property table for water/steam (CoolProp, IAPWS-95), maskinatlas.dk/en/property-tables/water/, interpolated between 175 and 180 °C

## Without Python

If you cannot run scripts, search the JSON files with the tool you have (e.g. for an id or a word). There is one formula, one concept and one table row per line, so read only the lines you need. Interpolate yourself between two neighbouring table rows, and say that you have done so. The fields:

- Formula: `id`, `o` (area), `n` (name), `eq` (the equation), `v` (symbol: [meaning, unit, example value]), `k` (explanation), `brug` (examples of use), `t` (keywords), `c` (constants), `kilde` (note).
- Concept: `id`, `kat` (category), `t` (title), `s` (symbol), `kort` (short description), `d` (definition), `f` (formula), `u` (unit), `se` (related ids).
- Substance: table rows in SI units (T in K, p in Pa, v in m³/kg, h and r in J/kg, s in J/(kg·K)).

## What you must not do

- Do not write "Machine Atlas" as the source for anything the script did not find, and do not make links the script did not give.
- Do not extrapolate outside the table's range.
- Do not mix gauge pressure and absolute pressure.
- Do not reproduce whole tables or long lists; give the numbers that are used, and the link to the rest.

The data is a snapshot from the zip file. The latest version is on maskinatlas.dk/en/ and in the GitHub repository jarvis-core-01/maskinatlas.

Source: Claus Holgersen, maskinatlas.dk/en/ai/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.en). Data: maskinatlas.dk, CC BY-SA 4.0.
