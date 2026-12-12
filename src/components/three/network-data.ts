/** Deterministic layout for the activation network, so server and client agree and tests can check it. */
export interface NetworkLayout {
  positions: Float32Array;
  edges: Uint16Array;
  groups: Uint8Array;
  count: number;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildNetwork(count: number, seed = 7): NetworkLayout {
  const random = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const groups = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) {
    // Points in a wide, slightly flattened shell: reads as a network, not a ball.
    const u = random() * 2 - 1;
    const theta = random() * Math.PI * 2;
    const radius = 2.1 + random() * 1.5;
    const ring = Math.sqrt(1 - u * u);
    const x = Math.cos(theta) * ring * radius * 1.45;
    const y = u * radius * 0.78;
    const z = Math.sin(theta) * ring * radius;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    groups[i] = Math.floor(((theta / (Math.PI * 2)) * 3) % 3);
  }
  const pairs: number[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < count; i += 1) {
    const nearest: { j: number; d: number }[] = [];
    for (let j = 0; j < count; j += 1) {
      if (i === j) continue;
      const dx = (positions[i * 3] ?? 0) - (positions[j * 3] ?? 0);
      const dy = (positions[i * 3 + 1] ?? 0) - (positions[j * 3 + 1] ?? 0);
      const dz = (positions[i * 3 + 2] ?? 0) - (positions[j * 3 + 2] ?? 0);
      nearest.push({ j, d: dx * dx + dy * dy + dz * dz });
    }
    const closest = nearest.toSorted((a, b) => a.d - b.d).slice(0, 3);
    for (const { j } of closest) {
      const key = i < j ? i * count + j : j * count + i;
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push(i, j);
    }
  }
  return { positions, edges: Uint16Array.from(pairs), groups, count };
}

/**
 * Advances activation one step: every node cools down, and warmth flows along links from a
 * hotter node to a cooler one. Values stay within 0..1.
 */
export function stepActivation(
  activation: Float32Array,
  edges: Uint16Array,
  dt: number,
  floor: (index: number) => number,
): void {
  const decay = Math.exp(-0.55 * dt);
  const flow = Math.min(1, 2.4 * dt);
  for (let e = 0; e < edges.length; e += 2) {
    const a = edges[e] ?? 0;
    const b = edges[e + 1] ?? 0;
    const va = activation[a] ?? 0;
    const vb = activation[b] ?? 0;
    if (va > vb + 0.05) activation[b] = vb + (va - vb) * flow * 0.5;
    else if (vb > va + 0.05) activation[a] = va + (vb - va) * flow * 0.5;
  }
  for (let i = 0; i < activation.length; i += 1) {
    const value = (activation[i] ?? 0) * decay;
    activation[i] = Math.min(1, Math.max(floor(i), value));
  }
}
