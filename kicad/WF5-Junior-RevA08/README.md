# WF5 Junior — Rev A0.8
**Student study amplifier · nominal 5 W into 8 ohms · +/-12 V · NOT FOR FABRICATION OR POWER-UP.**

This branding-only revision adds the Astral aardvark to the front header, renames the project and updates the schematic title. The A0.7s circuit, routing and mechanical geometry are unchanged. Open WF5-Junior-RevA08.kicad_pro in KiCad 10. The A3 schematic, 3D and copper views, source mark, SPICE studies and parity check are included. See schematic-verification.md. The original A0.7s notes follow for historical context.

# W&F 35 Student Study Board - A0.7s native schematic edition
**Open the included .kicad_pro in KiCad 10, then Schematic Editor or PCB Editor.** A0.7s adds a native editable schematic, printable A3 PDF and cross-linked PCB footprint associations. No physical PCB or circuit modifications. Read schematic-verification.md for the exact checks and the retained legacy annotation warning.

The original A0.7 thermal review follows.

# W&F 35 Student Study Board - A0.7 thermal sensor review
**150 x 100 mm, two copper layers, +/-12 V, one teaching channel. NOT FOR FABRICATION OR POWER-UP.**

A0.7 relocates Q4 (VBE multiplier transistor) to the shared output heatsink. Candidate: BD139 (SOT-32 / TO-126). Its body is shown between Q9 and Q10 in the 3D mechanical concept. The Q4 sensor model depicts a nominal package, insulating interface and leads; it is not a verified footprint or installed wiring. The actual sink dimensions, electrical isolation, fastener arrangement, lead dress and tracking must be confirmed with selected parts. Q4 is intentionally not mounted to the PCB.

## Remote sensor connection

Region 04 retains R6 (2.7k), R7 (1k) and RV1 (250 ohm). Q4's former PCB footprint is replaced by J4, a three-way **solder-wire footprint with individual mechanical relief holes**. No plug is intended. Soldered connections and strain relief reduce accidental disconnection but are not electrical protection.

| J4 pad | Net | Sensor terminal |
|---|---|---|
| 1 | BU | Collector |
| 2 | BX | Base |
| 3 | VAS | Emitter |

Use the actual selected transistor's data sheet to identify terminals; J4 is deliberately in C/B/E order, not device package pin-number order. ST's BD139 sheet assigns B=1, C=2, E=3; use the correct physical orientation. Q4's electrical nodes are all distinct from the output transistor collector rails. If conductive collector tabs share a heatsink, all devices require suitable electrical isolation. This is a review note, not assembly instructions.

## Temperature tracking experiment (ngspice)

The A0.5 candidate values R1=10k and R8=120 ohms are retained. A0.7 uses separately assigned junction temperatures and an explicitly generic SENSE BJT model, NOT a manufacturer-specific BD139 model. Leads are approximated by 0.1 ohm each. Ambient 27 C, input DC zero, 8 ohm resistive load, nominal trim 70 ohm. Driver temperature is assumed to follow 25% of the output junction temperature rise. Sensor tracking is swept independently, and the mean of upper/lower emitter currents is reported (individual currents and output offset are in the CSV). This is static temperature sensitivity, NOT a dynamic self-heating model, measured result or verified tracking fraction.

| Output junction | Sensor cold at 27 C | Sensor tracks 50% of rise | Sensor tracks 100% of rise |
|---|---:|---:|---:|
| 27 C | 30.7 mA | 30.7 mA | 30.7 mA |
| 50 C | 67.1 mA | 39.0 mA | 21.6 mA |
| 70 C | 116.8 mA | 47.3 mA | 16.2 mA |
| 85 C | 165.4 mA | 54.0 mA | 13.1 mA |

At 70 C, full idealised tracking reduces the modelled mean current to 16.2 mA; partial tracking gives 47.3 mA. Note the tradeoff: too much tracking causes reduced bias and may increase crossover distortion. A heatsink sensor will not automatically follow hot output junctions instantly, nor will the drivers necessarily rise in temperature by the assumed amount.

Nominal generic-model AC run at 1 kHz, 0.35 V peak input: 4.787 W AC into 8 ohms, about 0.023% modelled harmonic THD; not a hardware prediction.

### Critical remaining fault
Opening **any** remote lead (C, B or E) in the simulation causes excessive bias and an extreme predicted standing current in the ideal unlimited supply model. The numerical magnitude is not credible real-hardware performance; it flags a potentially destructive fault. Consequently the remote sensor circuit is **NOT fail-safe**, even with soldered leads. Add and verify independent bias limiting/current protection (including open or short sensor leads, trimmer failures, startup and temperature lag) before manufacture. Do not attempt this fault experiment on live hardware. Exact device models, real thermal resistance and thermal time constants, mechanical insulation and compensation/stability, rail decoupling, offset and layout review remain outstanding.

## PCB routing verification

KiCad 10.0.7: 57 board footprints (Q4 replaced by J4), 506 segments, seven vias, zero DRC violations and zero unconnected items. The three new relief holes are unplated and electrically unconnected by design. J4 numbered pad nets exactly match Q4's previous C/B/E nets. Only BU, BX and VAS were rerouted. Comparison verified all other routed track/via geometry and remaining numbered pad nets unchanged. DRC does not validate the off-board wiring or protection.

## Files

Open the .kicad_pro in KiCad 10 and then PCB Editor. Keep models folder beside the PCB. The visual remote sensor is not a placed electrical device. The pin mapping is in the netlist CSV; A0.5 and A0.7 SPICE decks and CSVs accompany the routing draft. Thermal-sweep.csv contains detailed temperature cases; sensor-fault-sweep.csv contains idealised fault and trim sweeps. Front, rear and combined routing plots and 3D rendering are included. The prior A0.6b revision remains available.

Device reference: STMicroelectronics BD139/BD140 datasheet: https://www.st.com/resource/en/datasheet/bd139.pdf. The project source remains Rev C (guide/stage12-circuit.svg and vas-results.js), with A0.5's revised R1/R8 values. A0.7 uses generic BJT approximations only; no manufacturer model was available for validation.

