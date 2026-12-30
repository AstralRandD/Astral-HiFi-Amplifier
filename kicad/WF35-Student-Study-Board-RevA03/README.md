# W&F 35 student study channel — KiCad placement draft

**Revision A0.3 · one channel · assumed ±12 V bench supply**

This folder contains a native KiCad PCB placement and net-assignment draft based on Astral's experimental Rev C schematic and SPICE source. It is a reviewable start for the student study board. The PCB has **no copper tracks yet** and is **not a fabrication or power-up file**.


## Revision A0.3 - compact educational placement

150 x 100 mm outline (36% less area than A0.2), four 3.2 mm non-plated M3 mounting holes, eight functional regions and clearly named test points. Q9 and Q10 are rotated along the right-hand 100 mm edge for a proposed external heatsink. The two 5 W emitter resistors are positioned inboard, separated from the transistor envelopes. All 48 original footprint types and pad/net assignments are preserved; positions are revised. The PCB remains unrouted.

KiCad 10.0.7 DRC: zero reported placement/clearance violations and 71 unconnected items. This fixes the previous R9/Q9 and R10/Q10 overlap and the JP1/R4 clearance issue. DRC does not validate physical heatsink fit, mounting insulation, resistor heat dissipation, or circuit performance. Check actual packages and thermal requirements, route, then validate electrically before fabrication or power-up.

Open the .kicad_pro file in KiCad 10 and open PCB Editor. The PNG is a KiCad plot, not a manufactured board.

## Design intent

- One through-hole channel arranged left to right: input pair → VAS and bias → drivers → output pair.
- 150 mm × 100 mm outline, with output transistors along the heatsink edge.
- Test loops on the numbered Rev C nodes, plus supply rails, 0 V, both driver bases and both output emitter nodes.
- A removable two-pin jumper between the current-source output and the bias feed. Remove the jumper and insert an ammeter in series to study current into the bias feed.
- External 8 Ω dummy load connector; the load is not fitted to the PCB.

## Tentative physical parts

| Ref | Proposed part | Package |
| --- | --- | --- |
| Q1, Q2, Q5, Q6 | BC560C PNP | TO-92 |
| Q3, Q4 | BC550C NPN | TO-92 |
| Q7, Q8 | BD139 / BD140 driver pair | TO-126 |
| Q9, Q10 | TIP41C / TIP42C output pair | TO-220 |
| R9, R10 | 0.22 Ω, 5 W emitter resistors | axial power resistor, 27.94 mm pitch |
| RV1 | 250 Ω multiturn trimmer | Bourns 3296W footprint |

The transistor choices are tentative and need a component-level simulation and thermal check. The TIP41C/TIP42C tab is the collector, so the output devices need electrically isolated mounting on a shared heatsink, or separate heatsinks. Check the exact manufacturer's package drawing before ordering or fitting parts.

## Source difference to resolve in teaching material

The Rev C drawing labels RV1 as **250 Ω** and says its wiper is strapped to the VAS end. The recorded SPICE study uses a selected **70 Ω** trim value. This board draft follows the drawing with a physical 250 Ω trimmer and exposes the bias nodes for measurement; it does not claim that the trim range has been validated at ±12 V.

## Test points

TP1 = IN; TP2 = C1; TP2A = C2; TP3 = VAS; TP4U / TP4D = BOUTU / BOUTD; TP5U / TP5D = EOU / EOD; TP6 = OUT; TP7 = FB; TP8 / TP8B = CS / BU; TP9 = BX; TPP / TP0 / TPN = +12 V / 0 V / −12 V. TP5U and TP6 are the ends of REU; TP5D and TP6 are the ends of RED.

## Before routing or powering

1. Confirm the actual transistor manufacturer and pinout, especially the TO-126 drivers and TO-92 small-signal parts.
2. Simulate the physical candidate parts at ±12 V, including the 250 Ω trimmer range, startup, output offset, quiescent current and the 8 Ω load.
3. Set the heatsink, resistor wattages, board copper widths and a current-limited bench bring-up range from those results.
4. Review the local bypassing values, decide which protection the teaching board needs, then route the board and run KiCad ERC/DRC before fabrication.

The source circuit is labelled **“Generic transistors · No protection or self-heating model · For simulation only.”** This draft is deliberately labelled a student study board and must not be treated as a validated amplifier.

## Files

- `WF35-Student-Study-Board-RevA03.kicad_pcb` — editable KiCad board placement/net draft.
- `WF35-Student-Study-Board-RevA03.kicad_pro` — KiCad project settings.
- `WF35-Student-Study-Board-RevA03-netlist.csv` — assigned nets by footprint pad.
- `layout-preview.png` and `layout-preview.svg` — top-view layout preview.

Source: [`guide/stage12-circuit.svg`](../../guide/stage12-circuit.svg) and [`vas-results.js`](../../vas-results.js) in this repository. Device package references: [onsemi BC550/BC560 datasheets](https://www.onsemi.com/download/data-sheet/pdf/bc550-d.pdf), [ST BD139/BD140 datasheet](https://www.st.com/resource/en/datasheet/bd139.pdf), and [ST TIP41C/TIP42C datasheet](https://www.st.com/resource/en/datasheet/tip41c.pdf).




