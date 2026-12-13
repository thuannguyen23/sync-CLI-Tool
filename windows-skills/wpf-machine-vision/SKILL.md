---
name: wpf-machine-vision
description: Build or review WPF inspection interfaces with XAML binding, image overlays, operator states and responsive execution. Use for machine vision desktop UI work, not WinForms or web UI.
---

# WPF Inspection Interfaces

Inspect the existing XAML, view model, commands and image conversion path. In Machine-Vision-Course, begin with labs/csharp/Vision.Wpf. Preserve existing MVVM conventions; do not replace working commands or add a toolkit without a concrete benefit.

## Operator-facing behavior

- Make the inspected image and relevant measurement easy to read. Show units, tolerance, verdict and acquisition/processing state.
- Distinguish product NG from camera failure, missing object, invalid calibration and processing error. Use text or icons as well as color.
- Keep image, overlay, measurement and verdict tied to the same cycle. Define whether preview shows the latest acquired frame or the latest completed inspection.
- Derive command availability from application state. Specify Start, Stop/drain, export, restart and window-close behavior, including work already in flight.
- Keep recipe edits disabled during a run unless versioned live updates are explicitly supported. Do not silently apply a new threshold to an old result.
- Prefer operator actions in messages; put detailed diagnostics in appropriate logs. Label simulation visibly. An application Stop button is not an emergency-stop circuit.

## WPF implementation

- Update UI-bound collections and properties on their owning Dispatcher. Await asynchronous commands and observe failures; reserve async void for event handlers with error handling.
- Keep expensive image work off the UI thread. Coalesce preview updates when necessary rather than queuing every frame indefinitely.
- For background-created BitmapSource objects, freeze when supported before sharing across threads. Release or copy native image memory according to the actual conversion API's ownership contract.
- Map overlay coordinates through the displayed image's scaling and letterboxing. Keep ROI coordinates in image space and clamp selections to image bounds.
- Check resizing, DPI, long messages, keyboard focus and readable status indicators. Preserve aspect ratio and avoid relying on fixed screenshot dimensions.

Validate bindings and command behavior as well as layout. A successful build does not establish that an interactive UI works. If the application was not opened, report visual and interaction checks as unperformed.
