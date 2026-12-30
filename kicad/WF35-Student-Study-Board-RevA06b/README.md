# W&F 35 Student Study Board - A0.6b routing review
**150 x 100 mm, one channel, +/-12 V, two copper layers. DO NOT FABRICATE OR ENERGISE THIS DRAFT.**

A0.6b is a silkscreen-only refinement of the fully connected A0.6 layout draft following A0.5 generic-model feasibility checks. A0.4 remains unchanged. All 57 footprints and pad-net assignments are identical to A0.4; only R1 and R8 nominal values changed. All three removable jumpers are required to restore the normal circuit. No connection to an actual load or power supply is authorised by these design files.

## A0.6b silk refinement

Shared, aligned box boundaries replace offset individual outlines. All eight teaching regions are retained; JP1, RV1, Q9/Q10 and region titles were tidied for clearance. Copper, pad positions, net assignments, and through-vias were compared and are identical to A0.6. KiCad DRC again reports zero violations and zero unconnected items. This is not the A0.7 electrical review.

## A0.5 simulation findings

The existing 35 W model was adapted to +/-12 V using ngspice and the full discrete current-source, VBE multiplier, driver and push-pull output model. The original 15k tail (R1), 270 ohm VAS emitter (R8) and 70 ohm trim give approximately +9.77 V DC at OUT under an ideal 8 ohm load: unacceptable, about 1.22 A DC through the load. Do not power the original student placement. Changing R1 to 10k and R8 to 120 ohms gives a plausible working point in the generic model, with a 70 ohm trim at 27 C.

| Metric | Model result |
|---|---:|
| DC output (27 C) | +18.5 mV |
| Upper/lower emitter currents | 36.85 / 34.53 mA |
| Bias feed | about 9.09 mA |
| Gain (1 kHz, 0.1 V peak) | 25.02 V/V |
| 0.30 V peak input | 3.518 W AC into 8 ohms, 0.019% harmonic THD |
| 0.35 V peak input | 4.787 W AC into 8 ohms, 0.023% harmonic THD |
| 0.40 V peak input | 5.999 W AC, 3.01% harmonic THD, clipping |

These are numerical results for GENERIC simplified BJTs, not real measured or guaranteed performance. No manufacturer-specific BC550C/BC560C, BD139/BD140 or TIP41C/TIP42C models were available in the working environment; do not infer suitability from generic simulation. Temperature sweep shows substantial DC drift (+151 mV at 0 C, -240 mV at 70 C). With bias transistor held at 27 C and drivers and outputs heated to 70 C, output emitter currents exceed 240 mA each. This is an important thermal warning, not an acceptable operating design. Thermal tracking, compensation and bias fail-safe behavior must be reworked and validated with real models before manufacture. Supply-current limiting, output DC protection and locally placed decoupling near the output pair are still outstanding. No claim of frequency stability or output transistor SOA validation is made.

The SPICE deck and two raw CSV sweeps are included. The source topology is the public project Rev C drawing and experiment 02D current-source model (vas-results.js). The simulation assumes ideal rail and input sources, ideal link shorts, 8 ohm purely resistive load, no parasitic layout impedances and no self-heating model; separate device temperatures approximate a tracking failure, not a thermal time history.

## A0.6 routing

- Two copper layers (no ground plane yet).
- 514 track segments, seven through-vias (0.9 mm diameter / 0.4 mm drill).
- Widths 0.30/0.40/0.50 mm signal/branch paths and 1.0/1.2 mm principal output/rail/return paths.
- The main VP rail follows the perimeter on B.Cu; a dedicated 1.2 mm load-return path runs from J3.2 to J2.2 on B.Cu. The remaining ground branches are explicit tracks. This is not yet a validated star-ground topology or optimised return-current structure.
- Front functional silk, component values, test loop colours, transistor pad letters and rear reference retained. The heatsink and standoffs are render-only concepts, not tested mechanical parts.

**KiCad 10.0.7 DRC:** 0 violations and 0 unconnected items. Net assignment comparison against A0.4 found zero pad-net changes. These checks establish geometric connectivity only; they do not establish safe electrical operation, distortion, component ratings, thermal suitability, or stability. The routed draft must undergo A0.7 electrical and mechanical review before fabrication. Verify actual ordered transistor physical lead order, insulation on collector tabs, heat-sinking, safety protection, return currents, track resistance, loop areas, local bypass, feedback stability, and revised bias design. No fabrication outputs supplied.

## Opening the files

Extract the entire ZIP; preserve the models folder beside the PCB. Open WF35-Student-Study-Board-RevA06b.kicad_pro in KiCad 10, then PCB Editor. Toggle F.Cu/B.Cu to inspect the layers or open 3D Viewer. Front, rear and combined layer plots and 3D render are provided. The A0.4 bench plate and supply sockets remain a separate earlier mechanical concept. They are not included as electrical components in this routing draft.

- WF35-A05-feasibility.cir: nominal generic BJT model, open in ngspice.
- dc-sweep.csv/ac-sweep.csv: numerical raw results.
- WF35-Student-Study-Board-RevA06b-netlist.csv: pad mapping.
- drc.json: KiCad design-rule report.
- routing-preview.png, front-copper.png, rear-copper.png, 3d-preview.jpg: rendered views.

