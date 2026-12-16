// A bowl of ingredients you can stir: WebGL draws every grain, this file moves them.
// All bowls on a page share one GL context and copy their frame into their own 2D canvas.
import { KINDS, Kind } from "./recipes"

type Rgb = [number, number, number]
interface Look {
  size: number
  color: Rgb
  gloss: number
  share: number
}

const LOOKS: Record<Kind, Look> = {
  rice: { size: 0.044, color: [0.99, 0.96, 0.9], gloss: 0.35, share: 3.4 },
  lentil: { size: 0.034, color: [0.5, 0.27, 0.13], gloss: 0.5, share: 2.6 },
  macaroni: { size: 0.056, color: [0.98, 0.83, 0.47], gloss: 0.5, share: 1.7 },
  chickpea: { size: 0.056, color: [0.93, 0.71, 0.38], gloss: 0.35, share: 1.1 },
  onion: { size: 0.078, color: [0.62, 0.28, 0.08], gloss: 0.7, share: 1 },
  tomato: { size: 0.07, color: [0.9, 0.13, 0.07], gloss: 1, share: 0.9 },
  herb: { size: 0.08, color: [0.2, 0.55, 0.17], gloss: 0.25, share: 0.8 },
  chili: { size: 0.054, color: [0.93, 0.16, 0.1], gloss: 0.9, share: 0.5 },
  olive: { size: 0.058, color: [0.27, 0.2, 0.27], gloss: 1, share: 0.8 },
  cheese: { size: 0.092, color: [0.99, 0.92, 0.74], gloss: 0.3, share: 0.8 },
  meat: { size: 0.112, color: [0.64, 0.32, 0.15], gloss: 0.6, share: 1.1 },
  nut: { size: 0.06, color: [0.8, 0.5, 0.25], gloss: 0.3, share: 0.9 },
  pastry: { size: 0.09, color: [0.95, 0.68, 0.3], gloss: 0.3, share: 1.2 },
  pickle: { size: 0.076, color: [0.55, 0.69, 0.21], gloss: 0.8, share: 0.7 },
  citrus: { size: 0.1, color: [1, 0.78, 0.13], gloss: 0.8, share: 0.5 },
  berry: { size: 0.046, color: [0.74, 0.03, 0.17], gloss: 1.2, share: 1.2 },
}

const VERTEX = `#version 300 es
in vec2 corner;
in vec4 place; // x, y, height, radius
in vec3 spin;  // angle, kind, seed
in vec4 tint;  // rgb, gloss
uniform float scale;
out vec2 p; out vec2 turn; flat out float kind; flat out float seed; flat out vec4 color; flat out float lift;
void main() {
  p = corner * 1.5;
  turn = vec2(cos(spin.x), sin(spin.x));
  kind = spin.y; seed = spin.z; color = tint; lift = place.z;
  float grow = 1.0 + place.z * .55;
  vec2 at = p * place.w * grow;
  at = vec2(at.x * turn.x - at.y * turn.y, at.x * turn.y + at.y * turn.x);
  vec2 center = place.xy * (1.0 + place.z * .25) + vec2(0., place.z * .16);
  gl_Position = vec4((center + at) * scale, 0., 1.);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; in vec2 turn; flat in float kind; flat in float seed; flat in vec4 color; flat in float lift;
uniform vec2 light;
out vec4 outColor;

float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float capsule(vec2 q, float len) { q.x -= clamp(q.x, -len, len); return length(q); }
float box(vec2 q, vec2 b, float r) { q = abs(q) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float lens(vec2 q, float r, float d) { q = abs(q); return length(vec2(q.x, q.y + d)) - r; }

// Outline of each ingredient: negative inside. Bevel decides how round it is.
float outline(vec2 q) {
  int k = int(kind + .5);
  if (k == 0) return capsule(q, .62) - .25 + .05 * q.x * q.x;
  if (k == 1) return length(q) - .88;
  if (k == 2) return abs(length(q) - .58) - .32;
  if (k == 3) return min(length(q) - .82, length(q - vec2(.66, .0)) - .28);
  if (k == 4) { float a = atan(q.y, q.x); float w = .13 + .05 * sin(a * 5. + seed * 20.);
    return max(abs(length(q) - .7 - .06 * sin(a * 3. + seed * 9.)) - w, abs(a) * .6 - .9 - seed * .6); }
  if (k == 5) return box(q, vec2(.68, .6), .24);
  if (k == 6) return lens(q, 1.16, .72) + .02 * sin(q.x * 26.);
  if (k == 7) return abs(length(q) - .68) - .17;
  if (k == 8) return abs(length(q) - .58) - .33;
  if (k == 9) return box(q, vec2(.74, .64), .1);
  if (k == 10) return box(q + vec2(0., .06 * sin(q.x * 2. + seed * 6.)), vec2(.86, .46), .3) + .06 * noise(q * 5. + seed * 40.);
  if (k == 11) return lens(q, 1.06, .56);
  if (k == 12) return length(q) - .68 - .26 * noise(vec2(atan(q.y, q.x) * 1.6 + 5., seed * 30.));
  return length(q) - .86;
}
float bevel() {
  int k = int(kind + .5);
  if (k == 0) return .27; if (k == 1) return .86; if (k == 3) return .82; if (k == 4) return .14;
  if (k == 5) return .34; if (k == 6) return .5; if (k == 7) return .17; if (k == 9) return .16;
  if (k == 10) return .3; if (k == 11) return .46; if (k == 13 || k == 14) return .16; if (k == 15) return .86;
  return .32;
}
float relief(vec2 q) {
  int k = int(kind + .5);
  float w = bevel(), t = clamp(-outline(q) / w, 0., 1.);
  float h = sqrt(1. - (1. - t) * (1. - t)) * w;
  if (k == 1) h *= .55;
  if (k == 6) h = h * .3 + .05 * smoothstep(.0, .06, abs(q.y)) - .03 * abs(sin(q.x * 9. - abs(q.y) * 7.));
  if (k == 3) h -= .14 * (1. - smoothstep(.0, .12, abs(q.y))) * smoothstep(-.2, .5, q.x);
  if (k == 10 || k == 12) h += .12 * noise(q * 4. + seed * 50.);
  if (k == 11) h += .05 * noise(vec2(q.x * 3., q.y * 16.) + seed * 9.);
  return h;
}
void main() {
  float d = outline(p), aa = fwidth(d) * .9 + .001;
  float body = smoothstep(aa, -aa, d);
  // The shadow always falls away from the light, however the grain is turned.
  vec2 away = -normalize(light + .0001) * (.16 + lift * .9);
  away = vec2(away.x * turn.x + away.y * turn.y, -away.x * turn.y + away.y * turn.x);
  float shade = .62 * (1. - smoothstep(-.25, .34 + lift, outline(p - away))) / (1. + lift * 2.);
  if (body < .004 && shade < .004) discard;

  vec2 e = vec2(.03, 0.);
  float h = relief(p);
  vec3 n = normalize(vec3(h - relief(p + e.xy), h - relief(p + e.yx), .03));
  n.xy = vec2(n.x * turn.x - n.y * turn.y, n.x * turn.y + n.y * turn.x);

  vec3 c = color.rgb;
  int k = int(kind + .5);
  float len = length(p);
  c *= .88 + .24 * noise(p * 3. + seed * 70.);
  if (k == 6) c = mix(c, vec3(.62, .82, .4), .5 * (1. - smoothstep(.0, .05, abs(p.y))));
  if (k == 9) c = mix(c, vec3(.52, .25, .07), .8 * smoothstep(.45, .8, sin(p.x * 9. + seed * 6.)) * smoothstep(.1, .4, noise(p * 4. + seed * 8.)));
  if (k == 10) c = mix(c, vec3(.2, .07, .03), .6 * smoothstep(.45, .8, noise(p * 3.4 + seed * 33.)));
  if (k == 12) c = mix(c, vec3(.66, .32, .08), .7 * smoothstep(.45, .85, noise(p * 3. + seed * 21.)));
  if (k == 13) c = mix(vec3(.86, .9, .52), c * .75, smoothstep(.52, .84, len)) - .12 * smoothstep(.6, .9, sin(atan(p.y, p.x) * 9.)) * smoothstep(.15, .3, len) * (1. - smoothstep(.4, .55, len));
  if (k == 14) { float seg = abs(sin(atan(p.y, p.x) * 4.)); float pulp = smoothstep(.1, .3, seg * len * 1.4) * (1. - smoothstep(.64, .7, len));
    c = mix(mix(vec3(1., .95, .78), color.rgb, smoothstep(.74, .82, len)), color.rgb * 1.02, pulp); }
  if (k == 15) c += vec3(.3, .02, .06) * smoothstep(.2, .9, len);

  vec3 l = normalize(vec3(light, .95));
  float diff = max(dot(n, l), 0.);
  vec3 halfway = normalize(l + vec3(0., 0., 1.));
  float spec = pow(max(dot(n, halfway), 0.), 46.) * color.a * .75;
  vec3 lit = c * (vec3(.56, .5, .48) + .72 * diff) + vec3(1., .96, .9) * spec + c * vec3(.5, .16, .2) * pow(1. - max(n.z, 0.), 2.) * .35;
  float alpha = body + shade * (1. - body);
  outColor = vec4(lit * body, alpha);
}`

const BOWL_VERTEX = `#version 300 es
in vec2 corner; out vec2 p; uniform float scale;
void main() { p = corner / scale; gl_Position = vec4(corner, 0., 1.); }`

const BOWL_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 outColor;
uniform vec2 light; uniform vec3 rim; uniform vec3 sauce; uniform float full;
float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 v) { vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main() {
  float r = length(p), aa = fwidth(r);
  vec2 out2 = p / max(r, .001);
  vec3 l = normalize(vec3(light, .95));
  float body = smoothstep(1. + aa, 1. - aa, r);
  float drop = .42 * (1. - smoothstep(.86, 1.16, length(p + normalize(light + .0001) * .07)));

  float edge = clamp((r - .925) / .075, 0., 1.);       // rolled rim
  float wall = smoothstep(.62, .925, r);               // inner wall
  vec3 n = r > .925 ? normalize(vec3(out2 * (edge * 2. - 1.) * 1.1, 1.)) : normalize(vec3(-out2 * wall * 1.25, 1.));
  vec3 enamel = r > .925 ? rim : vec3(1., .975, .98);
  float diff = max(dot(n, l), 0.);
  float spec = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 60.);
  vec3 c = enamel * (.52 + .55 * diff) + spec * .55;
  c *= r > .925 ? 1. : mix(1., .78, smoothstep(.8, .925, r));

  float wet = noise(p * 9.) * .5 + noise(p * 24.) * .5;
  float pool = (1. - smoothstep(.74, .86, r + wet * .04)) * smoothstep(.45, .95, full);
  c = mix(c, sauce * (.5 + .5 * wet) + pow(wet, 8.) * .4, pool);
  outColor = vec4(c * body, body + drop * (1. - body));
}`

const SCALE = 0.86 // bowl radius within its canvas; the rest is room for shadow and flying grains
const REACH = 0.83

interface Renderer {
  canvas: HTMLCanvasElement
  draw(bowl: Scene | null, data: Float32Array, count: number, px: number, light: [number, number], scale: number): void
}
interface Scene {
  rim: Rgb
  sauce: Rgb
  full: number
}

let shared: Renderer | null | undefined

function renderer(): Renderer | null {
  if (shared !== undefined) return shared
  shared = createRenderer()
  return shared
}

function createRenderer(): Renderer | null {
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!context) return null
  const gl = context
  // A lost context comes back empty, so rebuild everything on the next frame.
  canvas.addEventListener("webglcontextlost", () => (shared = undefined), { once: true })

  function program(vertex: string, fragment: string) {
    const made = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(made, shader)
    }
    gl.bindAttribLocation(made, 0, "corner")
    gl.linkProgram(made)
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(made), ...gl.getAttachedShaders(made)!.map((s) => gl.getShaderInfoLog(s)))
      return null
    }
    return made
  }
  const grains = program(VERTEX, FRAGMENT)
  const bowls = program(BOWL_VERTEX, BOWL_FRAGMENT)
  if (!grains || !bowls) return null

  const corners = gl.createBuffer()
  const instances = gl.createBuffer()
  const array = gl.createVertexArray()
  gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ARRAY_BUFFER, instances)
  for (const [name, size, offset] of [["place", 4, 0], ["spin", 3, 4], ["tint", 4, 7]] as const) {
    const at = gl.getAttribLocation(grains, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE * 4, offset * 4)
    gl.vertexAttribDivisor(at, 1)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const uniform = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name)
  const at = {
    light: uniform(grains, "light"), scale: uniform(grains, "scale"),
    bowlLight: uniform(bowls, "light"), bowlScale: uniform(bowls, "scale"),
    rim: uniform(bowls, "rim"), sauce: uniform(bowls, "sauce"), full: uniform(bowls, "full"),
  }

  return {
    canvas,
    draw(scene, data, count, px, light, scale) {
      if (canvas.width < px) canvas.width = canvas.height = px
      gl.viewport(0, 0, px, px)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (scene) {
        gl.useProgram(bowls)
        gl.uniform2f(at.bowlLight, ...light)
        gl.uniform1f(at.bowlScale, scale)
        gl.uniform3f(at.rim, ...scene.rim)
        gl.uniform3f(at.sauce, ...scene.sauce)
        gl.uniform1f(at.full, scene.full)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      if (!count) return
      gl.useProgram(grains)
      gl.uniform2f(at.light, ...light)
      gl.uniform1f(at.scale, scale)
      gl.bindBuffer(gl.ARRAY_BUFFER, instances)
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * STRIDE), gl.DYNAMIC_DRAW)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
    },
  }
}

const STRIDE = 11

interface Grain {
  kind: number
  tag: string
  x: number; y: number; z: number
  vx: number; vy: number; vz: number
  angle: number; spin: number
  r: number; size: number
  layer: number
  seed: number
  tint: [number, number, number, number]
  wait: number
  leaving: boolean
}

/** One dish in a bowl. `amount` is 1 for a full bowl. */
export interface Portion {
  tag: string
  kinds: Kind[]
  amount: number
}

export interface BowlOptions {
  rim: Rgb
  grain?: number
}

const LAYERS = 3
const running = new Set<Bowl>()
let frame = 0
let last = 0

function tick(now: number) {
  const step = Math.min((now - last) / 16.7, 2.2) || 1
  last = now
  for (const bowl of running) if (!bowl.advance(step)) running.delete(bowl)
  frame = running.size ? requestAnimationFrame(tick) : 0
}

export class Bowl {
  private grains: Grain[] = []
  private data = new Float32Array(0)
  private spoon = { x: 9, y: 9, vx: 0, vy: 0 }
  private light: [number, number] = [-0.45, 0.6]
  private aim: [number, number] = [-0.45, 0.6]
  private calm = 0
  private full = 0
  private px = 0
  private area: number[] = Array(LAYERS).fill(0)
  visible = true

  constructor(private canvas: HTMLCanvasElement, private options: BowlOptions) {}

  /** Match the bowl to these portions: new food falls in, removed food shrinks away. */
  fill(portions: Portion[], how: "settled" | "poured") {
    const wanted = new Set(portions.map((portion) => portion.tag))
    for (const grain of this.grains) if (!wanted.has(grain.tag)) this.leave(grain)
    let order = 0
    for (const portion of portions) {
      const mine = this.grains.filter((grain) => grain.tag === portion.tag && !grain.leaving)
      const total = portion.kinds.reduce((sum, kind) => sum + LOOKS[kind].share, 0)
      const target = portion.kinds.map((kind) =>
        Math.round((portion.amount * 760 * LOOKS[kind].share) / total / (this.options.grain ?? 1) ** 2))
      const missing: Kind[] = []
      portion.kinds.forEach((kind, index) => {
        const have = mine.filter((grain) => grain.kind === KINDS.indexOf(kind))
        have.slice(target[index]).forEach((grain) => this.leave(grain))
        for (let i = have.length; i < target[index]; i++) missing.push(kind)
      })
      // Mixed up, so a bowl that fills early still holds some of everything.
      for (const kind of missing.sort(() => Math.random() - 0.5)) {
        this.add(kind, portion.tag, how === "poured" ? (order++ % 260) * 0.2 : -1)
      }
    }
    if (how === "settled") {
      this.grains = this.grains.filter((grain) => !grain.leaving)
      this.full = this.fullness()
      for (let i = 0; i < 36; i++) this.separate()
      this.paint()
    } else this.wake()
  }

  private fullness() {
    return Math.min(1, this.grains.filter((grain) => !grain.leaving).length / 130)
  }

  private leave(grain: Grain) {
    if (grain.leaving) return
    grain.leaving = true
    this.area[grain.layer] -= (grain.size * 0.85) ** 2
  }

  private add(kind: Kind, tag: string, wait: number) {
    const look = LOOKS[kind]
    const size = look.size * (this.options.grain ?? 1) * (0.85 + Math.random() * 0.3)
    const footprint = (size * 0.85) ** 2
    // Small grains sink, big pieces sit on top, as they do in a real bowl.
    const first = look.size < 0.05 ? 0 : look.size < 0.07 ? 1 : 2
    const layer = [first, 0, 1, 2].find((l) => this.area[l] + footprint < 0.72 * REACH * REACH && (l === 0 || this.area[l - 1] > 0.2))
    if (layer === undefined) return false
    this.area[layer] += footprint
    const turn = Math.random() * Math.PI * 2
    const far = Math.sqrt(Math.random()) * (REACH - size)
    const shade = 0.8 + layer * 0.1
    const jitter = () => shade * (0.93 + Math.random() * 0.14)
    this.grains.push({
      kind: KINDS.indexOf(kind), tag, layer, size, r: size,
      x: Math.cos(turn) * far, y: Math.sin(turn) * far, z: wait < 0 ? 0 : 1.7,
      vx: 0, vy: 0, vz: 0,
      angle: Math.random() * 6.28, spin: wait < 0 ? 0 : (Math.random() - 0.5) * 0.3,
      seed: Math.random(), wait: Math.max(0, wait), leaving: false,
      tint: [look.color[0] * jitter(), look.color[1] * jitter(), look.color[2] * jitter(), look.gloss],
    })
    return true
  }

  wake() {
    this.calm = 0
    if (!running.has(this)) running.add(this)
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  stop() {
    running.delete(this)
  }

  /** Pointer position in bowl units; the bowl edge is 1. */
  stir(x: number, y: number) {
    const spoon = this.spoon
    if (spoon.x < 5) {
      const speed = Math.hypot(x - spoon.x, y - spoon.y)
      const limit = speed > 0.14 ? 0.14 / speed : 1
      spoon.vx = (x - spoon.x) * limit
      spoon.vy = (y - spoon.y) * limit
    }
    spoon.x = x
    spoon.y = y
    this.look(x, y)
    this.wake()
  }

  /** Move the light without touching the food. */
  look(x: number, y: number) {
    this.aim = [Math.max(-1, Math.min(1, x)) * 0.75, Math.max(-1, Math.min(1, y)) * 0.75]
    this.wake()
  }

  rest() {
    this.spoon = { x: 9, y: 9, vx: 0, vy: 0 }
  }

  toss(x = 0, y = 0, reach = 0.5) {
    for (const grain of this.grains) {
      const distance = Math.hypot(grain.x - x, grain.y - y)
      if (grain.wait > 0 || distance > reach) continue
      const push = 1 - distance / reach
      grain.vz = (0.035 + Math.random() * 0.06) * (0.4 + push)
      grain.vx += (grain.x - x) * 0.05 * push + (Math.random() - 0.5) * 0.014
      grain.vy += (grain.y - y) * 0.05 * push + (Math.random() - 0.5) * 0.014
      grain.spin = (Math.random() - 0.5) * 0.45
    }
    this.wake()
  }

  advance(step: number): boolean {
    if (!this.visible) return false
    const spoon = this.spoon
    let busy = 0
    const drag = 0.9 ** step
    for (const grain of this.grains) {
      if (grain.wait > 0) {
        grain.wait -= step
        busy = 1
        continue
      }
      if (grain.leaving) {
        grain.r -= 0.004 * step
        busy = 1
      }
      if (grain.z > 0 || grain.vz > 0) {
        grain.vz -= 0.0042 * step
        grain.z += grain.vz * step
        if (grain.z <= 0) {
          grain.z = 0
          grain.vz = grain.vz < -0.04 ? -grain.vz * 0.22 : 0
          grain.spin *= 0.4
        }
        busy = 1
      } else {
        const dx = grain.x - spoon.x
        const dy = grain.y - spoon.y
        const distance = Math.hypot(dx, dy)
        if (distance < 0.5) {
          const near = (1 - distance / 0.5) ** 2 * (0.5 + grain.layer * 0.25)
          const speed = Math.hypot(spoon.vx, spoon.vy)
          grain.vx += (spoon.vx * 0.34 + (dx / (distance + 0.01)) * speed * 0.2) * near * step
          grain.vy += (spoon.vy * 0.34 + (dy / (distance + 0.01)) * speed * 0.2) * near * step
          grain.spin += (dx * spoon.vy - dy * spoon.vx) * near * 1.4 * step
        }
      }
      grain.vx *= drag
      grain.vy *= drag
      grain.spin *= grain.z > 0 ? 1 : drag
      grain.x += grain.vx * step
      grain.y += grain.vy * step
      grain.angle += grain.spin * step
      busy = Math.max(busy, Math.abs(grain.vx) + Math.abs(grain.vy))
    }
    spoon.vx *= 0.6 ** step
    spoon.vy *= 0.6 ** step
    this.grains = this.grains.filter((grain) => grain.r > 0.004)
    this.separate()
    this.full += (this.fullness() - this.full) * 0.08 * step
    for (const axis of [0, 1]) {
      const gap = this.aim[axis] - this.light[axis]
      this.light[axis] += gap * 0.12 * step
      if (Math.abs(gap) > 0.01) busy = Math.max(busy, 0.01)
    }
    this.paint()
    this.calm = busy < 0.0008 ? this.calm + 1 : 0
    return this.calm < 12
  }

  private separate() {
    const cell = 0.2 * Math.max(1, this.options.grain ?? 1)
    const width = Math.ceil(2 / cell) + 1
    const buckets: Grain[][] = []
    for (const grain of this.grains) {
      if (grain.z > 0.12 || grain.wait > 0) continue
      const key = ((Math.floor((grain.y + 1) / cell) * width + Math.floor((grain.x + 1) / cell)) * LAYERS) + grain.layer
      ;(buckets[key] ??= []).push(grain)
    }
    const keep = (grain: Grain) => {
      const far = Math.hypot(grain.x, grain.y)
      const limit = REACH - grain.r * 0.8
      if (far > limit) {
        grain.x *= limit / far
        grain.y *= limit / far
      }
    }
    const apart = (a: Grain, b: Grain) => {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const least = (a.r + b.r) * 0.82
      const square = dx * dx + dy * dy
      if (square >= least * least || square === 0) return
      const distance = Math.sqrt(square)
      const push = ((least - distance) / distance) * 0.28
      a.x -= dx * push
      a.y -= dy * push
      b.x += dx * push
      b.y += dy * push
    }
    buckets.forEach((bucket, key) => {
      for (let i = 0; i < bucket.length; i++) {
        for (let j = i + 1; j < bucket.length; j++) apart(bucket[i], bucket[j])
      }
      for (const offset of [1, width - 1, width, width + 1]) {
        const other = buckets[key + offset * LAYERS]
        if (other) for (const a of bucket) for (const b of other) apart(a, b)
      }
    })
    this.grains.forEach(keep)
  }

  paint() {
    const gl = renderer()
    const context = this.canvas.getContext("2d")
    const shown = this.canvas.clientWidth
    if (!gl || !context || !shown) return
    const px = Math.min(1400, Math.round(shown * Math.min(window.devicePixelRatio || 1, 2)))
    if (this.px !== px) this.canvas.width = this.canvas.height = this.px = px
    const ready = this.grains.filter((grain) => grain.wait <= 0)
    ready.sort((a, b) => a.z * 9 + a.layer - (b.z * 9 + b.layer) || a.seed - b.seed)
    if (this.data.length < ready.length * STRIDE) this.data = new Float32Array(ready.length * STRIDE)
    ready.forEach((grain, index) =>
      this.data.set([grain.x, grain.y, grain.z, grain.r, grain.angle, grain.kind, grain.seed, ...grain.tint], index * STRIDE))
    gl.draw({ rim: this.options.rim, sauce: this.sauce(), full: this.full }, this.data, ready.length, px, this.light, SCALE)
    context.clearRect(0, 0, px, px)
    context.drawImage(gl.canvas, 0, gl.canvas.height - px, px, px, 0, 0, px, px)
  }

  private sauce(): Rgb {
    return this.grains.some((grain) => grain.kind === KINDS.indexOf("tomato")) ? [0.55, 0.12, 0.05] : [0.42, 0.24, 0.1]
  }
}

/** The bowl edge, as a share of its canvas: used to map the pointer into bowl units. */
export const BOWL_SCALE = SCALE

const sprites = new Map<Kind, HTMLCanvasElement | null>()

/** A single grain as a small picture, for grains that leave the bowl. */
export function sprite(kind: Kind): HTMLCanvasElement | null {
  if (sprites.has(kind)) return sprites.get(kind)!
  const gl = renderer()
  if (!gl) return null
  const look = LOOKS[kind]
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 96
  gl.draw(null, new Float32Array([0, 0, 0, 0.66, 0.4, KINDS.indexOf(kind), 0.37, ...look.color, look.gloss]), 1, 96, [-0.45, 0.6], 1)
  canvas.getContext("2d")!.drawImage(gl.canvas, 0, gl.canvas.height - 96, 96, 96, 0, 0, 96, 96)
  sprites.set(kind, canvas)
  return canvas
}

export const grainSize = (kind: Kind) => LOOKS[kind].size
