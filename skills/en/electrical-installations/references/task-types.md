# Types of problem: approach and pitfalls

Find your type and follow the steps. `el.py eksempel <command>` gives a file to adapt, and `el.py felter <command>` shows all fields.

**Answer what is asked before what you discover yourself.** If you are asked to size a cable by its current-carrying capacity, give that cross-section as the answer. If fault protection or voltage drop needs a larger one, add it afterwards as a recommendation with numbers, and mention an RCD as a way out.

## Load

Command `last`. Add currents with their angles, not as plain numbers. Include the efficiency when the shaft power (P2) is given, but not for the power consumed (P1). The diversity factor applies to the single load or to the sum, as the problem says. Single-phase loads are spread over the phases (`"fase": "L2"` or `"fordelt": true`), and the most loaded phase decides. A connection between two phases is calculated at 400 V (`"mellem": "L1-L2"`); two phases and neutral are two single-phase loads.

If the table has collapsed into lines, check which number is cos φ and which is the diversity factor. Use the most reasonable reading and state it.

## Short circuit through a network

Command `net`. Write the parts in order: grid, transformer, board, cable, board.

- The grid on the high-voltage side is converted directly to low voltage by using U_n = 400 V in Z = c·U_n²/S_k. The transformer ratio is then included.
- If the transformer's rated secondary voltage is 410, 415 or 420 V, use it in Z_T (`U2`), but calculate the currents at 400 V when the problem says nominal voltage.
- Older problems write e_k and e_r for u_kr and u_Rr.
- If currents are given instead of powers, use them with their own angles.
- Cable cabinet without data: `"net": {"kabelskab": 50}` with the rated current of the service fuse.
- "The smallest short-circuit current" is the smallest of the single-phase, two-phase and phase-PE currents. The script says which. If single-, two- and three-phase currents are asked for without min or max, give the value used for sizing and write the other beside it.
- If the impedances are given directly, enter them as a part: `{"impedans": "T1", "Z_mohm": 14, "vinkel": 78}`.
- A final circuit in a dwelling continues from the board with 2·l·1.5·r.

## Cable with fuse

Command `kabel` with `"type": "gG"`.

1. I_B, then the smallest I_n ≥ I_B in the standard series. Only take a larger one if the start or the problem requires it ("at most 80 % loaded" is entered as `mindst`). With a motor, enter `I_start` and `t_start`; the script then goes up until the fuse holds.
   Fuse, contactor and overload relay together: enter the relay setting as `I_termo`. The cable then follows the relay, and the fuse only gives short-circuit and fault protection.
2. One stretch for each place along the route. Remember stretches mentioned only in passing: through a foundation, down the wall, the other room.
3. Shared stretches count all circuits; after a branch the cable counts alone.
4. Short circuit: melting time at I_k,min at the end of the cable against t = (k·S/I)². If PE has another cross-section or metal, check both phase and PE.
5. Fault protection: the same melting time against 5 s or 0.4 s.

**When only fuse and cable are given** ("is the cable protected against short circuits?"), use `beskyttet`. If the current is given at the end of the cable, enter it as `Ik_ende_kA`; if it is given at the board, enter it in `fra` together with the length. Check both phase and PE. If the cable is protected against overload and the breaking capacity is sufficient, it is normally protected against short circuits too. Show it anyway. If the cable is not protected against overload (the fuse is larger than I_z), it is crucial that the smallest short-circuit current disconnects in time.

**Several currents, "which is worst?"** Compare I²t at each current. At low currents I²·t_melt is large because the time is long. At high currents I²t is almost constant. The smallest current is therefore usually worst for the cable, and the largest for the peak current.

## Cable with MCB

Command `mcb` for the choice alone and `kabel` with `"type": "MCB"` when the cable is included. The choice has four requirements at once: I_n ≥ I_B, characteristic by inrush current, breaking capacity (I_cn for ordinary persons, I_cu for industry) and tripping at I_k,min.

- "How large must I_k,min be?" is the upper tripping limit times I_n.
- If the characteristic does not fit I_k,min, try B instead of C, a larger cross-section or an RCD. `kabel` lists the smallest solutions under "Udveje".
- Say why the characteristic fits: the inrush current must be below the lower tripping limit, and the starting current below the shortest tripping time.
- A cooker on two phases and neutral: 16 A, 3- or 4-pole, each phase carrying its own plate.
- The longest and shortest tripping time at a current are read on both sides of the band: `kurve mcb In=16 kar=C I=50`.
- Warm surroundings and several breakers side by side lower the current an MCB can carry: the fields `temp` and `antal_ved_siden_af` in `mcb`. The manufacturer's table is more precise (`soeg derating temperature S200`).
- Short circuit: I²t at I_k3,max against (k·S)².

## Moulded-case breaker (MCCB)

Command `kabel` with `"type": "MCCB"`, or `udloeser` when the cable is given.

1. Frame and relay: I_n ≥ I_B and I_cu ≥ I_k3,max at 415 V.
2. L = I_B/I_n rounded up. I_1 = L·I_n. L may be raised to the cable's capacity to make use of it.
3. The cable is sized by I_1.
4. I_k,min at the end of the cable gives the upper limit for S or I, the starting current the lower.
5. Use S with a short time when there is a device downstream that must trip first. Use I when it is the last one.
6. Short circuit: I²t at I_k3,max. For an S release with delay t: I_k3²·t (enter `t2`).

There are nearly always several correct settings. State the window and choose a step in it.

## Motor with manual motor starter

`"type": "MMS"`. Set it to the rated current, and check breaking capacity, starting current (≤ 0.8·I_i) and I_k,min (≥ 1.2·I_i). The cable follows the setting. I_i is high, so I_k,min often needs a larger cable than the current does; otherwise an RCD must give the fault protection.

A complete motor installation consists of:

1. Motor starter: a range that covers the rated current, I_cs ≥ I_k3,max and a trip class that survives the starting time (class 10 for a normal start).
2. Contactor by AC-3 at 400 V, chosen from the manufacturer's table for that starter (coordination type 2 if it must be usable after a short circuit).
3. Fixed cable from the board, one stretch per place. If the motor cables are grouped, enter the cross-sections of the others in `andre_S`.
4. Maintenance switch at the motor: AC-23 or AC-3 ≥ the rated current, and lockable.
5. Flexible connection (H07RN-F): `"isolering": "GUMMI"`. It has its own current table and k_t from 60 °C, so it is often one step larger than the fixed cable.

The single-line diagram shows in order: busbar, motor starter, contactor, cable with type, length and cross-section, maintenance switch, flexible connection and motor, each with designation and data. For a whole installation: the supply at the top with I_k,max and I_k,min, then each board with I_B and short-circuit currents, and beside each outgoing circuit the type and setting of the device, the cable and the load. State the earthing system too.

## Parallel cables

Command `parallel`.

- Equal cables with a fuse each: the current is shared equally, and I_n of each fuse must be below I_z of each cable. Remember the grouping of the cables themselves.
- Unequal cables (length, cross-section or metal): the current divides inversely to the impedance. Check each cable on its own.
- Fault at the end: the current is shared by all fuses, so each sees a fraction and is slower.
- Fault midway on one cable: it is also fed backwards through the others. When the first fuse has blown, the rest of the current takes the long way. The worst place is just after the fuse: the phase path is Z_W/(n − 1) + Z_W, but the return path is short, because the cable's own neutral and PE are intact. Each of the other fuses only gets 1/(n − 1) of the current, and that is the one to check the melting time at.
- Two cables: protection at the supply end can be enough if the smallest current disconnects. Three or more: normally protection at both ends.
- If all are behind one breaker, treat them as one cable with n·I_z and Z/n (`kabel` with `"n"`). There is no feeding backwards, as all are disconnected together. `parallel` with `"faelles": true` finds the smallest current through the breaker, also for a fault midway.
- Mention the drawback: if one fuse blows unnoticed, the others are overloaded.

## Fault protection

- **TN** (`tn`): calculate I_ef,min at the farthest exposed part, and compare with the current that disconnects in the required time. First consider whether it is a final or a distribution circuit.
- With an RCD the requirement is nearly always met in TN. State 5·I_ΔN against I_ef,min.
- **TT** (`tt`): R_A,max = 50 V/I_ΔN. A fuse can normally not be used.
- **IT** (`it`): the first fault gives R_A and a capacitive current: the neutral counts in the capacitance when it is distributed. The second fault is calculated per circuit with twice the circuit's own loop.
- An **RCBO** is an MCB and an RCD in one. Choose it with `mcb` (I_n, characteristic, breaking capacity at the largest phase-neutral current) and `tt` or `tn` (30 mA). Outside industry it needs I_cn and must switch the neutral.
- **Marinas (part 7-709):** each socket outlet for a boat has its own overcurrent protection and its own RCD of at most 30 mA switching all poles, and there are at most four socket outlets in one pedestal. Look the other special locations up in part 7.
- "How can it have fault protection?" Give more than one answer: overcurrent device, RCD, class II, electrical separation.
- **The first board in a TT system** cannot be protected by the fuse in the cable cabinet, as the fault current through the soil is too small. It is either built as class II, or it gets an RCD (type S if there are RCDs after it) in an incoming section that is itself double-insulated up to the RCD.
- **"Describe the fault protection of the board":** the measure is automatic disconnection of supply (411). State the earthing system, that the board's exposed parts are connected to PE and main bonding, which device disconnects, I_ef,min against its tripping current, the time and the requirement (5 s for a distribution circuit in TN). If the board is class II, it is double insulation instead.

## Fuse curves and catalogues

- `kurve sikring In=100 fabrikat=Siemens str=2 I=1000 t=0.4 Ik_kA=10` gives melting time, current for a time, peak current and I²t.
- The melting energy at a given current is I²·t_melt from the curve. Below about 10 ms use the value of the bar chart.
- Without current limiting the peak current is κ·√2·I_k (`stoedstroem`).
- Power loss, temperature rise, sizes, order numbers: `soeg` with the English term (`power loss`, `rated power dissipation`).
- If the problem names a manufacturer, use it. Otherwise say which one you used. D01 and D02 are only available as Siemens in the curves.
- The I²t of motor starters is rarely in the printed catalogue. Use the manufacturer's curve program, or state it as a missing reading and argue with 435.1.

## Selectivity

Command `selektivitet`. The curves must not cross: a large fuse below a breaker with nearly the same setting is never selective. gG over gG: 1.6:1. gG over MCB or MCCB: melting energy·0.8 against the breaker's I²t at I_k3,max, or the manufacturer's table. MCB over MCB: only certain up to the lower tripping limit of the upstream one (3·I_n for B, 5·I_n for C), so for short circuits the answer is nearly always "partial"; the manufacturer's table may give more. MCCB over MCCB: a difference in I_1, at least 0.1 s between the S times, and I switched off at the top. Conclude with total, partial (up to which current) or none.

## Main breaker for transformer and board

The breaker sits after the transformer and protects it and the main cable against overload ("looking backwards"). A short circuit on the main cable itself is cleared by the protection on the 10 kV side.

1. I_rT = S/(√3·U). If there is spare capacity for the future, use the load current instead, as the problem says.
2. I_cu ≥ I_k3,max at the transformer terminals. Above 1600 A an open power circuit-breaker is used.
3. L is set so that I_1 is at most I_rT and at most the capacity of the cable. Here you round **down**.
4. S with a delay and I switched off, so the outgoing devices can trip first. The breaker's I_cw must then exceed I_k3,max.

## Transformer and power factor correction

- `kompensering` with `batteri_kvar` finds the number of capacitor units and the current afterwards.
- Smallest transformer: S = √3·U·I_B/(largest degree of loading) (`trafo` with `I_A` and `belastning_maks`).
- Rated current I = S/(√3·U). Overload and losses grow with the current squared.
- Correction (`kompensering`) lowers the current in the cable *before* the capacitor. Settings and perhaps cross-sections can be reduced. Remember resonance with harmonics.

## 10 kV

Command `hsp`. Draw the route from busbar to transformer. First calculate the short-circuit currents at the substation, then the relays from the outside in, then the transformer, and finally earth fault and earthing. State for each current whether it is seen from the primary or the secondary side.

**Ring with an open point:**

- The open point is normally placed so the two radials are loaded about equally. But it can be moved, so every cable and relay must cope with the whole ring from one side: I_B = ΣS/(√3·U).
- The largest short-circuit current is the short way, or both ways in parallel while the ring is closed during switching (`ring_sluttet`). The smallest is all the way round the ring.
- The two line relays are set alike. I> lies between I_B and the capacity of the cable, t> is shorter than the relay upstream, I>> ≤ 0.75·I_k2,min for the whole ring, and t>> is 0.2 s shorter than upstream and short enough for the cable's screen.

**10 kV cable:** the capacity comes from the manufacturer's data sheet at its own conditions (often 15 °C soil, 0.7 m depth and 1 K·m/W). Correct it with the manufacturer's factors for temperature, depth, thermal resistivity of the soil and several cables together (`soeg korrektionsfaktor jord` in the cable catalogue). The tables B.52.x apply to low voltage only. If the factors are missing, calculate the temperature with √((90 − Θ)/(90 − Θ_ref)), and mark the rest as an estimate.

**Several substations on one cable:** voltage drop and current are calculated with each substation's distance from the main substation (`hspfald`). cos φ is often in the text.

## Theory questions

Answer briefly, concretely and with reasons. Use the technical term from the question in the answer. If it says "why", "advantages and drawbacks" or "which", count that you have answered every part. Refer to the clause of the standard when you have looked it up.
