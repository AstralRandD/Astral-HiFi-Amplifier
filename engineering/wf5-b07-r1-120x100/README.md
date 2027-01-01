# WF5 Junior · B07-R1 · 120 × 100 mm

Two-layer routing study for engineering review only. Do not order or energise this revision. No Gerbers are supplied.

Open WF5-Junior-B07-R1-120x100.kicad_pro in KiCad 10. Keep models/ beside the project. Standard component models, where used, require the KiCad 10 libraries. The mechanical models are illustrative.

## What changed

Starting point was the B07 placement study from AstralRandD/Astral-HiFi-Amplifier at 5fa397d444d9ffb60f0c78a38dbc84beb9649d3d. The schematic is byte-identical. All 71 footprints remain in position. The comparison covered all 140 pads including 133 with named nets and seven mechanical holes. The front retains the 11 teaching areas, 19 test points and three measurement links. The aardvark, board title, initials and branding moved to rear silk.

The trial uses 282 straight track segments, 11 through vias (0.8 mm land, 0.4 mm drill) and two GND pours. There are 10 signal vias and a GND stitch at C5. Widths include 0.35 mm signal traces, 1.4–1.6 mm main supply runs, 1.6 mm output emitter runs, a 1.8 mm main output path and a 2 mm speaker return to the supply connector. Sense and test branches are narrower. Widths describe the layout and are not verified current ratings.

## Checks and limitations

KiCad CLI 10.0.8, installed footprint libraries, original project rules and severities, no new exclusions. See drc.json for the full report including inherited ignored checks. To repeat from this directory run
```
kicad-cli pcb drc --all-track-errors --refill-zones --schematic-parity --format json -o repeat.json WF5-Junior-B07-R1-120x100.kicad_pcb
```

Connectivity, configured DRC and schematic parity passed. These checks do not establish amplifier performance. Review the long feedback return to Q2, bias and protection loops, supply decoupling, shared ground and speaker return currents for coupling, noise and stability. Check thermal rise, fuse and fault currents, Q4 attachment and sensor failure behaviour, limiting and device operating margins. Check actual plug, test clip, mounting hardware, fuse and heatsink access against physical parts. The original bias and protection design is unchanged and remains unqualified.
