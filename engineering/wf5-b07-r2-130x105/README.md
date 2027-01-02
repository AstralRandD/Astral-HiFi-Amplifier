# WF5 Junior · B07-R2 · 130 × 105 mm

Engineering review only. Do not manufacture or power up this revision. No Gerbers are included.

Open WF5-Junior-B07-R2-130x105.kicad_pro in KiCad 10 with models/ alongside the project. Standard 3D components need the KiCad 10 model libraries. The separate illustrations use representative bodies and hardware. The stereo chassis is a packaging study, not a KiCad enclosure or a mains design.

## Changes from B07-R1

The routed 120 × 100 mm project remains separate. Its schematic is unchanged, including the original project identifiers in its symbol instance data. The board retains the same 71 footprints, orientations, values and pad assignments. 64 footprints changed position. The supply connector, fuse clips, drivers, output stage, test points and eleven teaching regions were redistributed. Aardvark and identification remain on rear silk. The measurement headers and all 19 test points remain available.

The rectangular outline is 130 × 105 mm, with mounting hole centres 5 mm from each adjacent edge on a 120 × 95 mm pattern. Coordinates in placement.csv and placement-comparison.csv are millimetres from the upper left, positive right and down. The KiCad origin of the outline is (10, 10) mm.

## Routing and checks

Two copper layers, ground pours on both sides, 281 track segments and 12 through vias including a ground stitch at C5. Tracks range from 0.35 to 2 mm. The major supply paths use 1.4 to 1.6 mm widths. The long speaker return track is 2 mm wide. Widths describe the model only. No current or temperature qualification is implied.

The automated comparison checked all pad assignments, local sizes, drill dimensions, values, library footprint identifiers and orientations. The schematic matches the R1 file by SHA-256. The inherited rules, check severities, exclusions and net settings are unchanged. Project check results and inherited ignored checks are in drc.json. To repeat in the project directory with the KiCad libraries configured, run

    kicad-cli pcb drc --all-track-errors --refill-zones --schematic-parity --format json -o repeat.json WF5-Junior-B07-R2-130x105.kicad_pcb

track-lengths.csv sums drawn segment lengths on both layers by net including branches. It excludes via barrels and filled zones. FB increased from 93.61 to 101.25 mm. Review it around Q2, together with VAS and bias routing, power and signal return sharing, rail decoupling, stability, startup and limiting behaviour. Connectivity checks alone cannot establish performance.

## Open mechanical and electrical work

The illustrative heatsink face sits 129.2 mm from the left edge. Q9 and Q10 pin rows sit at 125.7 mm. Fit and thermal transfer depend on actual packages, interface material, mounting hardware, electrical isolation and tolerances. Verify the remote Q4 assembly, sensor fault response, protection components, fuse ratings and access, plugs, probes, heat dissipation and current capacity. Project 3D parts include concepts. The stereo illustration substitutes a shared rear heatsink for the separate sink on each board. Check all assembly dimensions and wiring independently before any design release.

## Rear artwork variant

`WF5-Junior-B07-R2-130x105-logo-review.zip` preserves the original R2 schematic, PCB placement, copper, pads and project settings; only the 31 old rear logo shapes were replaced by the supplied Aardvark artwork (30 mm width, 0.15 mm raster grid in native filled silkscreen graphics), and JB 2027 was moved beneath it. `rear-logo.jpg` is a native KiCad rendering. KiCad 10.0.7 reports zero violations, unconnected items and parity issues under inherited settings (five checks ignored). The original R2 review ZIP and plots remain available as an archive. The variant is still an engineering review only; no Gerbers or manufacturing release.
