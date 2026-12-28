/**
 * La traversée : une salle de réception que l'on parcourt en trois dimensions.
 *
 * Trois photos, prises de plus en plus près dans l'axe de l'allée, sont projetées sur la géométrie de la salle
 * (murs, sol, plafond, passage) et les tables, chaises, fleurs et rideaux qui en ont été découpés sont dressés
 * à leur vraie distance. La caméra avance donc réellement : ce qui est proche passe, ce qui est loin attend.
 * D'une photo à la suivante, l'image s'ouvre depuis le centre derrière un bord irrégulier et lumineux.
 *
 * WebGL 2 sans bibliothèque. Les planches et les mesures viennent de scripts/build-journey.mjs.
 */
import data from './plates.json'

export type Variant = 'desktop' | 'mobile'
type Vec2 = [number, number]
type Card = { id: string; z: number; sway: number; mirror?: [string, number]; box: number[]; at: number[] }
type Door = { z: number; depth: number; cx: number; radius: number; spring: number; left: number; right: number }
type Plate = {
  f: number; vp: number[]; w: number; h: number; sheet: number; cards: Card[]
  room: { left: number; right: number; top: number; back: number }
  door?: Door; flames?: number[][]
}

const EYE = data.eye
const plates = data.plates as unknown as Record<string, Plate>

/** Combien de fois la salle a grandi (depuis la première photo) quand chaque photo prend le relais, et à la fin. */
const RELAY = {
  desktop: { b: 1.656, c: 2.68, end: 5.3 },
  mobile: { b: 1.625, c: 3.7, end: 6.9 },
} as const
/** Quand le relais commence (juste après la porte pour le premier) et combien il dure, en agrandissement. */
const HANDOVER = {
  desktop: [[1.33, 1.24], [2.68, 1.3]],
  mobile: [[1.35, 1.24], [3.7, 1.3]],
} as const
const INK = '0.0824, 0.0627, 0.0941'   // #151018, la nuit du préchargeur

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const step = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

/* ---------- Programmes ---------- */
const NOISE = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float cloud(vec2 p) { return noise(p) * 0.52 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 3.1) * 0.14 + noise(p * 9.1) * 0.06; }`

/** Commun : un point de la salle (mètres, caméra de la photo à l'origine) vers l'écran. */
const PROJECT = `
  uniform vec3 uCam; uniform vec4 uLens;   // uLens : focale (x, y) et point de fuite (x, y), en unités d'écran −1…1
  vec4 project(vec3 p) { vec3 d = p - uCam; return vec4(d.x * uLens.x + uLens.z * d.z, d.y * uLens.y + uLens.w * d.z, d.z * 0.998 - 0.08, d.z); }`

const ROOM_VS = `#version 300 es
  in vec3 position; in float part; out vec3 vP; flat out float vPart; ${PROJECT}
  void main() { vP = position; vPart = part; gl_Position = project(position); }`
/**
 * La photo, projetée depuis l'endroit où elle a été prise sur la surface qu'elle touche.
 * Hors du cadre de la photo (la caméra est encore en arrière), la salle est prolongée en miroir.
 * Derrière la porte, c'est la deuxième photo qui habille la salle : elle la montre de plus près, sans rien devant.
 */
const ROOM_FS = `#version 300 es
  precision highp float;
  uniform sampler2D tSheet, tInner; uniform vec2 uSize, uVp; uniform float uSheet, uFocal, uTime;
  uniform vec4 uDoor;     // centre x, naissance de l'arc (y), rayon, profondeur
  uniform vec4 uInner;    // la photo de la salle : largeur, hauteur, hauteur de la planche, focale
  uniform vec3 uInnerAt;  // son point de fuite, et de combien elle a été prise plus loin
  uniform vec4 uFrom;     // à partir de quelle distance elle montre le sol, les côtés, le plafond ; et le fond
  in vec3 vP; flat in float vPart; out vec4 o; ${NOISE}
  float fold(float v, float a, float b) { float w = b - a, t = mod(v - a, 2.0 * w); return a + (t > w ? 2.0 * w - t : t); }
  void main() {
    vec3 p = vP, c; float alpha = 1.0;
    if (vPart > 3.5 && vPart < 4.5) {   // le premier mur : le passage est découpé dedans
      vec2 d = p.xy - uDoor.xy;
      float edge = d.y > 0.0 ? length(d) - uDoor.z : abs(d.x) - uDoor.z;
      alpha = smoothstep(0.0, max(fwidth(edge), 1e-4) * 1.5, edge);
      if (alpha <= 0.0) discard;
    }
    if (vPart < 3.5) {
      vec3 q = vec3(p.xy, p.z - uInnerAt.z);
      float from = vPart < 0.5 ? uFrom.x : vPart < 1.5 ? uFrom.y : vPart < 2.5 ? uFrom.z : 0.0;
      if (from > 0.0) q.z = fold(q.z, from, uFrom.w);
      vec2 px = uInnerAt.xy + uInner.w * vec2(q.x, -q.y) / max(q.z, 0.05);
      px = vec2(fold(px.x, 3.0, uInner.x - 3.0), clamp(px.y, 2.0, uInner.y - 2.0));
      vec2 uv = px / uInner.xz;
      // le miroir replie l'image : la finesse se calcule sur la surface, pas sur le pli
      c = textureGrad(tInner, uv, clamp(dFdx(uv), -0.02, 0.02), clamp(dFdy(uv), -0.02, 0.02)).rgb;
    } else {
      vec2 px = clamp(uVp + uFocal * vec2(p.x, -p.y) / max(p.z, 0.05), vec2(1.0), uSize - 1.0);
      c = texture(tSheet, px / vec2(uSize.x, uSheet)).rgb;
    }
    // Le soleil passe dans les feuilles, dehors : les taches de lumière respirent lentement.
    float l = dot(c, vec3(0.3, 0.59, 0.11));
    float leaves = cloud(vec2(p.x * 0.9 + p.z * 0.35, p.z * 0.8 + p.y * 0.9) + vec2(uTime * 0.09, uTime * 0.05));
    c *= 1.0 + (leaves - 0.5) * 0.62 * smoothstep(0.45, 0.95, l);
    o = vec4(c * alpha, alpha);
  }`

const CARD_VS = `#version 300 es
  in vec2 corner; uniform vec4 uBox, uAt; uniform vec2 uVp, uMirror; uniform float uFocal, uZ, uSway, uTime; ${PROJECT}
  out vec2 vPx; out vec2 vK; out float vAhead;
  void main() {
    vec2 a = uBox.xy - vec2(uMirror.x, 0.0), b = uBox.zw + vec2(uMirror.y, 0.0);
    vec2 px = mix(a, b, corner); vPx = px; vK = corner;
    vec3 p = vec3((px.x - uVp.x) * uZ / uFocal, (uVp.y - px.y) * uZ / uFocal, uZ);
    vAhead = uZ - uCam.z;
    gl_Position = project(p);
  }`
const CARD_FS = `#version 300 es
  precision highp float;
  uniform sampler2D tSheet; uniform vec4 uBox, uAt; uniform vec2 uSize, uMirror; uniform float uSheet, uSway, uTime;
  in vec2 vPx; in vec2 vK; in float vAhead; out vec4 o; ${NOISE}
  void main() {
    vec2 px = vPx;
    if (px.x < uBox.x) px.x = 2.0 * uBox.x - px.x;   // un objet coupé par le bord de la photo est prolongé en miroir
    if (px.x > uBox.z) px.x = 2.0 * uBox.z - px.x;
    float high = 1.0 - vK.y, size = uBox.w - uBox.y;
    if (uSway > 1.5) px.x += (sin(uTime * 0.8 + px.y * 0.012) + (noise(vec2(uTime * 0.5, px.y * 0.01)) - 0.5) * 1.6) * high * high * size * 0.006;
    else if (uSway > 0.5) px += vec2(sin(uTime * 0.7 + px.y * 0.011 + px.x * 0.02), 0.3 * sin(uTime * 0.9 + px.x * 0.03)) * sin(3.1416 * clamp(vK.y, 0.0, 1.0)) * size * 0.0055;
    vec2 at = clamp(px, uBox.xy + 0.5, uBox.zw - 0.5) - uBox.xy + uAt.xy;
    vec4 c = texture(tSheet, at / vec2(uSize.x, uSheet));
    float a = c.a * smoothstep(0.16, 0.62, vAhead);   // s'efface juste avant de toucher l'objectif
    float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
    if (uSway > 0.5 && uSway < 1.5) c.rgb *= 1.0 + (cloud(px * 0.006 + uTime * 0.08) - 0.5) * 0.3 * smoothstep(0.4, 0.9, l);
    o = vec4(c.rgb * a, a);
  }`

/** Halo des bougies. */
const FLAME_VS = `#version 300 es
  in vec2 corner; uniform vec3 uAt; uniform float uR; ${PROJECT} out vec2 vL;
  void main() { vL = corner * 2.0 - 1.0; gl_Position = project(uAt + vec3(vL * uR, 0.0)); }`
const FLAME_FS = `#version 300 es
  precision highp float; uniform float uTime, uSeed; in vec2 vL; out vec4 o; ${NOISE}
  void main() {
    float f = 0.72 + 0.28 * noise(vec2(uTime * 5.0, uSeed)) + 0.12 * sin(uTime * 11.0 + uSeed), d = length(vL);
    float g = exp(-d * d * 5.0) * 0.34 + exp(-d * d * 60.0) * 0.8;
    o = vec4(vec3(1.0, 0.72, 0.38) * g * f * smoothstep(1.0, 0.7, d), 0.0);
  }`

/** Poussière dans la lumière et pétales qui tombent : ils tiennent en l'air, la caméra les traverse. */
const AIR_VS = `#version 300 es
  in vec2 corner; in vec4 seed; uniform float uTime, uTravel, uAspect, uSpeed, uPetals, uPx; uniform vec2 uCentre; out vec2 vL; out float vA, vPetal, vShade, vTone;
  void main() {
    vPetal = step(seed.w, uPetals); vL = corner * 2.0 - 1.0; vTone = fract(seed.w * 91.7);
    float deep = 9.0, t = uTime;
    float z = mod(seed.z * deep - uTravel, deep) + 0.15;
    vec3 p = vec3((seed.x - 0.5) * 7.0, 0.0, z);
    float fall = vPetal > 0.5 ? 0.14 + 0.1 * vTone : -0.012;
    p.y = mod(seed.y * 4.2 - t * fall, 4.2) - 1.3;
    p.x += sin(t * (0.5 + vTone * 0.5) + seed.x * 40.0) * (vPetal > 0.5 ? 0.22 : 0.05);
    vec2 c = vec2(p.x / uAspect, p.y) * 1.45 / z + uCentre;
    float a = t * (0.6 + seed.y) + seed.z * 20.0, turn = cos(t * (0.9 + vTone) + seed.x * 30.0);
    float r = vPetal > 0.5 ? 0.034 + 0.02 * seed.y : 0.0035 + 0.004 * vTone;
    vec2 q = vPetal > 0.5 ? mat2(cos(a), sin(a), -sin(a), cos(a)) * (vL * vec2(1.0, 0.25 + 0.75 * abs(turn))) : vL;
    float size = max(r * 1.45 / z, vPetal > 0.5 ? 0.0 : uPx * 1.1);
    vec2 away = c - uCentre; float len = length(away * vec2(uAspect, 1.0));
    vec2 pull = away * uSpeed * 0.05 / z * (vL.x > 0.0 ? 1.0 : 0.0);   // en mouvement, chaque grain s'étire vers le bord
    if (vPetal < 0.5 && len > 0.02) { vec2 dir = normalize(away * vec2(uAspect, 1.0)); q = dir * vL.x + vec2(-dir.y, dir.x) * vL.y; }
    gl_Position = vec4(c + q * size / vec2(uAspect, 1.0) + (vPetal > 0.5 ? vec2(0.0) : pull), 0.0, 1.0);
    vShade = 0.94 + 0.1 * turn;
    vA = smoothstep(0.15, 0.9, z) * smoothstep(deep, deep * 0.55, z) * (vPetal > 0.5 ? 0.95 : 0.34 + 0.4 * seed.x);
  }`
const AIR_FS = `#version 300 es
  precision highp float; in vec2 vL; in float vA, vPetal, vShade, vTone; out vec4 o;
  void main() {
    if (vPetal > 0.5) {
      vec2 p = vL; float w = 0.72 * sqrt(max(0.0, 1.0 - p.y * p.y)) * (0.78 + 0.22 * p.y);
      float d = abs(p.x) - w + 0.12 * smoothstep(0.75, 1.0, p.y) * (1.0 - abs(p.x));
      float a = smoothstep(0.1, -0.06, d) * vA;
      vec3 c = mix(vec3(0.98, 0.92, 0.86), vec3(0.93, 0.78, 0.82), vTone * 0.8) * (vShade + 0.16 * p.y - 0.12 * exp(-p.x * p.x * 40.0));
      o = vec4(c * a, a);
    } else { float a = smoothstep(1.0, 0.0, length(vL)) * vA; o = vec4(vec3(1.0, 0.88, 0.68) * a, 0.0); }
  }`

const SCREEN_VS = `#version 300 es
  in vec2 corner; out vec2 vUv; void main() { vUv = corner; gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`
/** L'objectif : relais d'une photo à l'autre, filé de vitesse, rayons de soleil, voile final, ouverture après le préchargeur. */
const SCREEN_FS = `#version 300 es
  precision highp float;
  uniform sampler2D tA, tB, tAir; uniform float uRelay, uRush, uAspect, uTime, uOpen, uVeil, uSun; uniform vec2 uCentre; in vec2 vUv; out vec4 o; ${NOISE}
  float ragged(vec2 m, float level, float reach) { return length(m) / reach * 1.26 + cloud(m * 3.2 + 4.7) * 0.62 - mix(0.12, 1.95, level); }
  vec3 look(vec2 uv, float show) { vec3 a = texture(tA, uv).rgb; return show > 0.0 ? mix(a, texture(tB, uv).rgb, show) : a; }
  void main() {
    vec2 m = (vUv - uCentre) * vec2(uAspect, 1.0), d = vUv - uCentre;
    float corner = length(vec2(uAspect, 1.0)) * 0.5;
    float show = 0.0; vec3 rim = vec3(0.0);
    if (uRelay > 0.0) {   // la salle suivante s'ouvre dans la précédente
      float e = ragged(m, uRelay, corner * 1.15);
      show = 1.0 - smoothstep(-0.16, 0.05, e);
      float on = smoothstep(0.0, 0.2, uRelay) * (1.0 - smoothstep(0.7, 1.0, uRelay));
      rim = vec3(1.0, 0.74, 0.44) * on * 0.2 * exp(-abs(e + 0.03) / 0.07);
    }
    vec3 c = look(vUv, show);
    float pull = uRush * 0.1 * smoothstep(0.24, 1.0, length(m) / corner);
    if (pull > 0.0004) {
      vec3 sum = vec3(0.0); float jit = hash(gl_FragCoord.xy);
      for (int i = 0; i < 8; i++) sum += look(vUv - d * pull * (float(i) + jit) / 8.0, show);
      c = sum / 8.0;
    }
    c += rim;
    // Rayons obliques, depuis les fenêtres de droite
    vec2 r = vec2(m.x * 0.83 + m.y * -0.56, m.x * 0.56 + m.y * 0.83);
    float beams = smoothstep(0.42, 0.8, cloud(vec2(r.y * 3.4 + 2.0, uTime * 0.035 + r.x * 0.12)));
    c += vec3(1.0, 0.8, 0.54) * beams * uSun * smoothstep(-0.75, 0.85, m.x + m.y * 0.6) * (1.0 - 0.5 * c);
    vec4 air = texture(tAir, vUv); c = c * (1.0 - air.a) + air.rgb;
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
    c *= 1.0 - 0.26 * smoothstep(0.45, 1.15, length(m) / corner) * (1.0 - uVeil);
    // La fin : la lumière du fond de la salle grandit jusqu'au blanc de la page
    if (uVeil > 0.0) {
      float e = length(m * vec2(0.8, 1.0)) / corner + (cloud(m * 2.2 + uTime * 0.03) - 0.5) * 0.5;
      float white = smoothstep(0.0, 1.0, clamp(uVeil * 2.5 - e * 1.25, 0.0, 1.0));
      c = mix(c * (1.0 + 0.5 * uVeil), vec3(1.0), max(white, smoothstep(0.82, 1.0, uVeil)));
    }
    c += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.022 * (1.0 - uVeil);
    if (uOpen < 0.999) {   // après le préchargeur : la nuit se retire par taches, un liseré chaud sur le bord
      float e = ragged(m, uOpen, corner * 1.1);
      c *= mix(0.55, 1.0, uOpen * uOpen);
      vec3 edge = vec3(1.0, 0.72, 0.42) * (0.6 * exp(-max(e, 0.0) / 0.012) + 0.2 * exp(-max(e, 0.0) / 0.07)) * smoothstep(0.0, 0.16, uOpen) * (1.0 - smoothstep(0.8, 1.0, uOpen));
      c = mix(c, vec3(${INK}) + edge, smoothstep(0.0, 0.006, e));
    }
    o = vec4(clamp(c, 0.0, 1.0), 1.0);
  }`

/* ---------- Géométrie ---------- */
/** Surfaces d'une photo, de la plus lointaine à la plus proche. part : 0 sol, 1 côtés, 2 plafond, 3 fond, 4 premier mur, 5 tour du passage. */
function surfaces(plate: Plate) {
  const { room, door } = plate
  const build = (list: [number, number[][]][]) => {
    const out: number[] = []
    for (const [part, [a, b, c, d]] of list) for (const p of [a, b, c, a, c, d]) out.push(...p, part)
    return new Float32Array(out)
  }
  const box = (l: number, r: number, t: number, z0: number, z1: number, back: boolean): [number, number[][]][] => [
    ...(back ? [[3, [[l, -EYE, z1], [r, -EYE, z1], [r, t, z1], [l, t, z1]]] as [number, number[][]]] : []),
    [2, [[l, t, z0], [r, t, z0], [r, t, z1], [l, t, z1]]],
    [1, [[l, -EYE, z0], [l, -EYE, z1], [l, t, z1], [l, t, z0]]],
    [1, [[r, -EYE, z0], [r, -EYE, z1], [r, t, z1], [r, t, z0]]],
    [0, [[l, -EYE, z0], [r, -EYE, z0], [r, -EYE, z1], [l, -EYE, z1]]],
  ]
  const from = door ? door.z : -9
  const far = build(box(room.left, room.right, room.top, from, room.back, true))
  if (!door) return { far, near: null, door: null }
  const k = door.z / plate.f
  const cx = (door.cx - plate.vp[0]) * k, cy = (plate.vp[1] - door.spring) * k, r = door.radius * k
  const ring: [number, number][] = [[cx - r, -EYE]]
  for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 - i / 40); ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) }
  ring.push([cx + r, -EYE])
  const lip: [number, number[][]][] = []
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [ring[i], ring[i + 1]]
    lip.push([5, [[...a, door.z], [...b, door.z], [...b, door.z + door.depth], [...a, door.z + door.depth]]])
  }
  const near = build([
    ...lip,
    [4, [[-9, -EYE, door.z], [9, -EYE, door.z], [9, 6, door.z], [-9, 6, door.z]]],
    ...box(door.left, door.right, 6, -1, door.z, false).filter(([part]) => part !== 2).map(([part, q]) => [part + 6, q] as [number, number[][]]),
  ])
  return { far, near, door: [cx, cy, r, door.depth] }
}

type Loaded = { plate: Plate; texture: WebGLTexture; far: Mesh; near: Mesh | null; door: number[] | null }
type Mesh = { vao: WebGLVertexArrayObject; count: number }
export type JourneyState = { progress: number; velocity: number; open: number; pointer: Vec2; time: number }

export class Journey {
  private gl: WebGL2RenderingContext
  private programs: Record<string, { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }> = {}
  private quad!: Mesh
  private air!: Mesh
  private plates: (Loaded | null)[] = [null, null, null]
  private targets: { frame: WebGLFramebuffer; texture: WebGLTexture }[] = []
  private width = 1
  private height = 1
  private budget: number
  private slow = 0
  private frames = 0
  private canvas: HTMLCanvasElement
  private variant: Variant
  private grains: number

  constructor(canvas: HTMLCanvasElement, variant: Variant) {
    this.canvas = canvas
    this.variant = variant
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL 2 indisponible')
    this.gl = gl
    this.budget = variant === 'mobile' ? 1.7e6 : 3.6e6
    this.grains = variant === 'mobile' ? 170 : 300
    this.setup()
  }

  private setup() {
    const { gl } = this
    const make = (name: string, vs: string, fs: string) => {
      const program = gl.createProgram()!
      for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source); gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${name} : ${gl.getShaderInfoLog(shader)}`)
        gl.attachShader(program, shader)
      }
      for (const [i, attribute] of ['corner', 'position', 'part', 'seed'].entries()) gl.bindAttribLocation(program, i, attribute)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${name} : ${gl.getProgramInfoLog(program)}`)
      const known = new Map<string, WebGLUniformLocation | null>()
      this.programs[name] = { program, at: (u) => { if (!known.has(u)) known.set(u, gl.getUniformLocation(program, u)); return known.get(u)! } }
    }
    make('room', ROOM_VS, ROOM_FS); make('card', CARD_VS, CARD_FS); make('flame', FLAME_VS, FLAME_FS); make('air', AIR_VS, AIR_FS); make('screen', SCREEN_VS, SCREEN_FS)

    const corners = gl.createBuffer()
    const bindCorners = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, corners)
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, corners)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    this.quad = { vao: gl.createVertexArray()!, count: 4 }
    gl.bindVertexArray(this.quad.vao); bindCorners()

    const seeds = new Float32Array(this.grains * 4)
    let s = 17
    for (let i = 0; i < seeds.length; i++) { s = (s * 16807) % 2147483647; seeds[i] = s / 2147483647 }
    this.air = { vao: gl.createVertexArray()!, count: this.grains }
    gl.bindVertexArray(this.air.vao); bindCorners()
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(3, 1)
    gl.bindVertexArray(null)
    this.targets = [0, 1, 2].map(() => ({ frame: gl.createFramebuffer()!, texture: gl.createTexture()! }))
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  }

  /** Reçoit la planche n° index (0, 1, 2). */
  add(index: number, image: ImageBitmap | HTMLImageElement) {
    const { gl } = this
    const plate = plates[`${this.variant}-${'abc'[index]}`]
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    const mesh = (points: Float32Array): Mesh => {
      const vao = gl.createVertexArray()!
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 16, 0)
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 16, 12)
      gl.bindVertexArray(null)
      return { vao, count: points.length / 4 }
    }
    const { far, near, door } = surfaces(plate)
    this.plates[index] = { plate, texture, far: mesh(far), near: near && mesh(near), door }
  }

  get ready() { return this.plates[0] !== null }

  resize() {
    const { gl, canvas } = this
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(this.budget / (W * H)))
    const w = Math.max(2, Math.round(W * ratio)), h = Math.max(2, Math.round(H * ratio))
    if (w === this.width && h === this.height) return
    this.width = canvas.width = w; this.height = canvas.height = h
    for (const { frame, texture } of this.targets) {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /** Si la machine ne suit pas, l'image est dessinée un peu moins finement (jamais l'inverse : pas d'aller-retour). */
  pace(ms: number) {
    if (ms > 200) return
    this.frames++
    if (ms > 24) this.slow++
    if (this.frames < 80) return
    if (this.slow > 28 && this.budget > 5e5) { this.budget *= 0.66; this.resize() }
    this.frames = this.slow = 0
  }

  /** Où se trouve chaque photo quand la salle a grandi `grown` fois : distance parcourue, focale et point de fuite à l'écran. */
  private lens(index: number, grown: number) {
    const { plate } = this.plates[index]!
    const relay = RELAY[this.variant]
    const start = [1, relay.b, relay.c]
    const along = plate.room.back * (1 - start[index] / grown)
    const W = this.canvas.clientWidth || 1, H = this.canvas.clientHeight || 1
    const s = Math.max(W / plate.w, H / plate.h) * 1.035
    const at = (p: Plate): Vec2 => {   // cadrage de la photo : elle couvre l'écran, le haut est privilégié comme dans la mise en page
      const k = Math.max(W / p.w, H / p.h) * 1.035
      return [0.5 + (p.vp[0] - p.w / 2) * k / W, 1 - (-(p.h * k - H) * 0.3 + p.vp[1] * k) / H]
    }
    const all = ['a', 'b', 'c'].map((n) => at(plates[`${this.variant}-${n}`]))
    const g = Math.log(grown), stops = start.map(Math.log)
    let centre = all[2]
    if (g < stops[1]) centre = blend(all[0], all[1], step(0, 1, g / stops[1]))
    else if (g < stops[2]) centre = blend(all[1], all[2], step(0, 1, (g - stops[1]) / (stops[2] - stops[1])))
    return { along, centre, focal: [2 * plate.f * s / W, 2 * plate.f * s / H] as Vec2 }
  }

  private scene(index: number, target: number, grown: number, state: JourneyState) {
    const { gl } = this
    const { plate, texture, far, near, door } = this.plates[index]!
    const { along, centre, focal } = this.lens(index, grown)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.targets[target].frame)
    gl.viewport(0, 0, this.width, this.height)
    gl.clearColor(0.45, 0.36, 0.27, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    const settle = clamp(along / (plate.room.back * 0.25))
    const cam = [state.pointer[0] * mix(0.05, 0.11, settle), state.pointer[1] * -0.035, along]
    // L'objectif compense une partie du déplacement : le fond reste en place, ce qui est près glisse.
    const lens = [focal[0], focal[1], centre[0] * 2 - 1 + cam[0] * focal[0] / (plate.room.back - along) * 0.9, centre[1] * 2 - 1 + cam[1] * focal[1] / (plate.room.back - along) * 0.9]
    const borrowed = !!near && this.plates[1] !== null
    const inner = borrowed ? this.plates[1]! : this.plates[index]!
    const shift = borrowed ? plate.room.back * (1 - 1 / RELAY[this.variant].b) : 0
    const bind = (name: string) => {
      const p = this.programs[name]
      gl.useProgram(p.program)
      gl.uniform3f(p.at('uCam'), cam[0], cam[1], cam[2]); gl.uniform4f(p.at('uLens'), lens[0], lens[1], lens[2], lens[3])
      gl.uniform1i(p.at('tSheet'), 0); gl.uniform2f(p.at('uSize'), plate.w, plate.h); gl.uniform1f(p.at('uSheet'), plate.sheet)
      gl.uniform1f(p.at('uFocal'), plate.f); gl.uniform2f(p.at('uVp'), plate.vp[0], plate.vp[1]); gl.uniform1f(p.at('uTime'), state.time)
      return p
    }
    const room = (mesh: Mesh) => {
      const p = bind('room')
      if (door) gl.uniform4f(p.at('uDoor'), door[0], door[1], door[2], door[3])
      const i = inner.plate
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, inner.texture); gl.activeTexture(gl.TEXTURE0)
      gl.uniform1i(p.at('tInner'), 1); gl.uniform4f(p.at('uInner'), i.w, i.h, i.sheet, i.f); gl.uniform3f(p.at('uInnerAt'), i.vp[0], i.vp[1], shift)
      const reach = plate.room.back - shift
      gl.uniform4f(p.at('uFrom'), EYE * i.f / (i.h - i.vp[1] - 12), i.f * Math.max(-plate.room.left / (i.vp[0] - 6), plate.room.right / (i.w - i.vp[0] - 6)), plate.room.top * i.f / (i.vp[1] - 6), reach)
      gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count)
    }
    const cards = (list: Card[]) => {
      if (!list.length) return
      const p = bind('card')
      gl.bindVertexArray(this.quad.vao)
      for (const card of list) {
        if (card.z - along < 0.16) continue
        gl.uniform4f(p.at('uBox'), card.box[0], card.box[1], card.box[2], card.box[3]); gl.uniform4f(p.at('uAt'), card.at[0], card.at[1], 0, 0)
        gl.uniform2f(p.at('uMirror'), card.mirror?.[0] === 'left' ? card.mirror[1] : 0, card.mirror?.[0] === 'right' ? card.mirror[1] : 0)
        gl.uniform1f(p.at('uZ'), card.z); gl.uniform1f(p.at('uSway'), card.sway)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
    }
    gl.disable(gl.BLEND); room(far)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const front = plate.door ? plate.door.z : Infinity
    cards(plate.cards.filter((c) => (c.z > front || !near) && !(borrowed && c.sway === 1)))
    if (plate.flames) {
      const p = bind('flame')
      gl.bindVertexArray(this.quad.vao)
      plate.flames.forEach(([x, y, z], i) => {
        gl.uniform3f(p.at('uAt'), (x - plate.vp[0]) * z / plate.f, (plate.vp[1] - y) * z / plate.f, z)
        gl.uniform1f(p.at('uR'), 0.26); gl.uniform1f(p.at('uSeed'), i * 7.7); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      })
    }
    if (near) { room(near); cards(plate.cards.filter((c) => c.z <= front)) }
    gl.disable(gl.BLEND)
    return centre
  }

  render(state: JourneyState) {
    const { gl } = this
    if (!this.ready || gl.isContextLost()) return
    const grown = Math.exp(Math.log(RELAY[this.variant].end) * clamp(state.progress))
    // Quelle photo, et laquelle s'ouvre dedans ? Une planche pas encore arrivée est simplement sautée.
    let base = 0, next = -1, open = 0
    HANDOVER[this.variant].forEach(([from, lasts], i) => {
      if (!this.plates[i + 1] || grown < from) return
      const t = clamp(Math.log(grown / from) / Math.log(lasts))
      if (t >= 1) { base = i + 1; next = -1; open = 0 } else { next = i + 1; open = Math.max(t, 0.0001) }
    })
    const veil = step(0.86, 1, state.progress)
    const centre = this.scene(base, 0, grown, state)
    if (next >= 0) this.scene(next, 1, grown, state)

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.targets[2].frame)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const aspect = this.width / this.height
    const rush = clamp(Math.abs(state.velocity) * 2.6)
    const a = this.programs.air
    gl.useProgram(a.program)
    gl.uniform1f(a.at('uTime'), state.time); gl.uniform1f(a.at('uTravel'), Math.log(grown) * 8); gl.uniform1f(a.at('uAspect'), aspect)
    gl.uniform1f(a.at('uSpeed'), rush); gl.uniform1f(a.at('uPetals'), 0.12); gl.uniform1f(a.at('uPx'), 2 / this.height)
    gl.uniform2f(a.at('uCentre'), centre[0] * 2 - 1, centre[1] * 2 - 1)
    gl.bindVertexArray(this.air.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.air.count)
    gl.disable(gl.BLEND)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.width, this.height)
    const p = this.programs.screen
    gl.useProgram(p.program)
    this.targets.forEach(({ texture }, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texture) })
    gl.uniform1i(p.at('tA'), 0); gl.uniform1i(p.at('tB'), 1); gl.uniform1i(p.at('tAir'), 2)
    gl.uniform1f(p.at('uRelay'), next >= 0 ? open : 0); gl.uniform1f(p.at('uRush'), rush); gl.uniform1f(p.at('uAspect'), aspect)
    gl.uniform1f(p.at('uTime'), state.time); gl.uniform1f(p.at('uOpen'), state.open); gl.uniform1f(p.at('uVeil'), veil); gl.uniform1f(p.at('uSun'), 0.13)
    gl.uniform2f(p.at('uCentre'), centre[0], centre[1])
    gl.bindVertexArray(this.quad.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.bindVertexArray(null)
    gl.activeTexture(gl.TEXTURE0)
  }

  dispose() {
    const { gl } = this
    for (const p of this.plates) if (p) gl.deleteTexture(p.texture)
    for (const { frame, texture } of this.targets) { gl.deleteFramebuffer(frame); gl.deleteTexture(texture) }
    for (const { program } of Object.values(this.programs)) gl.deleteProgram(program)
    this.plates = [null, null, null]
  }
}

function blend(a: Vec2, b: Vec2, t: number): Vec2 { return [mix(a[0], b[0], t), mix(a[1], b[1], t)] }
