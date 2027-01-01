# WF5 Junior — A0.10 B02 engineering review
**1 January 2027 — DEVELOPMENT ONLY. NO FABRICATION OR POWER-UP.**

A0.9 remains the unmodified amplifier baseline. B02 explores an independently sensed latching bias guard. It is not a qualified safety circuit. The proposed separate protection region is optional-population only for a future approved, current-limited educational study; unrestricted operation requires validated protection.

## Architecture
R9 and R10 (0.22 ohm) are measured separately by gain-10 differential stages (OPA2197 candidate). The LM393B candidate open-collector outputs form a dual threshold; a nominal 131.6 mV reference corresponds to 59.8 mA in each emitter resistor. Q11/Q12 latch the fault; Q13–Q15 drive a BSS138 candidate MOSFET shunt across BU–VAS. D1–D4 provide a provisional passive ceiling. This is bias supervision, not full overcurrent or loudspeaker DC protection.

## Evidence (generic SPICE models only)
36 fault/temperature/signal cases and 15 startup cases were recorded. At 27 C with 1 kHz, 0.35 V peak input into 8 ohm, the model gives 4.787 W, 0.0227% harmonic THD (2–10), and approximately 31.9 mA peak simultaneous current in normal operation. At 27 C with no signal, simulated Q4 collector/base/emitter opens peak near 336/329/339 mA before the latch reduces final simultaneous current to below 0.13 mA. With audio, residual simultaneous current can reach 109–129 mA after latching. Worst studied fault peak: 660 mA. Hot output/cold sensor can falsely trip. Positive-first startup with no fault produces roughly 10.06 V peak output and a false latch; negative-first also falsely latches. The normal fault runs start from an explicitly initialised operating state; startup runs do not. IC envelopes and diode/MOSFET models are generic, not vendor-validated; actual off-rail behaviour is unmodelled. Neither a 60 mA detector threshold nor latching guarantees a 60 mA transient limit, muting, or protection against damage.

## Design status
The standalone native KiCad schematic has zero ERC violations; it uses a virtual J5 interface and provisional parts. ERC is not functional or safety qualification. The 150 × 135 mm mechanical board reserve preserves the A0.9 core and adds an empty protection area. No protection footprint placement or routing has been completed; no Gerbers are issued. Do not manufacture this study.

## Required before release
Develop and validate rail supervision/arming and reset, independent drive disable and/or suitably rated rail isolation, loudspeaker DC protection, actual semiconductor models and SOA/fault energy, resistor/reference tolerance and temperatures, guard component fault modes, power-up/down and asymmetric rail behaviour, and an approved current-limited physical commissioning plan. Then integrate the protection sheet and route/check a released board and issue reconciled full books and acceptance limits. No physical measurements have yet been made. The three supplements are review additions; existing complete books retain their base edition numbers.

## Evidence
- [Candidate deck](a010-candidate.cir), [fault results](candidate-results.csv), [startup results](startup-results.csv)
- [Review schematic](WF5-Junior-A010-Protection-Review.kicad_sch), [provisional BOM](provisional-bom.csv), [ERC](protection-erc.json), [pin map](protection-pin-map.csv)
- [Mechanical reserve](WF5-Junior-A010-Reserve-Review.kicad_pcb)
- [Volume I](volume-theory-supplement.html), [Volume II](volume-student-supplement.html), [Volume III](volume-construction-supplement.html)
- Candidate documentation: [OPA2197](https://www.ti.com/product/OPA2197), [LM393B](https://www.ti.com/product/LM393B), [LM4040](https://www.ti.com/product/LM4040), [BSS138](https://www.diodes.com/part/view/BSS138).
