# A0.7s schematic verification
- Native KiCad 10 schematic, one A3 sheet, 59 symbols: 57 PCB footprints and 2 off-board devices (Q4, R13).
- Exported XML netlist: 104/104 named symbol-pin connections exactly match the A0.7 pad netlist plus the three remote sensor and two external load pins.
- KiCad PCB DRC with schematic parity: 0 violations, 0 unconnected items, 0 schematic parity mismatches, under the project's existing design-rule settings.
- KiCad ERC reports 0 violations under the existing project settings. Netlist export nevertheless reports an annotation warning: the legacy teaching references (such as TP2A, TP4U, TPN) have been deliberately retained to match the original silkscreen and workbook. Do not automatically reannotate these without coordinating the PCB and teaching labels.
- PCB comparison: identical file after removing schematic association paths and the title block, ignoring whitespace. No footprint, pad, track, via, board outline or silkscreen geometry changed.
- Schematic grouping uses global named nets; the short displayed value captions are separately placed text, while the hidden symbol Value fields retain the exact existing board values for parity. If editing component values, update the captions as well.
- No new electrical or thermal validation is implied. A0.7 remains NOT FOR FABRICATION OR POWER-UP.
