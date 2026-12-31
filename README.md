# Coverage Reserve

A small sensor-placement study and interactive route planner following the support-coverage question in Meguerdichian, Koushanfar, Potkonjak and Srivastava, *Coverage Problems in Wireless Ad-hoc Sensor Networks*, INFOCOM 2001.

[Open the planner](https://harsh23kashyap.github.io/coverage-reserve/) · [Paper](https://www.cs.ucla.edu/~miodrag/papers/Meguerdichian_Infocom_01.pdf) · [Protocol](PROTOCOL.md) · [Results and limitations](FINDINGS.md)

48 authored unit-square fields compare normal-operation placement with placement selected for the worst single-sensor outage. Outage selection wins on 25 layouts and ties on 23, while worsening normal-operation radius on 24. Its no-loss outage property follows from directly optimizing the same finite objective. This is a bounded geometric planning diagnostic, not field validation or a reproduction of the paper's experiments.

## Reproduce

Use Python 3.12 and Node 22. Run these commands in a disposable checkout: `study/run.py` rewrites the results, and `study/build_site.py` rewrites the browser projection.

```sh
python3 study/check_seals.py
python3 study/check.py
node study/check_site.mjs
python3 study/run.py
shasum -a 256 -c results/first-sha256.txt
python3 study/check_seals.py
python3 study/build_site.py
python3 -m http.server 4500 --directory website
```

The generator is deterministic. In the disposable checkout, `python3 study/generate.py` rebuilds the prospective inputs. The native browser's Web Crypto API requires localhost or HTTPS. The first protocol/input commit is `e0a8165`; first result commit is `2377981`. Saved records, source hashes and exact publication manifest distinguish the research from presentation changes. The PDF is linked rather than redistributed. No original paper implementation or measured sensor data is bundled.

The browser uses minimax Dijkstra and checks each selected result against saved evidence. The separate Python checker uses sorted-edge union-find. Both cover all 9,744 finite model values. The planner supports all 48 layouts, all 16 candidate additions, no-addition baseline, individual failures, the worst failure, route geometry and JSON export.

## Scope and accessibility

Equal sensing disks, no obstacles, opposite-boundary route terminals. No power, radio, hardware, clinical or safety claim. A single outage can include the added sensor. Automated accessibility checks reported zero violations in light and dark at the initial state; seven SVG text contrast nodes require manual review. Keyboard skip and responsive layouts were checked. Spoken screen reader, native 200% zoom and OS reduced-motion checks remain unverified. Motion is brief, interaction-triggered and suppressed by reduced-motion CSS.
