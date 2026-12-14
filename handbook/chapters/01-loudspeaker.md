> **Current edition:** The complete expanded Handbook V03 (14 December 2026), with illustrations, the original front cover and numbered print pages, is available at https://astralrandd.github.io/Astral-HiFi-Amplifier/chapter-1.html. The following is the retained V01 working draft.

# Designing High Fidelity Transistor Amplifiers
Astral College • Practical Electronics • Handbook V01 • 13 December 2026

## Chapter 1 — Designing from the loudspeaker backwards

Our aim is a discrete Class AB amplifier, with ±30 V supplies, an 8 Ω nominal loudspeaker and 35–40 W per channel. Other provisional targets are 20 Hz–20 kHz response, THD below 0.05%, DC offset below 50 mV and approximately 1 V RMS input sensitivity. None has yet been measured.

### Power, voltage and current
For a sine wave into a purely resistive 8 Ω load, P = V_rms²/R. Therefore at 40 W, V_rms = √(40 × 8) = 17.89 V. RMS is the equivalent DC voltage for heating a resistor. The peak of a sine wave is √2 times its RMS value: 25.30 V. Peak-to-peak swing is twice this, or 50.60 V. Ohm's law gives I_rms = 17.89/8 = 2.24 A and I_peak = 25.30/8 = 3.16 A.

### Why not 56 W?
An ideal output reaching both 30 V rails could deliver 30²/(2 × 8) = 56.25 W. Real transistors and emitter resistors need voltage headroom; supply sag also matters. At 40 W we have only 4.70 V between the output peak and the nominal rail. Whether that suffices must be verified.

### Why driver transistors?
If output transistor current gain is 25 at 3.16 A, the approximate base current is 126 mA. A complementary driver pair supplies this current without demanding it directly from the voltage amplification stage. BD139/BD140 and TIP35C/TIP36C are provisional candidates, not final selections. Check gain at current, safe operating area, voltage rating and thermal limits.

### What about 4 Ω?
At the same 25.30 V peak, a resistive 4 Ω load would demand 6.32 A peak and 80 W. This is not an approved operating condition. Real speakers have frequency-dependent complex impedance, so nominal impedance alone cannot establish safety.

### Exercises
1. Calculate peak voltage and current for 35 W into 8 Ω.
2. Calculate voltage gain for 40 W with 1 V RMS input.
3. Explain why a 30 V rail does not guarantee a 30 V output peak.

Answers: 1. 23.66 V and 2.96 A. 2. 17.89 V/V, or 25.05 dB using 20 log10(gain). 3. Transistor voltage drops, emitter resistors and supply sag reduce available swing.

### Next chapter
Analyse the complementary emitter follower, load lines, crossover distortion, Class AB bias, and heat dissipation. Validate isolated stages before integrating them. V01–V03 schematics are drawing experiments, not construction designs.
