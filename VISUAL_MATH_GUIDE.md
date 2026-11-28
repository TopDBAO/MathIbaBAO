# MathIbaBAO — Visual Mathematics Update

## Available visual families

- **Function graphs:** linear, quadratic, cubic, polynomial, sine, cosine, absolute value, exponential, logarithmic, square-root, and reciprocal functions. Multiple functions, points, connecting segments, labels, and shaded areas are supported.
- **Geometry:** labeled polygons, polylines, rectangles, circles, line segments, radii, angle arcs, and dimension markers.
- **Coordinate work:** coordinate planes, plotted point labels, distance segments, and an interactive two-point line-construction task.
- **Number lines:** tick marks, open/closed endpoints, intervals, and left/right rays.
- **Statistics:** bar charts, histograms, scatter plots, and box-and-whisker plots.
- **Trigonometry:** unit-circle angle and coordinate displays.
- **3D visuals:** static illustrations of solids and wireframe surfaces for simple multivariable functions.

## What is interactive

In this release, the graph-construction problem is interactive: the user selects two integer-coordinate points, the application draws the line through them, and the checker compares its slope and y-intercept with the target equation. Existing point-plot problems also accept a point on the coordinate plane. Most other visuals are generated diagrams to interpret, not draggable simulations.

## Mathematical checking

The graph-line validator is shared by the app and unit tests. It verifies that exactly two finite points are provided, rejects vertical lines for a `y = mx + b` task, calculates slope and y-intercept, and compares them with the target values using a small numerical tolerance.

## Performance and offline behavior

All diagrams are generated locally as SVG. The renderer does not use a remote graphing API, image generation service, or AI. It is included in the service-worker app shell. This keeps the visuals crisp when resized and avoids heavy canvas snapshots for static problem diagrams.

## Scope and limitations

The visuals are connected to selected existing geometry, coordinate geometry, statistics, trigonometry, and calculus problem families. This is not yet full visual coverage of all 280 curriculum topics. 3D solids and multivariable surfaces are static illustrations; full 3D rotation/manipulation is intentionally not included. Graphs and diagrams need topic-specific mathematical review as more generators are added.

## Tests

Run `node --test question-engine.test.js visual-math.test.js` from this folder. The current tests cover SVG family rendering, function evaluation, coordinate projection, invalid graph bounds, box-plot ordering, number-line rays, SVG text escaping, and graph-line answer validation.
