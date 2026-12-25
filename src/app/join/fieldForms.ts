/* The shapes the /join particle field takes. Each one draws the idea in the
   text beside it. A form is called once per frame with the size of its slot,
   and returns a function that places one particle: x, y, size, opacity, colour. */

export type RGB = [number, number, number];
export type Palette = Record<
  "cream" | "sand" | "stone" | "teal" | "mint" | "iris" | "ember",
  RGB
>;
export type Frame = {
  w: number;
  h: number;
  /** seconds */
  t: number;
  /** 0 to 1: how far the reader is through this part */
  p: number;
  /** particles in the field */
  n: number;
  /** the angle a needle should point, in radians */
  aim: number;
  colors: Palette;
  cover: Float32Array | null;
};
/** out = [x, y, size, opacity, r, g, b] */
type Place = (i: number, out: Float32Array) => void;
export type Form = (frame: Frame) => Place;

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const MAX = 14000;
/** One dot for each project Gitcoin has helped fund (gitcoin.co/impact). */
export const PROJECTS = 3715;

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

function noise(seed: number) {
  const out = new Float32Array(MAX);
  let s = seed;
  for (let i = 0; i < MAX; i++) {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    out[i] = ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  return out;
}
export const R1 = noise(11);
export const R2 = noise(29);
export const R3 = noise(47);
/** bell-shaped, about -1 to 1 */
const bell = (i: number) => (R2[i] + R3[i] + R2[(i * 7 + 3) % MAX]) / 1.5 - 1;

const paint = (o: Float32Array, c: RGB, size: number, alpha: number) => {
  o[2] = size;
  o[3] = alpha;
  o[4] = c[0];
  o[5] = c[1];
  o[6] = c[2];
};
const blend = (o: Float32Array, c: RGB, k: number) => {
  o[4] = mix(o[4], c[0], k);
  o[5] = mix(o[5], c[1], k);
  o[6] = mix(o[6], c[2], k);
};

/* ---- Choices ----
   A future that branches five times. Each time a choice is made, the branches
   not taken go grey and the flow piles on to the one that was, until it is
   everywhere. Then people arrive early, at the first fork, and the other half
   of the tree opens again. */
const LEVELS = 5;
const TAKEN = 0b10110; // read from the first fork: down, up, down, down, up
const bit = (leaf: number, level: number) => (leaf >> (LEVELS - 1 - level)) & 1;
function branch(leaf: number, s: number) {
  const k = clamp((s - 0.1) / 0.9) * LEVELS;
  const level = Math.min(LEVELS - 1, Math.floor(k));
  let y = 0.5;
  for (let j = 0; j < level; j++)
    y += (bit(leaf, j) ? 1 : -1) * 0.25 * 0.5 ** j;
  return (
    y +
    (bit(leaf, level) ? 1 : -1) *
      0.25 *
      0.5 ** level *
      smooth(0.05, 0.95, k - level)
  );
}

export const forks: Form = ({ w, h, t, p, n, colors: c }) => {
  const reopen = smooth(0.66, 0.94, p);
  const closed = Array.from({ length: LEVELS }, (_, k) =>
    smooth(0.06 + k * 0.1, 0.16 + k * 0.1, p),
  );
  const dot = clamp(w / 700, 0.75, 1.25);
  return (i, o) => {
    const leaf = i % (1 << LEVELS);
    const s = (R1[i] + t * (0.012 + 0.01 * R2[i])) % 1;
    let split = 0;
    while (split < LEVELS && bit(leaf, split) === bit(TAKEN, split)) split++;
    const shut = split === LEVELS ? 1 : closed[split];
    const own = branch(leaf, s);
    // where a branch has not left the main one yet, nothing is lost
    const apart = smooth(0.004, 0.03, Math.abs(own - branch(TAKEN, s)));
    // most of the flow moves over; the rest stays behind to mark what was possible
    const moves = R3[i] < 0.62 ? shut : 0;
    const upper = split === 0;
    const back = upper ? reopen * smooth(0, 0.14, reopen * 1.25 - s + 0.1) : 0;
    const gone = moves * (1 - back);
    const adopted = smooth(0.1, 0.62, p) * (1 - 0.35 * reopen);
    const flood = (0.008 + 0.26 * adopted * s * s) * bell(i);
    const y = mix(
      own + bell(i) * 0.006,
      mix(branch(TAKEN, s), 0.62, adopted * s * 0.6) + flood,
      gone,
    );
    o[0] = s * w;
    o[1] = y * h;
    const ends = smooth(0, 0.05, s) * (1 - smooth(0.97, 1, s));
    paint(o, c.sand, dot * (1.7 + R2[i] * 0.9), 0.78 * ends);
    if (split === LEVELS || gone > 0) blend(o, c.cream, Math.max(gone, shut));
    if (split < LEVELS && moves === 0) {
      const dead = shut * apart * (1 - back);
      blend(o, c.stone, dead);
      o[3] *= 1 - 0.55 * dead;
    }
    if (back > 0) {
      blend(o, R1[i] < 0.25 ? c.mint : c.teal, back);
      o[3] = mix(o[3], 0.95 * ends, back);
    }
    // the people at the first fork
    if (i < 420 * (n / MAX)) {
      const a = i * GOLDEN;
      const r = Math.sqrt(i / 420) * h * 0.035;
      const x = w * 0.13 + r * Math.cos(a + t * 0.12);
      const yy = h * 0.5 + r * Math.sin(a + t * 0.12);
      o[0] = mix(o[0], x, reopen);
      o[1] = mix(o[1], yy, reopen);
      blend(o, c.mint, reopen);
      o[3] = mix(o[3], 1, reopen);
    }
  };
};

/* ---- Briefings ----
   Ground seen from above, with a road that keeps forking. A band of light
   travels out ahead and shows the forks before you reach them. */
const hill = (x: number, z: number) =>
  0.5 * Math.sin(x * 2.1 + 0.6) * Math.cos(z * 1.7) +
  0.28 * Math.sin(x * 4.3 - z * 2.9) +
  0.16 * Math.cos(x * 7.1 + z * 5.3);
const road = (way: number, z: number) => {
  const a = way & 1 ? 1 : -1;
  const b = way & 2 ? 1 : -1;
  return (
    0.12 * Math.sin(z * 5) +
    a * 0.42 * smooth(0.28, 0.72, z) +
    b * 0.24 * smooth(0.62, 1, z)
  );
};
export const terrain: Form = ({ w, h, t, p, n, colors: c }) => {
  const cols = 96;
  const rows = Math.floor((n * 0.74) / cols);
  const ground = cols * rows;
  const beam = (t * 0.13) % 1.35;
  const turn = mix(-0.16, 0.16, p);
  const ct = Math.cos(turn);
  const st = Math.sin(turn);
  const unit = Math.min(w, h * 1.5);
  return (i, o) => {
    const onRoad = i >= ground;
    let x: number;
    let z: number;
    if (onRoad) {
      z = (R1[i] + t * 0.012) % 1;
      x = road(i & 3, z) + bell(i) * 0.012;
    } else {
      z = Math.floor(i / cols) / rows;
      x = ((i % cols) / (cols - 1) - 0.5) * 2.5;
    }
    let near = 9;
    for (let k = 0; k < 4; k++) near = Math.min(near, Math.abs(x - road(k, z)));
    const y = hill(x, z * 2) * 0.24 * smooth(0.02, 0.4, near);
    const zz = z - 0.5;
    const X = x * ct + zz * st;
    const Z = zz * ct - x * st;
    const depth = 1.4 + Z * 1.2;
    const k = (unit * 0.78) / depth;
    o[0] = w / 2 + X * k;
    o[1] = h * 0.02 + (0.66 - y) * k;
    const lit = Math.exp(-(((z - beam) / 0.09) ** 2));
    const edge =
      (1 - smooth(0.8, 1.22, Math.abs(x))) *
      smooth(0, 0.08, z) *
      (1 - smooth(0.9, 1, z));
    if (onRoad) {
      paint(
        o,
        c.teal,
        (1.9 + lit * 1.3) * (1.5 / depth),
        edge * (0.6 + 0.4 * lit),
      );
      blend(o, c.mint, lit);
    } else {
      paint(
        o,
        c.sand,
        (1.35 + lit) * (1.5 / depth),
        edge * (0.42 + 0.55 * lit),
      );
      blend(o, c.cream, lit);
    }
  };
};

/* ---- Relationships ----
   Something small in the middle that nobody has backed yet. One by one people
   connect to it, what they have flows in, and it grows. */
const PEOPLE = 9;
export const backers: Form = ({ w, h, t, p, n, colors: c }) => {
  const u = Math.min(w, h * 1.1) / 2;
  const each = Math.floor((n * 0.42) / PEOPLE);
  const crowd = each * PEOPLE;
  const lines = Math.floor(n * 0.28);
  const joined = (k: number) => smooth(0.14 + k * 0.035, 0.22 + k * 0.035, p);
  const grown = smooth(0.16, 0.54, p);
  const spots = Array.from({ length: PEOPLE }, (_, k) => {
    const a = k * GOLDEN * 1.9 + 0.5 + 0.05 * Math.sin(t * 0.3 + k);
    const a2 = (k / PEOPLE) * TAU + 0.35 + 0.05 * Math.sin(t * 0.3 + a);
    const r = u * (0.76 + 0.13 * Math.sin(k * 2.4));
    return [w / 2 + r * Math.cos(a2) * 1.08, h / 2 + r * Math.sin(a2) * 0.92];
  });
  return (i, o) => {
    if (i < crowd) {
      const k = i % PEOPLE;
      const j = Math.floor(i / PEOPLE);
      const r = Math.sqrt(j / each) * u * (0.075 + 0.02 * (k % 3));
      const a = j * GOLDEN + t * 0.1;
      o[0] = spots[k][0] + r * Math.cos(a);
      o[1] = spots[k][1] + r * Math.sin(a);
      paint(o, c.sand, 1.8, 0.62);
      blend(o, c.cream, joined(k));
      o[3] = mix(0.5, 0.95, joined(k));
      return;
    }
    if (i < crowd + lines) {
      const k = i % PEOPLE;
      const on = joined(k);
      const s = (R1[i] + t * 0.07) % 1;
      const [x, y] = spots[k];
      const bow = Math.sin(s * Math.PI) * u * 0.1 * (k % 2 ? 1 : -1);
      const dx = w / 2 - x;
      const dy = h / 2 - y;
      const len = Math.hypot(dx, dy) || 1;
      o[0] = x + dx * s - (dy / len) * bow + bell(i) * 2;
      o[1] = y + dy * s + (dx / len) * bow + bell(i) * 2;
      paint(
        o,
        c.teal,
        1.7,
        0.85 * on * smooth(0.06, 0.16, s) * smooth(0, 0.1, on * 1.1 - s),
      );
      return;
    }
    // the thing worth funding: a seed, then a flower
    const m = n - crowd - lines;
    const j = i - crowd - lines;
    const f = j / m;
    const reach = u * mix(0.035, 0.36, grown);
    const a = j * GOLDEN + t * 0.05;
    const petal = 0.78 + 0.22 * Math.cos(a * 8 - t * 0.4) * grown;
    const r = Math.sqrt(f) * reach * mix(1, petal, smooth(0.3, 1, f));
    o[0] = w / 2 + r * Math.cos(a);
    o[1] = h / 2 + r * Math.sin(a);
    paint(o, c.ember, 1.9, mix(0.35, 0.95, grown));
    blend(o, c.cream, (1 - f) ** 3 * grown);
  };
};

/* ---- A shared language ----
   Everything arrives as noise. It passes through one lens, and comes out in
   order, with the things that build up life lit. */
export const lens: Form = ({ w, h, t, p, n, colors: c }) => {
  const glass = Math.floor(n * 0.2);
  const mid = w * 0.47;
  const tall = h * 0.4;
  const lanes = 15;
  const open = smooth(0.08, 0.4, p);
  return (i, o) => {
    if (i < glass) {
      const v = R1[i] * 2 - 1;
      const side = i & 1 ? 1 : -1;
      const fat = w * 0.075 * (1 - v * v);
      const rim = R2[i] < 0.7;
      o[0] = mid + (rim ? side : (R3[i] * 2 - 1) * 0.94) * fat;
      o[1] = h / 2 + v * tall;
      paint(o, c.mint, rim ? 2 : 1.4, rim ? 0.95 : 0.3);
      return;
    }
    const s = (R1[i] + t * (0.018 + 0.006 * R2[i])) % 1;
    const x = s * w;
    const past = smooth(mid - w * 0.02, mid + w * 0.17, x) * open;
    const lane = Math.floor(R3[i] * lanes);
    const kept = lane % 5 === 1 || lane % 5 === 3;
    const wild =
      (R3[i] - 0.5) * 1.02 +
      0.05 * Math.sin(t * 0.5 + i) +
      0.07 * Math.sin(s * 19 + R2[i] * TAU);
    const tidy = ((lane + 0.5) / lanes - 0.5) * 0.76;
    // light bends to the middle of the lens on the way in
    const pinch = mix(1, 0.72, smooth(w * 0.2, mid, x) * (1 - past));
    o[0] = x;
    o[1] = h / 2 + mix(wild * pinch, tidy, past) * h * 0.92;
    const tint = R2[i] < 0.34 ? c.ember : R2[i] < 0.62 ? c.iris : c.sand;
    const ends = smooth(0, 0.07, s) * (1 - smooth(0.93, 1, s));
    paint(o, tint, 1.9, ends * 0.72);
    blend(o, kept ? c.teal : c.stone, past);
    o[3] = ends * mix(0.72, kept ? 1 : 0.4, past);
    o[2] = mix(1.9, kept ? 2.4 : 1.6, past);
  };
};

/* ---- The zine ----
   Issue 01's own cover, one particle for each speck of ink. */
export const zine: Form = ({ w, h, t, p, n, colors: c, cover }) => {
  const tall = Math.min(h * 0.98, (w * 0.98 * 3) / 2);
  const wide = (tall * 2) / 3;
  const left = (w - wide) / 2;
  const top = (h - tall) / 2;
  const frame = Math.floor(n * 0.07);
  const dot = clamp((tall / 520) * 2.35 * Math.sqrt(MAX / n), 1.5, 3);
  const loose = (1 - smooth(0.12, 0.38, p)) * 26;
  return (i, o) => {
    if (i < frame || !cover) {
      const s = ((i % frame) / frame) * 2 * (wide + tall);
      let x = 0;
      let y = 0;
      if (s < wide) x = s;
      else if (s < wide + tall) [x, y] = [wide, s - wide];
      else if (s < 2 * wide + tall) [x, y] = [2 * wide + tall - s, tall];
      else y = 2 * (wide + tall) - s;
      o[0] = left + x;
      o[1] = top + y;
      paint(o, c.ember, 1.3, i < frame ? 0.55 : 0);
      return;
    }
    const k = (i - frame) * 5;
    const drift = loose * (0.3 + R1[i]);
    o[0] = left + cover[k] * wide + Math.cos(t * 0.4 + i) * drift;
    o[1] = top + cover[k + 1] * tall + Math.sin(t * 0.5 + i * 1.3) * drift;
    o[2] = dot;
    o[3] = 0.96;
    o[4] = cover[k + 2];
    o[5] = cover[k + 3];
    o[6] = cover[k + 4];
  };
};

/* ---- 3,715 projects ---- */
export const projects: Form = ({ w, h, t, p, colors: c }) => {
  const R = Math.min(w, h) * 0.485;
  const shown = smooth(0.05, 0.42, p) * PROJECTS * 1.02;
  const dot = clamp((R / Math.sqrt(PROJECTS)) * 0.92, 1.5, 4.6);
  return (i, o) => {
    const f = Math.sqrt((i + 0.5) / PROJECTS);
    const a = i * GOLDEN + t * 0.012;
    o[0] = w / 2 + R * f * Math.cos(a);
    o[1] = h / 2 + R * f * Math.sin(a);
    const wave = 0.5 + 0.5 * Math.sin(f * 11 - t * 0.7);
    paint(o, c.teal, dot, i < PROJECTS ? smooth(0, 60, shown - i) : 0);
    blend(o, c.cream, 0.15 + 0.7 * wave);
  };
};

/* ---- The compass ----
   Contour lines underneath, and a needle that settles on the Join button. */
export const compass: Form = ({ w, h, t, p, n, aim, colors: c }) => {
  const R = Math.min(w, h) * 0.47;
  const rim = Math.floor(n * 0.16);
  const ticks = Math.floor(n * 0.12);
  const land = Math.floor(n * 0.4);
  const settle = smooth(0.1, 0.62, p);
  const a =
    aim +
    (1 - settle) * 2.3 +
    0.5 * (1 - settle) * Math.sin(t * 1.6) +
    0.018 * Math.sin(t * 0.9);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return (i, o) => {
    if (i < rim) {
      const b = (i / rim) * TAU;
      const r = R * (i & 1 ? 1 : 0.965);
      o[0] = w / 2 + r * Math.cos(b);
      o[1] = h / 2 + r * Math.sin(b);
      paint(o, c.sand, 1.5, i & 1 ? 0.85 : 0.4);
      return;
    }
    if (i < rim + ticks) {
      const k = (i - rim) % 72;
      const s = Math.floor((i - rim) / 72) / Math.ceil(ticks / 72);
      const long = k % 18 === 0 ? 0.13 : k % 6 === 0 ? 0.075 : 0.035;
      const r = R * (0.94 - long * s);
      const b = (k / 72) * TAU;
      o[0] = w / 2 + r * Math.cos(b);
      o[1] = h / 2 + r * Math.sin(b);
      paint(o, c.cream, k % 18 ? 1.3 : 1.9, k % 6 ? 0.45 : 0.9);
      return;
    }
    if (i < rim + ticks + land) {
      const j = i - rim - ticks;
      const ring = j % 9;
      const b = (Math.floor(j / 9) / Math.floor(land / 9)) * TAU;
      const base = (ring + 1.2) / 10.4;
      const r =
        R *
        0.8 *
        base *
        (1 +
          0.16 * Math.sin(b * 2 + ring * 0.35 + 1) +
          0.09 * Math.sin(b * 3 - ring * 0.5) +
          0.04 * Math.sin(b * 5 + ring + t * 0.12));
      o[0] = w / 2 + r * Math.cos(b) + R * 0.05 * (1 - base);
      o[1] = h / 2 + r * Math.sin(b) - R * 0.06 * (1 - base);
      paint(o, c.stone, 1.3, 0.62);
      return;
    }
    // the needle: a long thin diamond, lit at the end that points the way
    const s = R1[i] * 2 - 1;
    const half = R * 0.075 * (1 - Math.abs(s));
    const x = s * R * 0.8;
    const y = (R2[i] * 2 - 1) * half;
    o[0] = w / 2 + x * ca - y * sa;
    o[1] = h / 2 + x * sa + y * ca;
    paint(o, s > 0 ? c.teal : c.cream, 2, s > 0 ? 0.98 : 0.5);
    if (s > 0 && y > 0) blend(o, c.mint, 0.75);
  };
};

export const forms = {
  forks,
  terrain,
  backers,
  lens,
  zine,
  projects,
  compass,
} satisfies Record<string, Form>;
export type FormName = keyof typeof forms;
