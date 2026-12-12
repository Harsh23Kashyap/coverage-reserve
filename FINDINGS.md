# Coverage Reserve — first frozen result

Across 48 authored layouts, selecting an added sensor for the worst single-sensor outage lowered the required route radius in 25 layouts and tied nominal selection in 23. The mean radius change was −0.0157107765 in a unit square; the largest reduction was 0.104956334. Normal-operation radius increased in 24 layouts.

The lack of worst-outage losses is guaranteed by optimizing that very objective over the same finite candidate set. It is not held-out evidence or a field-performance improvement. The useful finding is the explicit normal-operation versus outage tradeoff, including counterexamples where the reserve-oriented choice is worse with every sensor functioning.

The study specializes the paper's support-coverage idea to a disk-union route between two boundaries. It does not implement the complete Voronoi breach algorithm or reproduce the original simulation figures. All 48 layouts are authored. Radio range, energy, obstacles, measurement noise, hardware reliability and environmental safety are outside scope.

An independent sorted-edge union-find checker verified 9,744 radius values against minimax Dijkstra. A fresh complete run reproduced both result files byte for byte. The prospective protocol and inputs were committed at e0a8165 before the first outcomes.

## Remaining before publication
Build an interactive geometry desk that exposes the selected addition, each individual outage, normal-operation tradeoff, all 16 alternatives and downloadable source-bound evidence. Complete phone/tablet/desktop, keyboard, recovery and export QA; then publish and verify actual hosted files. No repository or website is public yet.
