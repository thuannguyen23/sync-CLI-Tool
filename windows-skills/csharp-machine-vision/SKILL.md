---
name: csharp-machine-vision
description: Implement and explain C# application logic for machine vision coursework and desktop inspection pipelines, including asynchronous execution, device abstractions and resource ownership.
---

# C# for Machine Vision

Inspect the solution, target framework, package versions and nearby code before editing. In Machine-Vision-Course, start with labs/csharp/README.md and VisionCourse.slnx. Preserve its separation between Vision.Core, Vision.OpenCvEngine and Vision.Wpf. Read current files rather than assuming the course layout is unchanged.

## Implementation decisions

- Keep measurement and verdict logic independent of WPF controls and camera SDKs. Use existing interfaces before introducing new abstractions.
- Follow the project's C# version and nullable settings. Do not upgrade packages or introduce DI containers, MVVM libraries or architectural layers just to match a preferred pattern.
- Separate CPU-bound inspection from asynchronous device I/O. An async method does not automatically move CPU work off the UI thread. Use Task.Run only where needed, with explicit ownership of captured frames.
- Propagate cancellation and distinguish cancellation, acquisition faults, invalid measurements and product rejection. Do not turn an exception into an NG product verdict.
- Give each disposable native resource a clear owner. Do not dispose frames while a background worker or preview still reads them.
- Carry cycle identity, units, recipe identity and measurement validity with results. Avoid passing unlabeled doubles between pixels and millimeters.
- Bound queues and retained results when continuous acquisition is introduced. Define what happens when processing cannot keep up.

## Learning and verification

Explain the image-to-result data flow and the reason for consequential changes in the learner's requested language. Keep code identifiers consistent with the project. Prefer one understandable vertical feature over a broad rewrite.

Use existing self-tests and focused examples for changed behavior. Report what actually ran and whether inputs were synthetic, replayed or acquired from hardware. Do not infer hardware readiness from simulated success.
