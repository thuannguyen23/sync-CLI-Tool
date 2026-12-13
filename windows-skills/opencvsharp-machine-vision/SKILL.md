---
name: opencvsharp-machine-vision
description: Implement, explain and debug OpenCvSharp image inspection in C#, including Mat ownership, segmentation, contours, ROI coordinates and calibrated measurements. Use for image processing rather than generic UI styling.
---

# OpenCvSharp Machine Vision

Read the installed OpenCvSharp package and native runtime versions and the existing inspector before choosing APIs. In Machine-Vision-Course, inspect Vision.OpenCvEngine and its IImageInspector contract. Use matching OpenCvSharp documentation for C# signatures; do not copy Python or C++ signatures unchanged.

## Frame and memory contracts

- Establish image dimensions, Mat type, channels, color order, stride and origin. Check empty images and invalid ROI bounds before processing.
- Dispose owned Mat instances and other native resources deterministically. ROI/submatrix views may share storage; clone when independent lifetime or mutation is required. Do not return a disposed Mat or share a mutable Mat across workers without a clear contract.
- When wrapping external camera buffers, respect stride and buffer lifetime. Copy before the SDK recycles a buffer if processing outlives acquisition.
- Convert BGR, RGB, grayscale and display formats explicitly. Match threshold ranges and conversion assumptions to the actual bit depth.

## Inspection decisions

Start with the simplest pipeline that matches the defect and image conditions. Explain why grayscale, filtering, threshold, morphology or contour selection is used. Offer intermediate images when they help the learner diagnose a failure.

- Select candidate contours by documented size, shape and location rules. Do not assume the first contour is the part; handle no candidate and ambiguous candidates explicitly.
- Restore ROI offsets before reporting full-image coordinates. Use axis-aligned or rotated measurements according to the part orientation and specification.
- State calibration assumptions. A fixed mm/pixel factor is only valid for its calibrated imaging geometry; pixel resolution does not establish measurement accuracy.
- For template matching, choose the extremum appropriate to the matching method. Correlation scores are not probabilities; normalized correlation can be negative. Choose thresholds using representative positives and negatives.
- Keep raw measurements distinct from pass/fail limits. Save the recipe/calibration identity needed to interpret a result.

## Evidence

Use deterministic synthetic inputs to check geometry and edge cases, plus representative captured images for robustness claims. Include empty/invalid frames, absent parts, multiple candidates, ROI boundaries and relevant lighting or rotation variation. Keep tuning images separate from acceptance images. Do not claim industrial accuracy from clean synthetic rectangles.
