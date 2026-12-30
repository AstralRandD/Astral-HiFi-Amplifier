# W&F 35 Student Study Board - A0.4
**150 x 100 mm, one channel, provisional +/-12 V teaching platform. Not for fabrication or power-up.**

A0.4 retains the compact eight-region placement and large 0.22 ohm / 5 W emitter resistors. It adds front component values, transistor pad letters, a back-side functional circuit reference, three local ground test loops, two experimental current-measurement links, coloured test-loop models, four insulating standoff concepts and a nominal finned heatsink. The separate bench assembly concept adds a 170 x 150 mm mounting plate and three illustrative red/black/blue 4 mm supply sockets (+12 V / 0 V / -12 V). Sockets are not wired and are not PCB footprints. The rear diagram is a functional block reference, not a full schematic.

## Test loops
Red = VP; blue = VN; green = GND; amber = signal; violet = bias/current-source nodes CS, BU, BX. TPG1/2/3 are additional points on GND; actual ground routing remains undecided.
TP1 IN; TP2 C1; TP2A C2; TP3 VAS; TP4U/D driver output bases; TP5U/D output emitter nodes; TP6 OUT; TP7 FB; TP8 CS; TP8B BU; TP9 BX; TPP/TP0/TPN supply rails and 0 V. TP5U or TP5D to TP6 measures the voltage across the corresponding emitter resistor.

## Current links
JP1 (existing): CS to BU. JP2 (new): VP to VP_TAIL (R1 pad 1). JP3 (new): VN to VN_VAS (R8 pad 2).
All three must be shorted in the normal circuit. JP2/JP3 restore the original net topology when shorted; they are proposals, not validated procedures. Only change a link with power off; no high-current output jumper added.

## Verification and remaining work
KiCad 10.0.7: 57 footprints, zero tracks, zero reported DRC violations apart from 76 unconnected items. Comparison to A0.3 found only the two intentional pad-net changes listed above, plus seven new pads. This does NOT validate circuit operation or physical fit. This study board is not the 35 W amplifier build.
The small-signal BC550/BC560, BD139/BD140 drivers and TIP41C/TIP42C outputs are candidate devices; check the exact datasheet pinout before selecting parts. The output transistor collector tabs require suitable electrical insulation from a shared sink. The nominal heatsink, standoffs and sockets are illustrative VRML artwork, not selected mechanical parts; check fit, insulation, thermal resistance, resistor heating and mounting before any fabrication. The 250 ohm trimmer is from the Rev C drawing, not the selected 70 ohm SPICE trim. Validate bias, offset, stability, protection, supply, load and grounding, route, and repeat electrical and mechanical checks before use.

## Files
Open the matching .kicad_pro in KiCad 10 and then PCB Editor. Keep the models directory beside the PCB for the custom 3D views. Bench-Assembly-Concept.kicad_pcb is a separate visualization copy; do not use it for manufacture. The CSV is a pad-net reference; the PNGs are front/rear KiCad plot previews and the JPGs are actual KiCad 3D renders.
Source: ../../guide/stage12-circuit.svg and ../../vas-results.js in AstralRandD/Astral-HiFi-Amplifier.
