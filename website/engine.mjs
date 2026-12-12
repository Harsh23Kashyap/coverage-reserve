export function solve(points) {
  const n = points.length,
    d = Array(n + 2).fill(Infinity),
    prev = Array(n + 2).fill(-1),
    seen = new Set();
  d[n] = 0;
  const edge = (u, v) =>
    u === n
      ? points[v][0]
      : v === n
        ? points[u][0]
        : u === n + 1
          ? 1 - points[v][0]
          : v === n + 1
            ? 1 - points[u][0]
            : Math.hypot(
                points[u][0] - points[v][0],
                points[u][1] - points[v][1],
              ) / 2;
  while (seen.size < n + 2) {
    let u = -1;
    for (let i = 0; i < n + 2; i++)
      if (!seen.has(i) && (u < 0 || d[i] < d[u])) u = i;
    if (u === n + 1) break;
    seen.add(u);
    for (let v = 0; v < n + 2; v++) {
      if (v === u || seen.has(v) || (u >= n && v >= n)) continue;
      const value = Math.max(d[u], edge(u, v));
      if (value < d[v]) {
        d[v] = value;
        prev[v] = u;
      }
    }
  }
  const path = [];
  for (let u = n + 1; u >= 0; u = prev[u]) path.unshift(u);
  return { radius: d[n + 1], path };
}
