# Analytic synthetic lattice and dot area

## Domain and field functions

The fixed field is 360 by 240 arbitrary graphic units, centered at (180,120), with coordinates increasing right and down. It does not represent physical dimensions, real paper, actual camera luminance, printer resolution or optical density. Four analytic fields return integer grayscale values from0 to100 after rounding:

- Ramp: 100 x/360.
- Radial: 100 times Euclidean distance from (180,120) divided by the center-to-corner distance √(180²+120²), clamped to the interval 0–100.
- Bands: 50 + 50 cos(2π(x+y)/120), clamped to0–100.
- Cross: 100 times the smaller of |x−180|/180 and |y−120|/120.

These are invented mathematical patterns. They are not based on photographs, scanned images, real measurements, color profiles, physical optics, press behavior or calibrated exposure. Synthetic gray zero is the dark limit and gray100 the light limit. The model rejects unknown field names, nonfinite or outside coordinates, invalid pitch/angle/exposure and invalid grayscale.

## Rotated sampling lattice

The finite configurable pitch p is one of20,30,40,60. The angle θ is one of −45,−30,−15,0,15,30,45 degrees. For integer lattice indices i,j, a real center is:

x = 180 + p(i cosθ − j sinθ)

y = 120 + p(i sinθ + j cosθ)

The loop enumerates i and j from −12 to12. This covers all retained centers: even the field corner is less than217 units from the center, so at the smallest pitch20 its radial index magnitude is less than11. No retained position can require either index magnitude above12. The independent oracle deliberately enumerates a larger −20 through20 range, derives positions in polar form using atan2 and hypot, and verifies equal retained IDs and coordinates.

Retain a center only when x is between p/2 and360−p/2 and y between p/2 and240−p/2, with numerical tolerance 10⁻⁹ units for floating-point boundary ties. The center is retained because the largest actual radius is0.45p, smaller than the half-pitch margin. The central lattice position (0,0) always exists. The sample order is row-major in lattice index j/i and each identity uniquely identifies its integral lattice coordinates. The selected sample index is UI state separate from the frame; if a changed frame no longer includes that index, the inspector falls back to (0,0).

Rotation changes the actual sample coordinates and the number of retained positions. The underlying function is evaluated at each rotated position, not simply rotated after grayscale sampling. The output is continuous ideal geometry, not a screen-pixel grid. Each position is labeled with rounded x/y values but the native SVG uses full precision.

## Desired coverage and nonoverlap cap

The exposure offset e ∈ {−20,−10,0,10,20} is an arithmetic percentage-point offset, not physical exposure. Desired nominal-cell ink fraction f = clamp((100−gray+e)/100,0,1). The nominal sample cell area is p². To request area f p² for a circle, invert the circle area formula to obtain requested radius p√(f/π).

The actual drawing limits radius to min(requested radius,0.45p). There is no arbitrary enlargement, random jitter, exchange of different dots' area, anti-alias calibration or physical compensation. Actual nominal-cell fraction is πr²/p². Its maximum is π×0.2025, approximately0.6361725. Wanted values above this cap are intentionally not represented at their desired fraction. Capped status compares requested radius strictly above cap (with numerical tolerance); zero desired coverage yields zero radius, and no SVG circle is emitted for it.

The rotated lattice preserves distance between any two lattice centers: the smallest nonzero distance is p. The two circle radii each are at most0.45p, so their sum is at most0.9p; a gap of at least0.1p remains for nearest-neighbor maximal circles. The retained half-pitch margin also ensures each actual circle stays entirely within field bounds. The test checks all pairs in all28 distinct pitch/angle lattices with the actual worst-side radius bound, and independently verifies center separation at least p with a small numerical tolerance. This is strictly a geometric nonoverlap model, not a claim about halftone dot gain, actual press registration or physical printing.

## Receipt

For each retained position compute the synthetic gray, requested fraction, actual radius, actual nominal-cell fraction and cap flag. The sample count includes all retained positions, even zero-radius ones. The visible count counts positive-radius SVG circles. Capped count is the number with requested radius greater than cap. Desired and actual mean coverage are arithmetic averages of the corresponding nominal-cell fractions over all retained samples. Their denominator is sample count, not the entire field size; the union of nominal squares does not necessarily tile the whole field because of the rotated sampling margin. The report does not claim an exact field-wide printed ink percentage or pixel-count coverage.

The sample inspector supplies its lattice ID and center coordinates, synthetic gray, desired fraction, actual radius, drawn nominal-cell coverage and cap state. The graphic registration mark is a separate blue SVG path that is not included in any area calculation. All decimal display values round to two decimals; rendered circles and model arithmetic use full precision.

## Applied frame and verification

The history holds four bounded settings and previous applied snapshots. Edits in native menus remain draft until Apply frame. Applying identical settings is a no-op; otherwise the old state is copied into the latest40 history entries. Undo restores the whole previous applied frame and regenerates its samples, clearing draft values. Reset clears history and restores ramp pitch30 angle0 exposure0 and central sample selection. Choosing a different sample in the inspector changes only the inspected sample and marker; it does not edit frame history.

The native independent tests examine all4 field options ×4 pitch options ×7 angles ×5 exposure offsets (560 total configurations), all101 grayscale inputs ×4 pitches ×5 exposure choices (2,020 dot area cases), sample uniqueness, mean counts and actual per-circle bounds. The independent polar coordinate enumeration verifies position membership, then evaluates analytic grayscale independently and checks nearest-integer consistency; equivalent floating-point evaluations can choose different sides at an exact half-tone tie, but the accepted error cannot exceed one-half rounded step. The independent area oracle computes min(requested cell area, cap circle area) and verifies actual radius squared via area equality, rather than copying the radius inverse expression. Browser verification uses actual native controls and circle count/coordinates/radii from the rendered SVG, plus exact receipts and nominal-cell distinction. No actual printer, scanner or camera is used.
