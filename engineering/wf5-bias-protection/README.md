# WF5 Junior — Designing for Failure
## Bias-sensor protection engineering review · 31 December 2026 · Development study B01

**Disposition: HOLD A0.9 fabrication.** The bias-protection architecture is promising in generic ngspice simulations. It is not yet a component-level circuit, a new board revision, or a hardware acceptance test. Do not order or energise the A0.9 board as a validated amplifier.

### 1. The failure we want to prevent

The A0.8/A0.9 circuit uses Q4, an off-board BD139 candidate on the shared heatsink, as its VBE multiplier. Its three wires terminate at J4: collector BU, base BX, emitter VAS. R6 = 2.7 kΩ, R7 = 1 kΩ and RV1 = 250 Ω set the multiplier. With Q4 at 27 °C the baseline generic model gives 2.5204 V between BU and VAS, mean standing current 30.71 mA and approximately 18.5 mV output offset. Opening any of the sensor wires removes control of the bias span. The ideal unlimited rails then give grossly excessive current, not a physically credible fault-current prediction. Shorting B to E also defeats the multiplier.

The ordinary closed-loop signal feedback cannot by itself detect shoot-through: both output transistors can carry a large current while the output voltage remains close to zero.

### 2. Independent protection concept

R9 and R10 are already 0.22 Ω emitter resistors. Sense them separately at their pads (Kelvin pickoffs):
- upper current = (V(EOU) − V(OUT))/0.22;
- lower current = (V(OUT) − V(EOD))/0.22;
- simultaneous conduction current = minimum of these two values.

At no signal both carry nearly the standing current. With normal signal into a resistive load, the smaller current is ordinarily much lower than the load current. We propose regulating that smaller current, not clamping legitimate output peak current.

**Layer A:** two differential sensing channels, minimum selector (or dual threshold detection), precision reference, independent shunt from BU to VAS. The behavioral model starts shunting at 13.2 mV (60 mA through 0.22 Ω), uses 5 A/V assumed transconductance and a 30 mA assumed maximum shunt current. These are study parameters, not approved values. The original Q4 normally remains in control. The guard diverts part of the VAS current when excessive simultaneous conduction is detected, reducing bias. It does not rely on a sensor wire or trim setting. A real implementation must establish an independent current reference and a defined fail-safe state when its own supply, sensing or driver fails.

**Layer B:** four local silicon junctions in series across BU–VAS provide a passive fast voltage ceiling while the current guard responds. The tested generic diode model is IS=0.8 nA, N=1.73, RS=0.568 Ω, CJO=4 pF, TT=4 ns. It is an exploratory model, not a selected actual diode part. The diode string changes the nominal bias slightly; trim was changed from 70 Ω in the baseline to 40 Ω for this study. Neither setting is a construction instruction. Board temperature and diode tolerances affect the ceiling.

Schematic concept (not manufacturing circuit):

    BU ----+--------- Q4 remote C
           |             (BX base)
           +-- D1-D2-D3-D4 --+
           |                 |
           +-- active shunt -+---- VAS -- Q4 remote E

    EOU -- R9 -- OUT -- R10 -- EOD
           |       |       |
           +-------+-------+---- independent differential sensing
                                  -> minimum / threshold -> shunt control

The active shunt is an ideal controlled current source in these decks. The physical current-sense channels, floating shunt driver, power sequencing and protection self-faults are still to be designed. An OPA4197-class 36 V precision rail-to-rail op amp is a candidate for the split-rail sense stage; matched resistors, common-mode error and transient recovery must be verified. The INA240 was screened out as a direct ground-referenced sense candidate because its specified minimum input common-mode voltage is −4 V, while this output can swing below that. Neither is an approved BOM item. No real component is selected for the diode string.

### 3. Recorded generic SPICE evidence

All currents below are the **smaller** of the two emitter currents (not their average). The simulations use the original generic A0.7 circuit with ±12 V ideal rails, 8 Ω resistor load, closed-loop gain nominally 25, device temperatures separately set, and no electrothermal feedback. Compare baseline and guarded results in the CSV files. These are not measured values or guaranteed limits.

| 27 °C, DC | Original | Current guard alone | Current guard + diode ceiling |
|---|---:|---:|---:|
| Normal | 29.6 mA | 29.6 mA | 31.0 mA |
| C lead open | 10.33 A* | 67.6 mA | 66.0 mA |
| B lead open | 10.70 A* | 67.6 mA | ~66.0 mA |
| E lead open | 10.70 A* | 67.6 mA | ~66.0 mA |
| B–E short | 10.19 A* | 67.4 mA | ~66 mA |
| Trim short | 73.8 mA | 60.6 mA | 48.0 mA |

*Unrealistic current from unlimited generic models; diagnostic indication of a destructive bias error only.*

For 92 DC runs of the initial active guard, protected simultaneous current was under 68 mA in the tested conditions. For 90 DC runs of the supplemental diode study (including diode-only and dual guard cases), the dual guard maximum was 67.27 mA. The sweeps included sensor leads open and pairwise shorted, trim open/short, selected temperatures, and selected supply/model-gain variations in the initial study. The diode-only circuit is insufficient on its own: at 85 °C output, 27 °C sensor and clamp, collector-lead open still gives about 656 mA steady-state in the generic model.

At nominal temperature and 1 kHz, 0.35 V peak input, the original delivers modeled 4.78683 W AC with 0.02273% harmonic THD (2–10 only); with dual guard the values are 4.78684 W and 0.02272%. That is encouraging evidence of no material change in this one idealised case, not a hardware distortion specification.

### 4. Why a DC pass is not a release pass

A switch opens the collector lead during a 1 kHz simulation. The active guard alone exhibits a transient overshoot that depends on its assumed 0.1–100 µs detector lag. At 27 °C, with 0.35 V peak signal and a 1 µs assumed lag, peak simultaneous current is about 1.26 A without the passive ceiling. With the generic diode string and the revised trim it is about 0.308 A at the same nominal condition. At 10 µs latency the corresponding values are 6.27 A and 0.335 A. Again, the large unlimited-model currents are not hardware predictions. Across the tested dual-guard transient cases the largest simultaneous current was approximately 0.658 A (85 °C outputs, 27 °C sensor and diodes, 100 µs lag).

Additional tests opened C, B and E at the positive and negative signal peaks, with 1 µs modeled lag, at output temperatures 27 and 85 °C. The largest simultaneous current in those twelve runs was about 207 mA. Switching and numerical behavior, pulse energy, actual output transistor SOA and hardware propagation lag must be assessed before defining acceptance limits.

A startup sweep with normal and selected faulted sensors also identified a **separate output transient issue**: with the modeled rails ramped asymmetrically (positive rail first), output magnitude reached around 10.16 V even in the nominal case. The proposed bias guard is not loudspeaker protection. A bench-only dummy-load prototype and a reviewed rail-sequencing/DC-output protection strategy are required; no loudspeaker should be connected during prototype qualification.

### 5. A0.9 engineering review — release gates

| Item | Outcome |
|---|---|
| Netlist | A0.8 and A0.9 published design netlists compared: 104 named pin connections each, no differences. |
| KiCad checks | Fresh ERC 0; DRC 0; unconnected 0; schematic parity 0, KiCad 10.0.7 on A0.9 source. Existing ERC has 4 ignored check types and DRC 5; review them, especially footprint/filter/model checks. |
| Architecture | Q4 remote sensor open/short is a known defect. Independent dual guard concept works in tested generic DC and audio runs, but transient/SOA and real implementation remain open. |
| Actual protection circuit | Specify sense amplifier resistor ratios and reference/error budgets; select fast shunt actuator and diode devices; evaluate response, common mode, saturation/recovery, driver fail state and self-faults. No new PCB routing yet. |
| Output and drivers | Existing Q9/Q10 TIP41C/TIP42C and Q7/Q8 BD139/BD140 are candidates only. Confirm exact selected manufacturer, pinout, SOA at hot case and pulse duration, gain, drive, dissipation and genuine parts. |
| Thermal/mechanical | Confirm shared heatsink thermal resistance, sensor contact and lag, collector-tab isolation, fastener/pad stack, wire strain relief and clearances. |
| Power and grounding | Verify rail limits/current limiting/fusing, decoupling and current-return layout, connector keying (J1 vs J3), input/output polarity, copper current capacity. |
| Stability | Check real-model loop gain/phase margin, step response, capacitive/reactive load and protection-loop interaction over temperatures and tolerances. |
| Output protection | Startup, shutdown, DC and short-circuit protection independent of bias guard; asymmetric ramp transient identified in generic model. |
| Physical qualification | Only after component-level review and revised PCB ERC/DRC/parity: approved current-limited, dummy-load staged prototype measurements, then issue physical acceptance limits. No hardware data yet. |

**Next revision:** assign A0.10 only after the actual circuit is selected and reviewed. The present A0.9 manufacturing package has not been changed. Do not regard a passed simulated DC test or a clean CAD report as fabrication approval.

### 6. Reproducible data

- [Baseline netlist](baseline.cir), [active guard concept](guard-concept.cir), [dual guard concept](dual-guard-concept.cir).
- [Active guard DC](dc-results.csv), [audio](ac-results.csv), [transient faults](transient-fault-results.csv).
- [Dual guard DC](ceiling-dc-results.csv), [audio](ceiling-ac-results.csv), [transient faults](ceiling-transient-results.csv).
- [Fault-phase study](phase-results.csv), [startup study](startup-results.csv).
- [Simulation script](simulate.py), [diode ceiling script](ceiling.py), [phase/startup script](phase-startup.py). Run sequentially using KiCad 10 Python with numpy and shared ngspice DLL, setting KICAD_BIN if installed elsewhere.
- [Fresh ERC](a09-erc.json), [fresh DRC and schematic parity](a09-drc.json).

A0.9 inputs SHA-256: PCB 74695FE5AAA64F6AFB275E96B3FDBA3BF9E8474C9928BCFEE2E9C1D7E145D9CD; schematic B8347747F287F0FAB6EF900D9846EA6D6571642958EEF87032BC3E975DEAF238.

Manufacturer references for next-stage evaluation: [TI OPA4197](https://www.ti.com/product/OPA4197), [TI INA240 common-mode range](https://www.ti.com/product/INA240), [ST TIP41C/TIP42C datasheet](https://www.st.com/resource/en/datasheet/tip41c.pdf), [ST BD139/BD140 datasheet](https://www.st.com/resource/en/datasheet/bd139.pdf).

Astral Engineering / Astral College — development evidence, 31 December 2026.
