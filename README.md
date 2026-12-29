# Dotfield Print Bureau

![Original Ramp Register cobalt dot plate](site/art/ramp-register.svg)

**Every dot counts.** An original fictional print-design exhibition about sampling, spacing, and circular area. Four independently authored case plates, six distinct working drawings, and a real local monochrome halftone study bench with deterministic synthetic fields, native controls and actual SVG circles.

The graphic values are arbitrary units and idealized nominal-cell area ratios. No physical printing or color calibration, actual photography, press machinery, optical or manufacturing simulation, client relationship, commercial service, transactions, audio or outside computation is represented.

## Contents

- [Open locally](#open-locally)
- [Exhibition pages](#exhibition-pages)
- [Work with the dot bench](#work-with-the-dot-bench)
- [Model and example receipts](#model-and-example-receipts)
- [Visual identity and adaptation](#visual-identity-and-adaptation)
- [Provenance and limits](#provenance-and-limits)
- [Project guides](#project-guides)

## Open locally

Use Node 20 or later for the native independent tests without dependency installation. Serve the static site over ordinary local HTTP:

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. The complete static interface uses native HTML/CSS/JS and SVG. It does not import images, sample actual photographs, call external services, require an account or upload data. The browser fixture separately uses an approved existing Chrome-family browser and pinned test-only tool. See [TESTING.md](docs/TESTING.md).

## Exhibition pages

| Page | Purpose |
| --- | --- |
| [Opening](site/index.html) | Printed-grid cobalt masthead, one introductory plate and complete register |
| [Work register](site/work.html) | Four concept cases and six original independent working sheets |
| [Ramp Register](site/ramp.html) | Three contrasting bands of dense, middle and sparse circles |
| [Radial Index](site/radial.html) | Circular regions of dots with distinct radii |
| [Band Sheet](site/bands.html) | Oblique bands and different dot densities |
| [Cross Proof](site/cross.html) | Intersecting dense field within sparse surroundings |
| [Dot bench](site/lab.html) | Actual synthetic analytic sampling and bounded SVG circles |
| [Bureau](site/studio.html) | Fictional authorship and conceptual reference |
| [Privacy & credits](site/privacy.html) | Local state and original artwork statement |
| [Missing plate](site/404.html) | Custom missing route and canonical recovery link |

Six supplementary working drawings independently examine pitch, circle radius and area, rotated lattice, radius cap, synthetic sample positions, and field-edge margin. These are separate original vector compositions, not recrops or illustrations imported from a real workshop. All case and study pages contain original editorial copy and explicit fictional context.

## Work with the dot bench

1. The fixed synthetic field measures 360 by 240 arbitrary graphic units. Choose one of four analytic grayscale functions: Ramp Register (horizontal ramp), Radial Index (distance from center), Band Sheet (periodic diagonal bands), or Cross Proof (minimum normalized axis distance). These are mathematically authored toy fields, not photographs, actual scanned material or real printing conditions.
2. Set sample pitch to20,30,40 or60 units on a square lattice centered at (180,120). Change lattice angle among −45, −30, −15, 0, 15, 30 and 45 degrees. Rotation moves the actual lattice positions; it is not a decorative image transform after rendering.
3. Change exposure by −20, −10, 0, 10 or20 percentage points. This is an authored arithmetic adjustment to desired ink fraction, not an actual exposure control or calibrated response to a physical process. Pitch, rotation, field and exposure are draft settings until Apply frame.
4. Apply frame. Centers are retained only within a half-pitch edge margin, so the resulting circles stay entirely in the field. The sample's grayscale value is an integer from zero to100, where zero represents a dark synthetic value and100 a light value. Desired nominal-cell coverage is (100−gray+exposure)/100 clipped to [0,1].
5. An actual circle is constructed at each strictly positive radius. Its requested area is desired coverage times pitch squared. Its radius is capped at 45% of pitch, ensuring nonoverlap for neighboring sample positions. A zero-radius sample remains in the sample catalogue and aggregate receipt but no zero-radius circle is rendered.
6. Inspect any retained position with the native sample selector. The actual x/y coordinate, synthetic gray, desired coverage, actual radius, actual nominal-cell coverage and cap state appear in text. A small blue registration mark indicates the inspected sample, excluded from area. Changing the sample selector does not change the applied frame or undo history.
7. Undo restores one prior applied frame, including settings and its recalculated positions, across the latest40 meaningful changes. Reset returns to ramp pitch30 angle0 exposure0 with center sample selected and clears history. Reapplying identical settings is a no-op.

All controls are native keyboard-operable menus and buttons. Nothing is sent outside the browser and no actual image file is analyzed.

## Model and example receipts

For pitch p and desired fraction f, the requested area is fp². The requested radius is p√(f/π). The actual radius is the smaller of the requested radius and 0.45p. The resulting actual nominal-cell coverage is πr²/p², at most π×0.45² ≈ 63.6172%. The cap prevents neighboring circular dots from touching or overlapping; it also means high desired coverage intentionally cannot be achieved with this constrained circle system.

The retained sample count, positive radius count and capped radius count are exact integer counts. Desired/actual mean nominal-cell coverage averages the respective fractions over all retained sample positions, including those with zero radius. These are not the percentage of the entire 360×240 field covered by ink, nor a measurement of rasterized pixels or actual paper/press output.

| Applied frame | Sample / visible / capped | Mean desired / actual |
| --- | --- | --- |
| Ramp, p30, angle0, e0 | 77 / 77 / 28 | 50.00% / 44.32% |
| Ramp, p20, angle0, e0 | 187 / 187 / 66 | 50.00% / 44.04% |
| Ramp, p30, angle30, e+20 | 79 / 79 / 45 | 68.57% / 54.93% |
| Radial, p30, angle0, e0 | 77 / 77 / 21 | 51.74% / 48.26% |

For Ramp at the center (180,120), gray50 and exposure0 give desired50%, a radius approximately11.968268 at pitch30, and actual50% nominal-cell coverage. Under exposure+20, desired70% exceeds the cap, giving radius13.5 and drawn coverage approximately63.62%. Another actual sample at lattice index(−5,0) in the initial frame is at (30,120), synthetic gray8, and capped radius13.5. With angle30°, lattice index(1,0) moves to approximately(205.98,135) at pitch30. This is a real sampling-coordinate change, not a visual style only.

```text
 invented analytic field + finite draft configuration
                      |
              rotate sample lattice
                      |
             retain bounded centers
                      |
          gray -> desired nominal coverage
                      |
          radius inversion + nonoverlap cap
            /                     \
      SVG circles        sample/mean text receipts
                      |
               bounded undo/reset
```

See [MODEL.md](docs/MODEL.md) for exact formulas, finite domain and independent tests over all560 configurations and all2,020 grayscale/pitch/exposure radius cases.

## Visual identity and adaptation

The exhibition is built around a cobalt (#203eaf) and warm cream (#f1e9d0) palette, with charcoal experimental dots, strict print-grid alignment, oversized masthead, small registration captions and original full-size plate compositions. The four case plates use distinct layouts: banded gradient, circular register, diagonal band sheet and dense cross. Six working prints isolate geometric variables. The local bench is deliberately monochrome with charcoal SVG circles; the cobalt selection mark is a visual index only.

For adaptation of authorized source, retain the local nature and transparent nominal-cell semantics. Change original artwork and captions only to materials you have permission to use. Update relative links, metadata, exact asset references and independent test expectations together. Do not represent invented print studies as a real client, a professional calibration result, printing specification or physical safety model. See [DESIGN.md](docs/DESIGN.md) for artwork provenance and layout.

## Provenance and limits

The official [Plinth Studio page on Framer Marketplace](https://www.framer.com/marketplace/templates/plinth-studio/) describes editorial rhythm, expressive typography and imagery-led composition. Dotfield borrows only this broad editorial design direction. It is an independent static implementation; no template was acquired, remixed, copied, downloaded or licensed. No listing source, typography asset, media, layout or proprietary component is included. The site is not an official Framer template, affiliation or platform submission.

All plate artwork, copy, shape paths and analytic synthetic fields are original. No actual press, physical print output, measured real photograph, external service, clients or commercial activity is represented. No separate distribution license, package registry record or release is granted/configured in this source preview.

## Verified hosted preview

The initial exact 46-path source snapshot ([7ca0a1e7d89d862bf67feea8703ab22b28527579](https://github.com/brajesh31-dev/dotfield-print-bureau/commit/7ca0a1e7d89d862bf67feea8703ab22b28527579)) passed [Pages verification and deployment](https://github.com/brajesh31-dev/dotfield-print-bureau/actions/runs/52423070245) and [CodeQL](https://github.com/brajesh31-dev/dotfield-print-bureau/actions/runs/52423070210). [Open the fictional exhibition](https://brajesh31-dev.github.io/dotfield-print-bureau/) or [visit the dot bench](https://brajesh31-dev.github.io/dotfield-print-bureau/lab.html).

Independent live browser verification observed the opening and actual bench. Default Ramp at pitch30, angle0, exposure0 displayed 77 sample positions, 77 visible dots and 28 capped radii, with mean desired/actual nominal-cell coverage 50.00%/44.32%. The center (180,120) had grayscale50, desired50%, radius11.97 and drawn50%. The screenshot showed an 11-column by 7-row dark circular ramp with the visible cobalt center registration mark. Setting pitch20 left the applied 77-sample receipt unchanged until Apply; then the receipt was 187/187/66, mean50.00%/44.04%, center radius7.98. Applying pitch30, angle30 and exposure20 then displayed79/79/45, mean68.57%/54.93%, center desired70%, radius13.50 and drawn63.62% capped. Inspecting lattice (1,0) showed center (205.98,135), gray57, desired63%, radius13.43, drawn63%, within cap. Undo restored pitch20 and 187/187/66 while retaining the selected lattice index at (200,120), gray56, desired44%, radius7.48. Reset restored defaults and cleared undo history.

These are observed idealized graphic values and nominal-cell ratios, not physically measured print coverage. All four independently inspected security alert lists had zero open alerts at the verification point. These checks describe the tested source snapshot, not a guarantee of future operation or security. The separate broad direct public byte audit and deployed custom-404 check remain deferred under the environment access boundary; local exact-byte and hosted browser fixture checks are distinct.

## Project guides

- [Analytic fields and exact dot-area model](docs/MODEL.md)
- [Original print identity and art](docs/DESIGN.md)
- [Creative/data provenance](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)
