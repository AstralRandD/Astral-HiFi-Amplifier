# WF5 Junior – Rev A0.9 black pluggable connector review
**150 × 100 mm, ±12 V study amplifier, nominal 5 W target into 8 Ω. NOT FOR FABRICATION OR POWER-UP.**

This optional A0.9 revision retains the traditional A0.8 schematic, teaching regions and test points. J1 (input), J2 (split-rail supply) and J3 (load) use vertical 5.08 mm Phoenix Contact MSTBVA pluggable terminal headers with removable black screw-terminal plugs. The seven original pin centres and electrical nets remain. The through-hole drill increases from 1.3 to 1.4 mm; pad shapes/courtyards follow the stock KiCad header footprint. One negative-rail trace near J3 is jogged locally to meet clearance.

## Provisional connector BOM delta

| Part | Function | Qty | Manufacturer part |
|---|---|---:|---|
| J1, J3 | Black 2-way vertical PCB header | 2 | [1740893](https://www.phoenixcontact.com/gb/products/1740893) |
| J2 | Black 3-way vertical PCB header | 1 | [1746842](https://www.phoenixcontact.com/gb/products/1746842) |
| J1, J3 mates | Black 2-way screw plug | 2 | [1758856](https://www.phoenixcontact.com/gb/products/1758856) |
| J2 mate | Black 3-way screw plug | 1 | [1759509](https://www.phoenixcontact.com/gb/products/1759509) |

Candidate family nominal 12 A, 5.08 mm pitch; confirm exact device ratings and temperature derating. Do not connect/disconnect energized. J1 and J3 must be differentiated by suitable coding or keying before hardware use to avoid swapping input and output. J4 (remote bias sensor) remains a solder-wire connection.

## Review status
- Open WF5-Junior-RevA09.kicad_pro with KiCad 10. The traditional native schematic and PDF are included.
- Exported schematic netlist: 104 named pin connections, identical to the traditional A0.8 netlist.
- KiCad 10.0.7 DRC: zero violations, zero unconnected items, zero schematic-parity issues under existing project rules. ERC: zero violations under existing project rules. See included JSON reports.
- The 3D preview uses stock KiCad header geometry recoloured black, plus an illustrative custom mating plug model, NOT a vendor-certified mated assembly. Exact plug envelope, wire access, coding, markings and clearance with neighbouring parts require physical/datasheet validation.
- Prior circuit simulations and thermal studies are historical and are not hardware validation. Protection and thermal validation remain outstanding. The A0.8 construction-manual BOM is not superseded by this review; the connector delta above applies only to A0.9.

---

Historical A0.8 notes (not current instructions):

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

