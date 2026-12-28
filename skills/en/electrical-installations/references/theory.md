# Theory and rules in plain words

For questions that need no calculation. References are to the DS/HD 60364 series (the Danish edition of IEC/HD 60364) unless stated otherwise. This is a memory aid, not the standard: before quoting, look the clause up in the current edition (`soeg`, if there are catalogues on the machine) and state the edition. If you are not sure of a clause number, give the rule without it.

Always answer *why* when asked about a rule. Give both halves when there are two: requirement and exception, advantage and drawback.

## Protection against electric shock (part 4-41)

- **Principle:** hazardous live parts must not be accessible, and accessible parts must not be hazardous live, neither in normal use nor with a single fault. That takes basic protection (normal use) and fault protection (with a fault), or one enhanced measure that gives both.
- **Basic protection:** insulation that can only be removed by destroying it, or enclosures and barriers of at least IP2X/IPXXB. Accessible horizontal top surfaces: at least IP4X/IPXXD.
- **Four permitted measures:** automatic disconnection of supply (411), double or reinforced insulation (412), electrical separation for one item of equipment (413) and extra-low voltage, SELV/PELV (414).
- **Automatic disconnection** consists of protective earthing, equipotential bonding and disconnection in time. The condition in TN is Z_s·I_a ≤ U_0.
- **Times at 230 V to earth:** TN 0.4 s and TT 0.2 s for final circuits up to 63 A with socket outlets or up to 32 A with fixed equipment. Otherwise 5 s in TN and 1 s in TT.
- **Touch voltage:** the limit is 50 V AC and 120 V DC. It is lower in special locations (bathrooms, livestock).
- **Additional protection (415):** an RCD of at most 30 mA or supplementary bonding. An RCD must not be the only protection.
- **30 mA requirement:** socket outlets up to 32 A for general use and mobile equipment outdoors up to 32 A. Section 35 of the Danish installation order has the national rule.
- **SELV** is separated from everything else and not earthed. **PELV** is the same with one conductor earthed. **FELV** is low voltage for functional reasons without safe separation; it does not count as protection. The source is typically a safety transformer to EN 61558-2-6.
- **Class I** has a protective conductor, **class II** double or reinforced insulation (square within a square), **class III** is supplied by SELV.

## Earthing systems

| System | First letter: the source and earth | Second letter: the exposed parts | Fault protection |
|---|---|---|---|
| TN-S | earthed directly | to the source's earthed point, separate PE all the way | overcurrent device or RCD |
| TN-C | earthed directly | combined PEN | overcurrent device only; an RCD cannot be used |
| TN-C-S | earthed directly | PEN is split into PE and N, which must not be joined again | RCD only after the split |
| TT | earthed directly | own earth electrode | normally RCD: R_A·I_ΔN ≤ 50 V |
| IT | isolated or through a high impedance | earthed | the first fault does not disconnect, but must be signalled |

- A **PEN** conductor must not be interrupted and must be at least 10 mm² Cu or 16 mm² Al. In new buildings it is normally split into PE and N in the first board.
- **TT** is common where the grid company does not offer its earth. The fault current flows through the soil and is too small for a fuse.
- **IT** is used where operation must continue at the first fault (hospital, ship, process). First fault: R_A·I_d ≤ 50 V, and I_d comes from the cables' capacitance. Insulation monitoring (IMD) is required. A second fault on another phase is a short circuit and disconnects: 2·I_a·Z_s ≤ U without a neutral and ≤ U_0 with one. If the neutral is distributed, it needs overcurrent protection too, and all conductors are disconnected together.

## RCDs

- Measures the sum of the currents in all live conductors. The PE must not pass through it, and the neutral must not be connected to PE after it.
- Trips somewhere between 0.5 and 1 times I_ΔN (type A slightly wider with pulsating current).
- **Times, general type:** at most 0.3 s at I_ΔN, 0.15 s at 2·I_ΔN and 0.04 s at 5·I_ΔN. **Type S** is delayed, so it is selective.
- **Types:** AC pure alternating current (not allowed in Denmark); A also pulsating DC; F also mixed frequencies from single-phase inverters; B also smooth DC, e.g. from three-phase drives, solar inverters and chargers.
- No protection against overcurrent or against shock between phase and neutral. An RCCB needs an overcurrent device in front. An RCBO has both.
- **Selectivity between two RCDs:** the upstream one must be type S or time-delayed and have at least three times the I_ΔN.
- **Nuisance tripping:** leakage from filters and long cables. Share the circuits between several RCDs.

## Protective conductors and bonding (part 5-54)

- PE by cross-section: S up to 16 mm², 16 up to 35 mm², then S/2, or calculated: S = √(I²t)/k.
- A single PE outside the cable: at least 2.5 mm² Cu with mechanical protection and 4 mm² without.
- **Main bonding** connects extraneous conductive parts entering the building (water, gas, heating, structure, reinforcement) to the main earthing terminal. Cross-section: half the largest PE in the installation, at least 6 and at most 25 mm² Cu.
- **Supplementary bonding** between parts that can be touched at the same time: between two exposed parts at least the smaller of the two PEs; between an exposed and an extraneous part at least half the exposed part's PE.
- **Exposed conductive part:** a part of the equipment that can become live with a fault (a motor frame). **Extraneous conductive part:** not part of the installation, but can bring in a potential (a water pipe).
- PE is green/yellow, neutral is blue. PE must not be switched.

## Cables

- **PVC** withstands 70 °C in service and 160 °C in a short circuit, **XLPE** 90 and 250 °C, rubber typically 60 °C.
- **CENELEC designations** (e.g. H07V-U): H = harmonised; 03, 05, 07 = 300/300, 300/500, 450/750 V; V = PVC, R = rubber, N = neoprene; U = solid, R = stranded, K = flexible for fixed wiring, F = flexible; G = with a green/yellow conductor, X = without.
- **Danish designations:** NOIKX and NOIKLX are halogen-free installation cables with XLPE, PVIK is PVC, and AL in the name means aluminium conductors. Look the type up before answering on use and construction.
- Classes 1 and 2 are rigid conductors, 5 and 6 flexible.
- Aluminium has about 1.6 times the resistance of copper, needs suitable terminals and is normally used from 16 mm².
- **Reference methods:** A in an insulated wall, B in conduit or trunking on a wall, C directly on a wall, D in the ground, E multi-core cable in free air, F and G single-core in free air. Better cooling gives a higher current-carrying capacity.
- **The worst stretch of the route decides the size.**

## Fuses

- **gG** protects against both overload and short circuit (first letter g = full range, a = short circuit only; second letter G = general, M = motor, R = semiconductors). **aM** needs an overload relay beside it.
- A gG does not blow at 1.25·I_n and blows at 1.6·I_n within the test time (1 hour up to 63 A, 2 hours up to 160 A, 3 hours up to 400 A, then 4 hours).
- **I²t:** the pre-arcing energy heats the element until it melts. Total energy is pre-arcing plus arcing energy and rises with voltage. The total energy is what the cable and the breaker downstream are exposed to.
- **Current limiting:** at a high short-circuit current the fuse melts before the current peaks. Read the cut-off current from the curve. With a small prospective current it does not limit.
- **Selectivity between gG:** a ratio of 1.6:1 in rated current. Advantages of fuses: high breaking capacity, strong current limiting, cheap selectivity. Drawbacks: must be replaced, can leave a motor on two phases, cannot be adjusted.
- NH sizes: 000 up to about 100 A, 00 up to 160, 1 up to 250, 2 up to 400, 3 up to 630 and 4a up to 1250 A. D01 up to 16 A, D02 up to 63 A and D03 up to 100 A.

## Breakers and switchgear

- **MCBs** for household use follow EN 60898-1 (breaking capacity I_cn, ordinary persons). For industry EN 60947-2 (I_cu, I_cs).
- **I_cu** is the highest current it can break, perhaps without being usable afterwards. **I_cs** is what it can break and still be used. **I_cw** is the short-time current it can carry for e.g. 1 s, used for time selectivity. **I_cm** is the peak current it can close on.
- **Overload test currents:** MCB 1.13 and 1.45·I_n; MCCB 1.05 and 1.30·I_n.
- **Releases in an MCCB:** L long time (overload), S short delay (short circuit with selectivity), I instantaneous, G earth fault.
- A **disconnector** isolates safely but must not break load. A **switch-disconnector** breaks load current and isolates, but does not break a short circuit. A **circuit-breaker** breaks short circuits. A **contactor** is for frequent switching and needs short-circuit protection. A **fuse switch-disconnector** is a switch-disconnector with fuses.
- **Utilisation categories:** AC-1 resistive load, AC-3 squirrel-cage motor started and stopped while running, AC-4 inching and reversing. For switches AC-21 resistive, AC-22 mixed, AC-23 motor load. A is frequent and B infrequent operation.
- **Motor starter coordination:** type 1 may be damaged by a short circuit, but without danger; type 2 must be usable again (light contact welding is allowed).
- **The trip class of an overload relay** is the time at 7.2 times the setting: class 10 at most 10 s, 20 at most 20 s and 30 at most 30 s for heavy starts.

## Selectivity and back-up

- **Selective:** only the device nearest the fault trips. It is an operational requirement, not a safety requirement. Total: up to I_k,max. Partial: up to the limit I_s.
- **Means:** current (different thresholds), time (delayed S release, at least 0.1 s between steps), energy (I²t difference) and logic (zone).
- **Back-up:** a strong device upstream helps a weaker one that lacks breaking capacity. Only combinations tested by the manufacturer. Selectivity is normally lost.

## Overvoltage, fire, verification

- **SPDs:** type 1 with a lightning protection system on the building, type 2 at the origin, type 3 near sensitive equipment. U_p at most 2.5 kV at 230 V, preferably below 80 % of that. U_C at least 1.1·U_0. Total lead length preferably at most 0.5 m, as each metre adds about 1 kV. The reach is about 10 m.
- **AFDDs** detect series and parallel arcs that neither a fuse nor an RCD sees. Recommended for bedrooms and buildings with a fire risk, among others.
- **Verification (part 6):** inspect first, then test, in this order: continuity, insulation resistance, polarity, automatic disconnection (Z_s and RCD), phase sequence, function, voltage drop. Insulation resistance at 500 V DC: at least 1 MΩ up to 500 V. SELV/PELV: 250 V and 0.5 MΩ.
- **Dwellings:** an RCD of at most 30 mA, at least type A. The number of circuits and socket outlets and the position of the board are in the Danish installation order.

## Questions about orders and standards

Find the right document first, then search. `soeg` finds pages containing all the words; if there are none, try fewer words, a synonym or the Danish/English term (the Danish orders are in Danish, DS/EN IEC 61936-1 and most catalogues are in English). Read the whole page with `soeg side fil=… nr=…` before answering.

| Topic | Search in |
|---|---|
| Socket outlets, RCD rules, dwellings, boards, low-voltage cables in the ground | the Danish installation order (no. 1082) |
| Gangways, emergency exits, doors, signs, burying high-voltage cables | the order on electrical power installations (no. 1114 with amendment 811) and DS/EN IEC 61936-1 |
| Person in charge, instruction, dead working | the operation order (no. 1608) and DS/EN 50110-1 |
| Meters, service cable, current transformers, cos φ, starting currents | the Danish joint regulations (Fællesregulativet) and the grid connection guide |
| Shock, thermal effects, overcurrent, overvoltage | DS/HD 60364-4-41, -42, -43 and -443 |
| Cables, isolation and switching, earthing | DS/HD 60364-5-52, -53 and -54 |
| Verification | DS/HD 60364-6 |
| Special locations | DS/HD 60364-7: 701 bathrooms, 702 pools, 704 building sites, 705 agriculture, 708 camping, 709 marinas, 710 medical locations, 711 exhibitions, 712 solar PV, 714 outdoor lighting, 717 mobile units, 722 electric vehicles |

Answer with the requirement, the number and the reference (document, clause or section). **Always check whether a national order is stricter than the standard**, as with emergency exits from gangways; then the order's number counts. If the question is a yes or no, start with that.

## Laws and standards

- The Danish **Electrical Safety Act** is the framework. Below it are the orders on installations (no. 1082), power installations (no. 1114 with amendments) and operation (no. 1608). The standards show how the requirements can be met. An order takes precedence over a standard.
- The **joint regulations** are the grid companies' connection requirements: service cable, meter and largest starting currents.
- **Boards:** DS/EN 61439. **Machinery:** DS/EN 60204-1. **Operation:** DS/EN 50110-1. **Earthing above 1 kV:** DS/EN 50522. **Installations above 1 kV:** DS/EN IEC 61936-1.
- **Dead working, five steps:** disconnect, secure against reconnection, verify dead, earth and short-circuit, protect against adjacent live parts.
- Numbers and editions change. State the edition you looked in.
