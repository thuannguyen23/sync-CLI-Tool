---
name: machine-vision-standard
description: Define and review machine vision inspection acceptance, traceability and fault behavior for coursework or industrial integration. Use for inspection specifications, recipes, regression images and PLC handshakes rather than routine C# syntax.
---

# Machine Vision Acceptance and Integration

Scale this guidance to the requested exercise. For a beginner lab, establish the measurement, expected result and a few meaningful failure cases before adding production infrastructure. In Machine-Vision-Course, consult docs/12_ASSESSMENT_PORTFOLIO_AND_FIELD_TRANSITION.md when preparing a capstone or handoff.

## Inspection contract

Define the defect or measurement, units, tolerance, field of view, smallest relevant feature and expected operating conditions. Distinguish false acceptance from false rejection. Identify ground truth and the population represented by the evaluation images; report counts and denominators rather than an unsupported accuracy percentage.

Keep tuning and acceptance data separate. Version recipes, calibration and models when used. Save enough context to replay a disputed result: cycle identity, image reference, timestamps with defined meaning, parameters, measurement validity and verdict reason. Choose image retention and NG-image saving according to the exercise or operational requirement.

## Pipeline and devices

- Follow one product from trigger through acquisition, inspection, result transmission and acknowledgement. Separate product identity from frame arrival order.
- Define behavior for timeout, duplicate trigger, late result, disconnect, retry and restart. A retry must not silently produce duplicate actuation or associate a stale result with a new product.
- Keep acquisition and device SDK adapters separate from image inspection so recorded images and simulated devices can exercise the same logic.
- Measure acquisition, processing and end-to-end latency separately. Set queue/backpressure behavior before claiming a continuous pipeline meets a cycle-time target.
- Treat unavailable images, invalid calibration and hardware faults as explicit states. Do not substitute a fabricated measurement or count a system fault as an ordinary product defect.

## Scope of evidence

Label results as synthetic, file replay, emulator or physical hardware. Exercise good parts, defective parts and system faults. Record PASS, FAIL or NOT RUN with reproducible commands and artifacts. Simulation does not establish optical accuracy, real PLC timing, machine safety or production readiness.

Real motion and actuators require the project's authorized commissioning and safety procedures. UI stop controls and application error handling do not replace hardware safety functions.
