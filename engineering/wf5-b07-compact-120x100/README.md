# WF5 Junior — 120 × 100 mm B07 compact placement study
1 January 2027. **Placement only. No fabrication or power-up.**
The existing 150 × 135 mm routed B07 is unchanged. This is a separate mechanical-placement investigation, not an electrical revision.
- 120 × 100 mm = 12,000 mm² vs 20,250 mm² (40.74% area reduction; width −20%, height −25.93%).
- 71 native footprints, 19 test points, 3 measurement links, 11 teaching regions, 14 candidate protection footprints and 140 pad/net assignments retained. All footprint sizes and orientations unchanged. Aardvark and JB 2027 retained.
- 0 tracks, 0 copper zones. No Gerbers. The KiCad 10 DRC reports 0 ordinary violations, 103 expected unrouted connections and 0 schematic parity issues. Body bounding-box check finds no footprint overlaps or items outside board outline.
- Q9/Q10 are at the right edge; the illustrative shared heatsink stays the same size. The Q4 sensor illustration was moved 13 mm along the sink, between the output devices. Fuse clips are included as native footprints but not rendered as physical fuses in the 3D model. Plugs, fuse removal, test-lead clearance, actual mounting, creepage/clearance, heat dissipation, routing and protection validation remain unverified. Some legends near the supply connector are close to its plug.
- Open the native .kicad_pro in KiCad 10. The schematic is the unchanged sourced B07 native schematic. Reproduction script assumes the sibling wf5-a010-b07 source directory from the repository.
