# WF5 Junior A0.8 — traditional circuit diagram

**Presentation-only revision, 31 December 2026. Not for fabrication or power-up.**

The same circuit and same 150 × 100 mm routed PCB are presented as a conventional A3 landscape circuit diagram. The main supply rails, differential pair, VAS and compensation capacitor, current source, VBE multiplier, complementary drivers/output devices, emitter resistors and feedback loop are connected with real KiCad wires. The nineteen test points and supply/sensor connections retain their named nets in the auxiliary strip. Q4 is remote and R13 is an external dummy load.

Verification against the original A0.8 project using KiCad 10.0.7:

- Exact equality of all 104 named reference/pin/net records.
- Exact equality of 59 reference/value/footprint/schematic UUID records; all original symbol and pin UUIDs retained.
- PCB file is byte-for-byte identical to the original A0.8.
- ERC: zero violations under the existing project rule settings.
- DRC with schematic parity: zero violations, zero unconnected items, zero schematic parity issues.
- The original legacy test-point reference annotation warning remains during XML export. No reference renumbering was performed.

The monochrome A3 PDF is exported directly from the native KiCad schematic. The ZIP contains the full project, PCB, models, schematic, simulation files and updated verification reports. Extract and open WF5-Junior-RevA08.kicad_pro in KiCad 10. The original teaching-block diagram is retained separately in the original A0.8 package.

These checks establish connectivity equivalence, not validated hardware behaviour. Remote-sensor open/short fault protection, thermal/mechanical review and prototype validation are still outstanding. Do not fabricate, assemble or energise this development board.
