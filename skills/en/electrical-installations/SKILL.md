---
name: electrical-installations
description: Calculates and answers problems in Electrical installations (low voltage 3×400/230 V and 10 kV supply) with a finished calculation engine and the Danish calculation rules an AI otherwise forgets - the voltage factor c, warm conductor resistance 1.5·R20, the grid company's values in the cable cabinet, release tolerances. ALWAYS open it before calculating or answering anything about grid impedance, short-circuit current (Ik3,max, Ik1,min, Ief,min), cable sizing, fuses, miniature circuit-breakers (MCB), moulded-case breakers (MCCB), motor starters, RCDs, switchgear, cable data, parallel cables, fault protection in TN, TT and IT, PE conductors and bonding, voltage drop, selectivity, transformers, relays, earth faults, DS/HD 60364 or the Danish electrical authorisation exam - also when the problem looks simple, and also when tables, curves or catalogues are missing.
---

# Electrical installations

The aim is that every number can be checked, and that every conclusion holds in practice. A wrong "ok" is more dangerous than a missing answer.

Calculate with the script, not in your head. It only needs Python 3 (on Windows the command may be `python` or `py`). The paths are relative to this folder, so change to it first or write the full path.

```bash
python3 scripts/el.py                       # all commands, and which of your own look-ups are on the machine (privat/)
python3 scripts/el.py eksempel net          # JSON you can adapt to your problem
python3 scripts/el.py felter net            # all fields; a spelling mistake stops the calculation
python3 scripts/el.py net problem.json      # calculates with intermediate results, checks and assumptions
```

The rules are Danish, and so are the commands, the field names and the output (with decimal comma; in the JSON you write a decimal point). Words you meet: `trafo` transformer, `tavle` board, `kabel` cable, `straekninger` stretches of the route, `metode` installation method (`stige` ladder, `bakke` tray, `væg` wall, `loft` ceiling, `rør i mur` conduit in a wall, `jord` ground), `beskyttelse` protection, `fra` the values at the board the cable starts from, `samlet` number of circuits grouped, `laegmand` board for ordinary persons, `mangler` missing, `opslag` look-up, `IKKE OK` not ok, `UAFGJORT` undecided. Answer the user in their own language.

## Workflow

1. **Read the whole problem**, including figures, tables and footnotes. Write down every question so none is forgotten.
2. **Read [references/calculation-rules.md](references/calculation-rules.md) before calculating.** The problems rarely state their assumptions, and that is where most errors arise.
3. **Find the type of problem** in the table below, adapt the example to the numbers given, and run the command.
4. **Look up before you estimate.** The order is: the problem's own numbers, then `privat/` (tables, curves, catalogues), then open formulas, and last what you remember, marked as an estimate.
5. **Verify.** Does I_k fall towards the end of the cable? Is I_k,max greater than I_k,min? Is the unit right? Calculate at least one result with the hand formula.
6. **Answer every question** with number, unit and conclusion. State the assumptions the script lists, and where each look-up comes from.

## Which command?

| The problem asks for | Command |
|---|---|
| Grid impedance, short-circuit currents at boards, transformers and cables | `net` |
| Load current of several machines, diversity | `last` |
| Choice of fuse, MCB, MCCB or motor starter **with** cable, PE, short circuit and voltage drop (without `straekninger` it only chooses the device) | `kabel` |
| Is a given cable protected against short circuits? | `beskyttet` |
| Choice of an MCB alone, required I_k,min, heat and neighbours | `mcb` |
| Does an existing circuit have fault protection? How long may the cable be? | `tn`, `tt`, `it` |
| Setting of the L, S and I releases | `udloeser` (or `kabel` with type MCCB) |
| I²t against k²S², smallest cross-section, longest time | `adiabatisk` |
| PE conductors, main bonding, supplementary bonding | `pe` |
| Parallel cables: current sharing, fault midway, feeding backwards | `parallel` |
| Voltage drop, motor start | `fald`, `motorstart` |
| Selectivity between two devices | `selektivitet` |
| Power factor correction, losses, peak current, neutral current | `kompensering`, `tab`, `stoedstroem`, `nul` |
| 10 kV: relays, ring, transformer, earth fault, arc-suppression coil, earthing, switchgear | `hsp`, `hspfald`, `trafo` |
| Position of a board | `tyngdepunkt` |
| Melting time, I²t, cut-off current, choice of switch | `kurve sikring`, `kurve mcb`, `kurve mccb`, `kurve os` |
| Current-carrying capacity, correction factor, method, cable resistance, k value, motor starter | `opslag` |
| Rules, concepts, cable designations, equipment, orders | [references/theory.md](references/theory.md), and `soeg` in your own catalogues |

Details and pitfalls for each type are in [references/task-types.md](references/task-types.md). Read the section for your type when the problem has more than one step.

## Rules that must not be forgotten

- **c always belongs at low voltage:** 1.1 for the largest and 0.9 for the smallest short-circuit current, also when the problem does not mention it. At high voltage it is 1.1 and 1.0.
- **Largest current:** cold cables (R20), all transformers in. Used for breaking capacity and for I²t of breakers.
- **Smallest current:** warm cables (1.5·R20), one transformer, the whole loop there and back. Used for disconnection and melting time.
- **Calculate with angles.** Impedances add as complex numbers.
- **Releases have a tolerance:** I_start/0.8 ≤ setting ≤ I_k,min/1.2. For an MCB use the upper limit: 5, 10, 14 or 20·I_n for B, C, K and D.
- **Short circuit and fault protection are two checks.** The cable can be protected although disconnection is too slow, and the other way round.
- **`[UAFGJORT]` (undecided) is not a yes.** Look it up, or say that the point is not settled.
- **Enter the earthing system** (`"system": "TT"` or `"IT"`) when it is not TN. The script then does not approve fault protection that only holds in TN.
- **Never write "ok" from a guessed melting time.** Without a curve, use the upper limit of the standard (`opslag sikring`), which is on the safe side.
- **Round at the end**, and choose the next larger step for I_n, L and cross-section.

## When something is missing

If the script says `MANGLER ET OPSLAG` (a look-up is missing), everything above that line is still calculated. Do this, in this order:

1. Is the number in the problem or an appendix? Enter it in the JSON file.
2. Is there a `privat/` folder? Try `kurve`, `opslag` and `soeg`.
3. Can the user look it up? Say exactly which table, column and row.
4. If an answer is needed now, use the value you know from DS/HD 60364 or a common catalogue, and write **"estimate, check in …"** at both the number and the answers built on it. Do not leave a question empty.

If several products fit, choose one that meets the requirements, and show the requirements. Other choices can be just as right.

## What the answer should look like

Follow the format of the problem if it has one. Otherwise, for each question: formula with symbols, numbers inserted, result with unit, and "ok" or "not ok" with the requirement beside it. Use 3-4 significant figures. End with a short list of assumptions and look-ups.

If the user is learning the subject, explain why each step is there, not only what it gives.

**Safety:** The calculation is for study and design. Work on a real installation requires authorisation and checking by a competent person, and the rules in force must be looked up.
