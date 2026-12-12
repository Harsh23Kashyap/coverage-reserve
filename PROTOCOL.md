# Coverage Reserve: prospective protocol

## Source and reading
Meguerdichian, Koushanfar, Potkonjak and Srivastava, Coverage Problems in Wireless Ad-hoc Sensor Networks, INFOCOM 2001. All 484 extracted layout lines, pages 1–8, read through references 1–19. Reading chunks: 1–120, 121–240, 241–360, 361–484. Figures were encountered as extracted captions/text; no visual figure audit yet.

The paper uses bounded Voronoi paths for maximal breach and Delaunay paths for maximal support. It already proposes additional deployment at bottleneck edges. This study is an extension diagnostic, not a reproduction of the paper's reported simulations or a new placement theorem.

## Question
For a left-to-right route in a unit-square sensor field, does selecting one additional sensor against the worst single outage improve the required sensing radius compared with selecting it for normal operation?

## Exact bounded model
Sensors cover closed Euclidean disks of radius r. A route may enter anywhere on the left boundary and leave anywhere on the right. The route must remain in the union of disks inside the square. Two sensors connect at half their Euclidean separation; a sensor connects to a boundary at its perpendicular distance. The smallest radius permitting a route is the minimax graph path value. The square is convex, so connecting line segments remain inside it. This is a finite disk-connectivity specialization, not the paper's arbitrary-terminal implementation. Boundary terminals do not connect directly.

## Frozen inputs and policies
48 authored layouts: sensor counts 6, 10, 14; uniform and two-cluster generators; eight deterministic seeds each. Each has 16 fixed candidate additions at Cartesian coordinates .2,.4,.6,.8. Generate inputs before scoring. Seed is 10000*n+100*family+replicate.

Policies: no addition; nominal selection minimizing no-outage radius; robust selection minimizing the maximum radius over deletion of any one sensor, including the added sensor. Both selections use the same 16 candidates and exact evaluations. Ties use candidate index. Also report candidate 0 as a fixed-location control. No stochastic or computational-budget advantage is claimed.

Primary outcome: paired worst-single-outage radius difference robust minus nominal across all 48 layouts; smaller is better. Report wins/ties/losses at tolerance 1e-12, mean and maximum change, normal-operation tradeoff, and all per-layout outcomes. Robust cannot be worse on its selection objective by construction; this is not generalization evidence. Layouts are authored, not sampled deployments. No p-value or population confidence interval.

## Validation and stopping
Main solver: minimax Dijkstra over the complete sensor graph. Independent checker: sorted edge thresholds with union-find connectivity, recomputing all policy candidate and outage values. Fresh run must reproduce records byte for byte. Preserve any failures. Do not tune generators, candidates or policies after outcomes. No hardware, noise, obstacle, communication, power or field-safety claims.
