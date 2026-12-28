const stages=[
  {
    "title": "Start with the loudspeaker",
    "area": "Output requirements",
    "ch": "1",
    "rev": "C",
    "box": [
      1480,
      654,
      290,
      378
    ],
    "caption": "RLOAD is the 8 Ω resistive test load representing the loudspeaker. The drawing crops the load from experimental Revision C.",
    "q": "What must the amplifier deliver to produce 35 W in 8 Ω?",
    "intro": "We design from the loudspeaker backwards. Before choosing transistors, establish the voltage and current the loudspeaker needs. For this first exercise we use an ideal 8 Ω resistor and a sine wave, not a real loudspeaker. The extended reading distinguishes rail margin from musical headroom, lower impedance and phase, and Quad's historical protection approach.",
    "links": [
      [
        "Open the Output Requirements Calculator",
        "experiment-03.html#requirements"
      ],
      [
        "Full amplifier map · Load",
        "architecture.html#load"
      ],
      [
        "Chapter 1",
        "book.html#chapter-1"
      ]
    ],
    "tasks": [
      "Calculate the four predicted values using the formulae above. Record them before opening the calculator.",
      "Click Restore design in Experiment 03. Confirm 30 V per rail, 8 Ω and 35 W, then record readings 5–8 from the calculator.",
      "Compare the predictions with the calculator readings to two decimal places. Explain why rail headroom matters."
    ],
    "columns": [
      "Output power",
      "Peak voltage",
      "Peak current"
    ],
    "review": "Why do we need a peak output of 23.66 V from ±30 V rails, and what must the remaining 6.34 V allow for?"
  },
  {
    "title": "The complementary output pair",
    "area": "Output stage",
    "ch": "2",
    "rev": "C",
    "box": [
      1220,
      470,
      325,
      510
    ],
    "caption": "The output transistors share the load current, taking turns on the positive and negative half cycles.",
    "q": "Which transistor supplies the load on each half cycle?",
    "intro": "An emitter follower supplies load current from the power rails. The voltage at its output follows the input, but the current can be much larger than the current from the preceding stage. We will examine Q1 (upper NPN) and Q2 (lower PNP) and discover what happens between half cycles.",
    "links": [
      [
        "Experiment 01 · Signal generator and scope",
        "experiment-01.html#signal-generator"
      ],
      [
        "01 · LTspice",
        "experiment-01.html#spice"
      ],
      [
        "Chapter 2",
        "book.html#chapter-2"
      ]
    ],
    "tasks": [
      "At 2 V peak, 8 Ω and 1 kHz, record OUT and I at 90° and 270°. Identify each transistor current.",
      "Select Zoom crossing. Move the cursor through 180° and record the both-off duration and percentage.",
      "Repeat with 5 V peak. Compare the percentage of the cycle with both devices off."
    ],
    "columns": [
      "Input peak",
      "Output peak",
      "Conducting device"
    ],
    "review": "Why is an emitter follower useful despite its voltage gain being close to one? Why does the output remain at zero briefly, and why does the fraction of the cycle affected fall when the input increases? The next stage will introduce Class AB bias."
  },
  {
    "title": "Crossover and Class AB",
    "area": "Output stage",
    "ch": "2",
    "rev": "C",
    "box": [
      1346,
      618,
      187,
      197
    ],
    "caption": "The two 0.22 Ω resistors give us a way to infer the output currents from small voltage drops.",
    "q": "Can we remove the notch without wasting too much power?",
    "intro": "In Stage 02 we saw the dead band in a Class B output pair. Class AB applies a small DC voltage between the two bases so that each transistor starts conducting before the other switches off. This can reduce crossover distortion, but it also draws standing (quiescent) current when there is no signal.",
    "links": [
      [
        "Experiment 02 · Class AB setup",
        "experiment-02.html#setup"
      ],
      [
        "01 · Compare Class B",
        "experiment-01.html"
      ],
      [
        "Chapter 2",
        "book.html#chapter-2"
      ]
    ],
    "tasks": [
      "Select Class B · no bias, check the fixed settings and record the first row at 0°.",
      "Repeat for Under-biased and Class AB · nominal. Compare the transfer curves and currents at 0°.",
      "Try Too much bias in the model and record the last row. Compare idle dissipation with nominal bias."
    ],
    "columns": [
      "Bias setting",
      "Idle current",
      "Handover shape"
    ],
    "review": "Explain how bias removes the dead band. Why is the smoothest-looking trace not sufficient evidence for a good bias setting? Why must the standing current and temperature be controlled in a real amplifier?"
  },
  {
    "title": "Choosing output transistors",
    "area": "Device selection",
    "ch": "10",
    "rev": "C",
    "box": [
      1220,
      470,
      325,
      510
    ],
    "caption": "Check the stress on each device individually. The two transistors share a heatsink in the thermal exercise.",
    "q": "Will a transistor rated above 35 W necessarily survive?",
    "intro": "In Stages 01–03 we established the load requirements, the output pair and Class AB bias. Now we must choose real devices. A transistor’s power rating is not the amplifier’s output power rating. Current, voltage, simultaneous stress and junction temperature all matter.",
    "links": [
      [
        "Experiment 03 · Output requirements",
        "experiment-03.html#requirements"
      ],
      [
        "Experiment 03 · Parts drawer",
        "experiment-03.html#sheets"
      ],
      [
        "Experiment 03 · Safe operating area",
        "experiment-03.html#soa-analysis"
      ],
      [
        "Experiment 03 · Thermal design",
        "experiment-03.html#cooling"
      ],
      [
        "Chapter 10",
        "book.html#chapter-10"
      ]
    ],
    "tasks": [
      "Find the maximum heating for a resistive load and compare with the 35 W design setting. Record both readings.",
      "Compare two candidate pairs and then the resistor and 45° lag stress conditions. Record the manufacturer evidence and what remains unverified.",
      "Compare heatsink settings and junction temperatures for the chosen candidates. Identify an exercise thermal budget."
    ],
    "columns": [
      "Candidate pair",
      "Peak stress",
      "Evidence needed"
    ],
    "review": "Which pair would you investigate next for W&F 35, and why? Distinguish voltage/current ratings from simultaneous SOA, average heat from instantaneous power, and model predictions from actual device evidence. State what must be checked before selecting components or committing to a PCB."
  },
  {
    "title": "Driving the output bases",
    "area": "Drivers",
    "ch": "3",
    "rev": "C",
    "box": [
      928,
      424,
      620,
      566
    ],
    "caption": "QDU drives QOUTU. QDD drives QOUTD. The Q prefix identifies a transistor.",
    "q": "Can the voltage amplifier drive the output pair directly?",
    "intro": "The 8 Ω loudspeaker needs 2.96 A peak at 35 W, but the output transistor's base requires much less current. It still needs more than a small-signal voltage amplifier may comfortably deliver. Work backwards through the output transistor and its emitter-follower driver, and establish what a real driver must supply.",
    "links": [
      [
        "Experiment 03 · Output requirements",
        "experiment-03.html#requirements"
      ],
      [
        "Experiment 03 · Driver current",
        "experiment-03.html#drivers"
      ],
      [
        "Experiment 03 · Parts drawer",
        "experiment-03.html#sheets"
      ],
      [
        "Revision C · Complete drawing",
        "architecture.html#revision-c"
      ],
      [
        "Experiment 03 · Optional LTspice model test",
        "experiment-03.html#spice"
      ],
      [
        "Chapter 3",
        "book.html#chapter-3"
      ]
    ],
    "tasks": [
      "Calculate the estimated output base currents at gains 60, 30 and 15 before using the calculator.",
      "Compare the estimates with the driver calculator at a 100 mA available-current assumption. Investigate the data-sheet gain and test conditions of two candidates.",
      "Trace the two driver/output paths on Revision C, calculate the illustrative driver-base demand and identify the four base-emitter junctions."
    ],
    "columns": [
      "Assumed gain",
      "Base current",
      "Test conditions"
    ],
    "review": "Why is a typical gain at low collector current insufficient for choosing an output transistor? Explain what the driver adds, why the VAS still needs a real current budget, and why the bias arrangement must accommodate four junctions. State what still needs measurement before the design is finalised."
  },
  {
    "title": "Bias and thermal tracking",
    "area": "Bias network",
    "ch": "3",
    "rev": "B",
    "box": [
      555,
      220,
      308,
      455
    ],
    "caption": "Revision B replaces the two ideal voltage sources with QBIAS and its divider. RV1 adjusts the spread.",
    "q": "How can we maintain enough standing current to reduce crossover distortion without overheating?",
    "intro": "Stage 05 established that the driver and output chain has four base-emitter junctions. Here we investigate how the VBE multiplier establishes the standing current, how the loaded amplifier changes the result, and why thermal tracking matters.",
    "links": [
      [
        "02B · Bias and heat",
        "experiment-02b.html#bench-controls"
      ],
      [
        "02C · Loaded circuit",
        "experiment-02c.html#bench"
      ],
      [
        "Chapter 3",
        "book.html#chapter-3"
      ],
      [
        "02C · Heat",
        "experiment-02c.html#heat"
      ]
    ],
    "tasks": [
      "Compare the isolated two- and four-junction stages and record the bias spread and standing current.",
      "Investigate RV1, wiper loss and small-signal crossover distortion in the loaded Revision B amplifier.",
      "Compare the imposed-temperature experiment with the time-dependent warm-up model."
    ],
    "columns": [
      "Sensor condition",
      "Bias spread at 27 °C",
      "Idle current at 77 °C"
    ],
    "review": "Why does a temperature sweep alone fail to prove thermal stability? Explain the bias–heat feedback loop and why tracking, heatsinking and verification on real hardware matter."
  },
  {
    "title": "The voltage amplifier",
    "area": "Voltage gain",
    "ch": "3",
    "rev": "B",
    "box": [
      520,
      640,
      455,
      324
    ],
    "caption": "QVAS provides voltage gain. Its collector is the VAS node. Its emitter returns through RVE.",
    "q": "How does the VAS generate voltage swing, and why did Revision C replace its collector feed resistor?",
    "intro": "The voltage amplifier stage (VAS) translates the differential-pair signal into the large voltage swing that the drivers need. We begin with the isolated common-emitter circuit, follow the loaded Revision B current path, and compare it with the constant-current feed of Revision C.",
    "links": [
      [
        "Chapter 3 · VAS",
        "book.html#chapter-3"
      ],
      [
        "Revision B",
        "architecture.html#revision-b"
      ],
      [
        "02D · RCVAS exercise",
        "experiment-02d.html#diagnosis"
      ],
      [
        "02D · Test bench",
        "experiment-02d.html#bench"
      ],
      [
        "02D · Current source",
        "experiment-02d.html#source"
      ],
      [
        "SPICE 10 · isolated VAS",
        "https://astralcollege.org.uk/spice/lesson-10/"
      ]
    ],
    "tasks": [
      "Identify the isolated VAS terminals, predict its standing current, collector voltage and inverted voltage gain, then trace the loaded Revision B circuit.",
      "Calculate and compare resistor feed current at different BU voltages; observe measured feed current and minimum QVAS VCE in Revision B at 1 W and 35 W.",
      "Explain the Revision C current source and compare the three VAS loads at 35 W."
    ],
    "columns": [
      "BU voltage",
      "Across RCVAS",
      "Feed current"
    ],
    "review": "What happens to QVAS's emitter voltage as current rises? Explain why the resistor-fed circuit struggles on the negative half-cycle, and why a nearly constant feed helps without proving the amplifier is ready for hardware."
  },
  {
    "title": "Why is it distorting?",
    "area": "VAS current source",
    "ch": "9",
    "rev": "C",
    "box": [
      393,
      86,
      532,
      458
    ],
    "caption": "Revision C replaces RCVAS with QCS, QREG, RS and RSET. The multiplier below BU stays in place.",
    "q": "How can we identify distortion, measure its harmonics and decide whether Revision C meets its targets?",
    "intro": "Crossover distortion is associated with the handover between output devices; clipping and changing VAS headroom become important at high output. We will compare residual waveforms, calculate total harmonic distortion (THD), inspect a harmonic spectrum and compare the three VAS loads at equal output power.",
    "links": [
      [
        "02C · Crossover error",
        "experiment-02c.html#crossover-error"
      ],
      [
        "02D · Test bench",
        "experiment-02d.html#bench"
      ],
      [
        "02D · Harmonic spectrum",
        "experiment-02d.html#harmonics"
      ],
      [
        "02D · Design targets",
        "experiment-02d.html#decision"
      ],
      [
        "02D · LTspice",
        "experiment-02d.html#spice"
      ],
      [
        "Chapter 9",
        "book.html#chapter-9"
      ]
    ],
    "tasks": [
      "Compare crossover error at low input in 02C, then compare the output peaks as Revision B is driven from 1 W to overload in 02D.",
      "Calculate THD using RMS harmonic components, compare the reconstructed spectra for Revision B and C at 35 W, and use magnified distortion to examine where the error occurs.",
      "Assess Revision C against the 1, 30 and 35 W distortion targets, and plan or perform the equal-power LTspice comparison."
    ],
    "columns": [
      "VAS load",
      "THD at 35 W",
      "Min. QVAS VCE"
    ],
    "review": "Explain why adjusting bias and changing the VAS load address different distortion mechanisms. Which evidence supports keeping Revision C, which targets still fail, and what tests must happen before accepting the amplifier?"
  },
  {
    "title": "The differential input pair",
    "area": "Input pair",
    "ch": "4",
    "rev": "C",
    "box": [
      105,
      533,
      462,
      281
    ],
    "caption": "QIN receives the input. QFB receives feedback. The two PNP emitters meet at the tail.",
    "q": "How does the amplifier know that its output is wrong?",
    "intro": "The PNP input pair compares the incoming signal with the feedback sample. We will predict its standing current, steer that current with millivolt-sized errors, examine its voltage gain and trace the direction of correction into the VAS.",
    "links": [
      [
        "Input pair laboratory · steering",
        "input-pair.html#steering"
      ],
      [
        "Input pair laboratory · waveforms",
        "input-pair.html#waveforms"
      ],
      [
        "Input pair on the map",
        "architecture.html#diff"
      ],
      [
        "Chapter 4",
        "book.html#chapter-4"
      ],
      [
        "Optional LTspice experiment",
        "input-pair.html#spice"
      ]
    ],
    "tasks": [
      "Identify QIN, QFB, RTAIL, RC1 and RC2; predict the balanced current and voltages and compare the bench readings.",
      "Steer the tail current with differential inputs from −60 to +60 mV; compare the 5, 10 and 50 mV peak waveforms and trace the correction sign.",
      "Investigate common-mode voltage and tail resistance; explain what the idealised bench omits and plan or perform the optional LTspice test."
    ],
    "columns": [
      "Input difference",
      "QIN current trend",
      "QFB current trend"
    ],
    "review": "Why does changing the difference between the bases move C1 in the opposite direction? Explain the significance of current steering, the sign of the NPN VAS inversion, the effect of common mode and why the isolated bench cannot predict the integrated amplifier's exact offset or gain."
  },
  {
    "title": "Feedback and stability",
    "area": "Feedback path",
    "ch": "5",
    "rev": "C",
    "box": [
      1388,
      370,
      340,
      265
    ],
    "caption": "RF takes a sample from OUT to FB. RG completes the divider to ground. FB goes back to QFB.",
    "q": "How does negative feedback set gain, and why can a clean waveform still conceal a stability problem?",
    "intro": "RF and RG return a fraction of the loaded output to the differential input pair. The feedback is corrective only while the sign and phase remain suitable. We will calculate the gain, compare Revision C at 1 kHz, and explore a separate two-pole stability model.",
    "links": [
      [
        "Feedback on the map",
        "architecture.html#fb"
      ],
      [
        "02D · Revision C bench",
        "experiment-02d.html#bench"
      ],
      [
        "Feedback and stability laboratory",
        "feedback-stability.html#loop"
      ],
      [
        "Chapter 5",
        "book.html#chapter-5"
      ],
      [
        "Chapter 8",
        "book.html#chapter-8"
      ]
    ],
    "tasks": [
      "Trace RF, RG and QFB; calculate nominal gain and input sensitivity and compare with Revision C at 1 W and 35 W.",
      "Locate CCOMP and compare unity-crossing frequency and phase margin for the three illustrative pole settings.",
      "Compare step overshoot and ringing, and specify the circuit-level tests required before choosing CCOMP."
    ],
    "columns": [
      "Nominal gain",
      "Feedback peak",
      "Actual input peak"
    ],
    "review": "Why does a clean 1 kHz waveform tell us so little about stability? Explain the difference between closed-loop gain, loop gain, phase margin and ringing; identify the evidence still needed before confirming CCOMP."
  },
  {
    "title": "Power supply and protection",
    "area": "Supply and protection requirements",
    "ch": "12",
    "rev": "C",
    "box": [
      945,
      78,
      465,
      556
    ],
    "caption": "VP and VN supply the amplifier. The current model has ideal rails; practical supply and protection have not been validated.",
    "q": "What must a real supply and protection system cope with?",
    "intro": "The reference amplifier assumes perfect ±30 V rails. We will calculate ideal Class B demand, explore ripple and sag with a simplified model, estimate stored energy and specify protection requirements without building or fault-testing hardware.",
    "links": [
      [
        "Supply laboratory · Demand",
        "power-supply.html#demand"
      ],
      [
        "Supply laboratory · Ripple",
        "power-supply.html#ripple"
      ],
      [
        "Supply laboratory · Protection",
        "power-supply.html#protection"
      ],
      [
        "Power supply on the map",
        "architecture.html#supply"
      ],
      [
        "Chapter 12 · Supply",
        "book.html#chapter-12"
      ],
      [
        "Chapter 10 · Protection",
        "book.html#chapter-10"
      ]
    ],
    "tasks": [
      "Calculate single- and two-channel ideal supply demand at 35 W into 8 Ω; distinguish peak, RMS and average rail currents.",
      "Compare reservoir ripple, rail troughs, available swing and stored energy for illustrative supply conditions; explain where clipping may occur.",
      "Evaluate hypothetical DC, thermal, current and start/stop faults and write a protection design-review plan. No physical fault tests."
    ],
    "columns": [
      "Fault case",
      "Observable symptom",
      "Review needed"
    ],
    "review": "Explain why an ideal ±30 V simulation cannot qualify a real power supply and protection system. Which numerical requirements have we established, which depend on the simplified model, and what evidence is still missing?"
  },
  {
    "title": "Bringing the stages together",
    "area": "Complete channel",
    "ch": "6",
    "rev": "C",
    "box": [
      0,
      0,
      1800,
      1430
    ],
    "caption": "Revision C study drawing. The input pair drives the VAS, drivers and output pair; RF and RG return feedback.",
    "q": "Can you explain the whole amplifier in both directions?",
    "intro": "We began at the loudspeaker and designed backwards. Now follow the signal forwards through Revision C, compare the three revisions, and assemble reliable evidence from saved whole-channel simulations and optional independent LTspice tests.",
    "links": [
      [
        "Whole-amplifier laboratory · trace",
        "whole-amplifier.html#trace"
      ],
      [
        "Whole-amplifier laboratory · recorded results",
        "whole-amplifier.html#bench"
      ],
      [
        "Whole-amplifier laboratory · power reconstruction",
        "whole-amplifier.html#accounting"
      ],
      [
        "Optional LTspice",
        "whole-amplifier.html#spice"
      ],
      [
        "Chapter 6",
        "book.html#chapter-6"
      ],
      [
        "Chapter 7",
        "book.html#chapter-7"
      ],
      [
        "Original 02D",
        "experiment-02d.html#bench"
      ]
    ],
    "tasks": [
      "Trace IN through C1, QVAS, drivers, output and FB; compare the A/B/C bias and VAS feed arrangements.",
      "Compare equal-power recorded results, derive AC power and explain which results are saved measurements, derived values or missing evidence.",
      "Prepare or perform the independent DC and transient LTspice tests, record a design decision and state what still needs proof."
    ],
    "columns": [
      "Revision",
      "Driver bias",
      "VAS load"
    ],
    "review": "Explain the complete forward path and the feedback return; choose two internal nodes to inspect if output is wrong. Why is Revision C promising but not a verified hardware amplifier?"
  },
  {
    "title": "From design to test plan",
    "area": "Engineering design review",
    "ch": "14",
    "rev": "C",
    "box": [
      1220,
      470,
      490,
      520
    ],
    "caption": "OUT is the reference for offset, power and distortion; these are separate measures.",
    "q": "What evidence is still missing before we can build?",
    "intro": "The final stage turns our learning into an engineering review. We will reconcile the proposed targets with the model evidence, review layout and stereo organisation, diagnose hypothetical faults and prepare a test plan for future independently reviewed work.",
    "links": [
      [
        "Design review · evidence",
        "design-review.html#evidence"
      ],
      [
        "Design review · layout",
        "design-review.html#layout"
      ],
      [
        "Design review · fault scenarios",
        "design-review.html#faults"
      ],
      [
        "Design review · plan",
        "design-review.html#gate"
      ],
      [
        "Chapter 11",
        "book.html#chapter-11"
      ],
      [
        "Chapter 13",
        "book.html#chapter-13"
      ],
      [
        "Chapter 14",
        "book.html#chapter-14"
      ],
      [
        "Project tests",
        "dashboard.html#tests"
      ]
    ],
    "tasks": [
      "Compare model results against the later proposed 02D targets, and review the conceptual PCB and stereo plan.",
      "Diagnose hypothetical faults using competing explanations and specify what evidence would distinguish them.",
      "Prepare a test and release-review plan distinguishing simulation results from future independently reviewed hardware evidence."
    ],
    "columns": [
      "Test",
      "Acceptance criterion",
      "Evidence or gap"
    ],
    "review": "Explain the whole amplifier from the loudspeaker backwards. Identify what Revision C has demonstrated, the evidence still missing and the conditions that must be independently reviewed before a construction and commissioning manual can be issued."
  }
];
