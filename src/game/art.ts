import type Phaser from 'phaser' // type only: the title screen draws its backdrop with these functions without loading Phaser
import { PLAYER, TILE, VIEW } from '../config'
import { seeded } from '../systems/random'

// Placeholder art, all drawn in code: Kathmandu at dusk.
// Background layers are 960 px wide and tile horizontally (left edge matches right edge).

const W = VIEW.width
const H = VIEW.height

export const PALETTE = {
  skyTop: '#151330',
  skyMid: '#3a2a5c',
  skyLow: '#b8593f',
  horizon: '#e7a15e',
  sun: '#f8cf8a',
  peaks: '#56487a',
  snow: '#d9d3ec',
  hills: '#352a4d',
  city: ['#5d4660', '#6e4d4a', '#48506a', '#7a5f48', '#5a5a6e'],
  cityShade: '#2a2238',
  window: '#ffcf73',
  wire: '#16121f',
  flags: ['#3d7bd9', '#f2f2f2', '#d9453d', '#3fa45b', '#f2c53d'], // prayer flag order: blue, white, red, green, yellow
  asphalt: '#34343f',
  asphaltEdge: '#9a9aa8',
  brick: '#7b3d2f',
  brickDark: '#5e2d23',
  mortar: '#3e2420',
  hoodie: '#2bb3a3',
  hoodieDark: '#1f8579',
  skin: '#c98b5f',
  hair: '#1b1820',
  jeans: '#33405f',
  shoes: '#eeeeee',
  backpack: '#2a2a33',
} as const

/** Parallax layers: texture key, screen y of its top edge, scroll factor. */
export const LAYERS = [
  { key: 'bg-peaks', y: 170, h: 190, factor: 0.06 },
  { key: 'bg-hills', y: 270, h: 170, factor: 0.18 },
  { key: 'bg-city', y: 250, h: 290, factor: 0.42 },
] as const

export function makeArt(scene: Phaser.Scene): void {
  if (scene.textures.exists('tiles')) return
  paint(scene, 'bg-sky', W, H, sky)
  paint(scene, 'bg-peaks', W, LAYERS[0].h, peaks)
  paint(scene, 'bg-hills', W, LAYERS[1].h, hills)
  paint(scene, 'bg-city', W, LAYERS[2].h, city)
  paint(scene, 'bg-haze', W, H, haze)
  paint(scene, 'tiles', TILE * 2, TILE, tiles)
  for (let b = 0; b < BELLY_STAGES; b++) paint(scene, `dev-${b}`, DEV_TEXTURE_WIDTH, PLAYER.height, developer(b))
  paint(scene, 'rebar', TILE, TILE, rebar)
  paint(scene, 'flag-off', 24, 48, (c, w, h) => flag(c, w, h, false))
  paint(scene, 'flag-on', 24, 48, (c, w, h) => flag(c, w, h, true))
  paint(scene, 'finish', 72, 72, finish)
  paint(scene, 'patch', TILE, TILE, patch)
  paint(scene, 'cow', 64, 40, cow)
  paint(scene, 'cow-stand', 64, 60, cowStanding)
  paint(scene, 'bus', 112, 60, microbus)
  paint(scene, 'done-flag', 44, 56, doneFlag)
  paint(scene, 'cookie-banner', 224, 22, cookieBanner)
  paint(scene, 'darkness', W * 2, H * 2, darkness)
  paint(scene, 'bg-sky-monsoon', W, H, monsoonSky)
  paint(scene, 'rain', 128, 128, rain)
  paint(scene, 'water', TILE, TILE, water)
  paint(scene, 'bg-sky-cowork', W, H, coworkSky)
  paint(scene, 'bg-cowork', W, COWORK_LAYER.h, cowork)
  paint(scene, 'bg-sky-night', W, H, nightSky)
  paint(scene, 'bg-office', W, OFFICE_LAYER.h, office)
  paint(scene, 'glow', 256, 256, glow)
  paint(scene, 'bg-sky-trek', W, H, trekSky)
  paint(scene, 'bg-trek', W, TREK_LAYER.h, trek)
  paint(scene, 'bg-wedding', W, WEDDING_LAYER.h, wedding)
  paint(scene, 'bg-highway', W, HIGHWAY_LAYER.h, highway)
  paint(scene, 'bg-tihar', W, TIHAR_LAYER.h, tihar)
}

/** Thursday's near layer: the office, after hours. */
export const OFFICE_LAYER = { key: 'bg-office', y: 230, h: 250, factor: 0.6 } as const

/** Wednesday's near layer: in front of the city, behind the road. */
export const TREK_LAYER = { key: 'bg-trek', y: 300, h: 180, factor: 0.6 } as const
export const COWORK_LAYER = { key: 'bg-cowork', y: 280, h: 200, factor: 0.6 } as const
/** Sunday's near layer: the party palace, lit up for the wedding. */
export const WEDDING_LAYER = { key: 'bg-wedding', y: 290, h: 190, factor: 0.6 } as const
/** Dashain's near layer: the highway out of the valley. */
export const HIGHWAY_LAYER = { key: 'bg-highway', y: 280, h: 200, factor: 0.6 } as const
/** Tihar's near layer: a lane of houses, every one lit. */
export const TIHAR_LAYER = { key: 'bg-tihar', y: 250, h: 230, factor: 0.6 } as const

function paint(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const tex = scene.textures.createCanvas(key, w, h)
  if (!tex) throw new Error(`could not create texture ${key}`)
  draw(tex.context, w, h)
  tex.refresh()
}


export function sky(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, PALETTE.skyTop)
  g.addColorStop(0.45, PALETTE.skyMid)
  g.addColorStop(0.75, PALETTE.skyLow)
  g.addColorStop(1, PALETTE.horizon)
  c.fillStyle = g
  c.fillRect(0, 0, w, h)

  const r = seeded(7)
  c.fillStyle = '#ffffff'
  for (let i = 0; i < 70; i++) {
    c.globalAlpha = 0.2 + r() * 0.6
    c.fillRect(Math.floor(r() * w), Math.floor(r() * h * 0.4), 1, 1)
  }
  // Low sun behind the dust.
  c.globalAlpha = 0.25
  c.fillStyle = PALETTE.sun
  c.beginPath(); c.arc(700, 250, 70, 0, Math.PI * 2); c.fill()
  c.globalAlpha = 0.85
  c.beginPath(); c.arc(700, 250, 34, 0, Math.PI * 2); c.fill()
  c.globalAlpha = 1
}

export function peaks(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = seeded(11)
  const pts: [number, number][] = []
  for (let x = 0; x <= w; x += 40) pts.push([x, 40 + r() * (h - 80)])
  pts[pts.length - 1][1] = pts[0][1] // seamless
  const path = new Path2D()
  path.moveTo(0, h)
  for (const [x, y] of pts) path.lineTo(x, y)
  path.lineTo(w, h)
  path.closePath()
  c.fillStyle = PALETTE.peaks
  c.fill(path)
  // Snow on the tallest peaks only.
  c.save()
  c.clip(path)
  const g = c.createLinearGradient(0, 0, 0, 90)
  g.addColorStop(0, PALETTE.snow)
  g.addColorStop(1, 'rgba(217,211,236,0)')
  c.fillStyle = g
  c.fillRect(0, 0, w, 90)
  c.restore()
}

export function hills(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = PALETTE.hills
  c.beginPath()
  c.moveTo(0, h)
  for (let x = 0; x <= w; x += 8) c.lineTo(x, 70 + Math.sin((x / w) * Math.PI * 4) * 18 + Math.sin((x / w) * Math.PI * 10) * 6)
  c.lineTo(w, h)
  c.fill()

  // Stupa on a hilltop: base, dome, square tower, spire.
  const sx = 300, sy = 62
  c.fillRect(sx - 34, sy - 6, 68, 8)
  c.beginPath(); c.ellipse(sx, sy - 6, 28, 22, 0, Math.PI, 0); c.fill()
  c.fillRect(sx - 8, sy - 40, 16, 12)
  c.beginPath(); c.moveTo(sx - 7, sy - 40); c.lineTo(sx, sy - 76); c.lineTo(sx + 7, sy - 40); c.fill()

  // Tiered pagoda roofs.
  const px = 760, py = 66
  for (let i = 0; i < 3; i++) {
    const half = 30 - i * 8, y = py - i * 16
    c.beginPath(); c.moveTo(px - half - 6, y); c.lineTo(px, y - 12); c.lineTo(px + half + 6, y); c.fill()
    c.fillRect(px - half + 8, y, (half - 8) * 2, 6)
  }
  c.fillRect(px - 1, py - 58, 2, 10)

  // A few trees.
  const r = seeded(5)
  for (let i = 0; i < 14; i++) {
    const x = r() * w, y = 80 + r() * 20
    c.beginPath(); c.arc(x, y, 6 + r() * 6, 0, Math.PI * 2); c.fill()
  }
}

export function city(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = seeded(23)
  const base = h
  let x = 0
  while (x < w) {
    const bw = Math.min(44 + Math.floor(r() * 40), w - x)
    const floors = 3 + Math.floor(r() * 4)
    const bh = floors * 26 + 10
    const top = base - bh
    c.fillStyle = PALETTE.city[Math.floor(r() * PALETTE.city.length)]
    c.fillRect(x, top, bw, bh)
    c.fillStyle = PALETTE.cityShade
    c.fillRect(x + bw - 4, top, 4, bh) // side shade
    // Windows, some lit.
    for (let f = 0; f < floors; f++) {
      for (let wx = x + 7; wx + 8 < x + bw - 4; wx += 14) {
        c.fillStyle = r() < 0.35 ? PALETTE.window : PALETTE.cityShade
        c.fillRect(wx, top + 10 + f * 26, 7, 10)
      }
    }
    // Roof: black water tank, or rebar left for "the next floor, someday".
    c.fillStyle = PALETTE.wire
    if (r() < 0.5) {
      c.fillRect(x + 8, top - 12, 14, 12)
      c.fillRect(x + 6, top - 14, 18, 3)
    } else {
      for (let i = 0; i < 4; i++) c.fillRect(x + 6 + i * ((bw - 14) / 3), top - 10, 2, 10)
    }
    x += bw
  }

  // Poles with tangled wires and a string of prayer flags. Poles at 0, 480, 960 so the layer tiles.
  const poles = [0, 480, 960]
  c.fillStyle = PALETTE.wire
  for (const p of poles) c.fillRect(p - 2, 40, 4, h - 40)
  c.strokeStyle = PALETTE.wire
  c.lineWidth = 1
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1]
    for (let k = 0; k < 7; k++) {
      const ya = 46 + k * 4, yb = 46 + ((k * 3) % 7) * 4 // crossed wires
      c.beginPath()
      c.moveTo(a, ya)
      c.quadraticCurveTo((a + b) / 2, ya + 28 + k * 5, b, yb)
      c.stroke()
    }
    // A coil of spare wire hanging off the pole. Every pole has one.
    c.beginPath(); c.arc(a + 10, 80, 7, 0, Math.PI * 2); c.stroke()
    c.beginPath(); c.arc(a + 11, 82, 5, 0, Math.PI * 2); c.stroke()
  }
  // Prayer flags along a sagging line.
  const fy = (t: number) => 70 + Math.sin(t * Math.PI) * 30
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1]
    for (let t = 0.04, n = 0; t < 0.97; t += 0.045, n++) {
      c.fillStyle = PALETTE.flags[n % 5]
      c.fillRect(a + (b - a) * t, fy(t), 9, 11)
    }
  }
  // Push the city back so the road you play on reads first.
  c.globalCompositeOperation = 'source-atop'
  c.fillStyle = 'rgba(21,19,48,0.38)'
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'source-over'
}

export function haze(c: CanvasRenderingContext2D, w: number, h: number) {
  // Kathmandu dust: warm haze thickest near the ground.
  const g = c.createLinearGradient(0, h * 0.35, 0, h)
  g.addColorStop(0, 'rgba(231,161,94,0)')
  g.addColorStop(1, 'rgba(231,161,94,0.22)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}

/** Tile 0: road surface (top). Tile 1: brick fill. */
export function tiles(c: CanvasRenderingContext2D) {
  const T = TILE
  const brick = (ox: number, oy: number, h: number) => {
    c.fillStyle = PALETTE.mortar
    c.fillRect(ox, oy, T, h)
    for (let row = 0; row * 8 < h; row++) {
      const off = row % 2 ? 8 : 0
      for (let bx = -off; bx < T; bx += 16) {
        c.fillStyle = (row + bx) % 3 ? PALETTE.brick : PALETTE.brickDark
        c.fillRect(ox + Math.max(bx, 0) + 1, oy + row * 8 + 1, Math.min(14, bx + 15 - Math.max(bx, 0)), 6)
      }
    }
  }
  // Road top.
  brick(0, 10, T - 10)
  c.fillStyle = PALETTE.asphalt
  c.fillRect(0, 0, T, 10)
  c.fillStyle = PALETTE.asphaltEdge
  c.fillRect(0, 0, T, 2)
  const r = seeded(3)
  c.fillStyle = '#4a4a57'
  for (let i = 0; i < 6; i++) c.fillRect(Math.floor(r() * T), 3 + Math.floor(r() * 6), 2, 1)
  // Fill.
  brick(T, 0, T)
}

/** Developer sprite width: wider than the hitbox so a belly fits. */
export const DEV_TEXTURE_WIDTH = PLAYER.width + 6
export const BELLY_STAGES = 4 // 0 = fresh graduate, 3 = a decade of chairs

/** The developer: hoodie, laptop backpack, faces right. `belly` 0-3 grows with years (crashes) at the desk. */
export function developer(belly: number) {
  return (c: CanvasRenderingContext2D, _w: number, h: number) => {
    const P = PALETTE
    const w = PLAYER.width
    const hunch = belly >= 3 ? 2 : 0 // head forward: the back has given up
    c.translate(1, 0)
    c.fillStyle = P.backpack
    c.fillRect(0, 11, 6, 11) // backpack behind
    c.fillStyle = P.hoodie
    c.fillRect(3, 10, w - 6, 13) // body
    if (belly > 0) {
      // Belly pushes the hoodie out front, a little more every stage.
      c.fillRect(w - 3, 14, belly * 2, 8)
      c.fillRect(w - 3, 15, belly * 2 + 1, 6)
    }
    c.fillStyle = P.hoodieDark
    c.fillRect(3, 10, 3, 13)
    c.fillRect(w - 9, 16, 5, 2) // hoodie pocket line
    c.fillStyle = P.skin
    c.fillRect(6 + hunch, 1 + hunch / 2, w - 10, 10) // head
    c.fillStyle = P.hair
    c.fillRect(5 + hunch, 0 + hunch / 2, w - 8, 4)
    c.fillRect(5 + hunch, 0 + hunch / 2, 3, 8)
    c.fillStyle = '#ffffff'
    c.fillRect(w - 8 + hunch, 4 + hunch / 2, 3, 3) // eye
    c.fillStyle = P.hair
    c.fillRect(w - 7 + hunch, 5 + hunch / 2, 2, 2)
    c.fillStyle = P.jeans
    c.fillRect(5, 23, 5, 5)
    c.fillRect(w - 10, 23, 5, 5)
    c.fillStyle = P.shoes
    c.fillRect(4, h - 2, 7, 2)
    c.fillRect(w - 11, h - 2, 7, 2)
  }
}

/** Rebar left sticking out of a roof "for the next floor". The hazard. */
function rebar(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#5a3a2c'
  c.fillRect(0, h - 6, w, 6) // concrete stub
  c.fillStyle = '#8a8f9c'
  const xs = [4, 12, 20, 27]
  xs.forEach((x, i) => {
    const top = 8 + (i % 2) * 5
    c.fillRect(x, top, 2, h - 6 - top)
    c.fillStyle = '#b06a3b' // rust
    c.fillRect(x, top + 6, 2, 3)
    c.fillStyle = '#8a8f9c'
  })
  c.fillRect(2, 8, 4, 2) // one bent over, always
}

/** Checkpoint flag: grey until reached ("commit pending"), then green. */
function flag(c: CanvasRenderingContext2D, _w: number, h: number, on: boolean) {
  c.fillStyle = '#c9c4dd'
  c.fillRect(2, 2, 3, h - 2)
  c.fillStyle = on ? '#5cc27a' : '#6f6a88'
  c.fillRect(5, 4, 18, 13)
  c.fillStyle = '#ffffff'
  c.font = 'bold 10px monospace'
  c.fillText(on ? '\u2713' : '\u2026', 10, 14)
}

/** The real finish: a "DEPLOYED" banner. */
function finish(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#c9c4dd'
  c.fillRect(4, 8, 3, h - 8)
  c.fillRect(w - 7, 8, 3, h - 8)
  c.fillStyle = '#5cc27a'
  c.fillRect(0, 8, w, 18)
  c.fillStyle = '#0d0c1a'
  c.font = 'bold 10px monospace'
  c.textAlign = 'center'
  c.fillText('DEPLOYED', w / 2, 21)
}

/** Tech Debt patch: looks like road, but the asphalt is a shade off and hairline-cracked. */
function patch(c: CanvasRenderingContext2D) {
  const T = TILE
  c.fillStyle = PALETTE.mortar
  c.fillRect(0, 10, T, T - 10)
  for (let row = 0; row * 8 < T - 10; row++) {
    const off = row % 2 ? 8 : 0
    for (let bx = -off; bx < T; bx += 16) {
      c.fillStyle = PALETTE.brick
      c.fillRect(Math.max(bx, 0) + 1, 10 + row * 8 + 1, Math.min(14, bx + 15 - Math.max(bx, 0)), 6)
    }
  }
  c.fillStyle = '#3b3b4a' // a touch lighter and bluer than real road
  c.fillRect(0, 0, T, 10)
  c.fillStyle = PALETTE.asphaltEdge
  c.fillRect(0, 0, T, 2)
  c.strokeStyle = '#22222b'
  c.lineWidth = 1
  c.beginPath()
  c.moveTo(3, 3); c.lineTo(9, 7); c.lineTo(14, 4); c.lineTo(22, 8); c.lineTo(29, 5)
  c.stroke()
}

/** A cow lying in the road, as they do. Wears a "BLOCKER" ticket tag. Faces left. */
export function cow(c: CanvasRenderingContext2D, _w: number, h: number) {
  const cream = '#e9e1cf', shade = '#c9bfa8', dark = '#3a3330'
  c.fillStyle = shade
  c.fillRect(10, h - 6, 14, 6) // folded legs
  c.fillRect(42, h - 6, 14, 6)
  c.fillStyle = cream
  c.beginPath(); c.ellipse(36, h - 15, 24, 13, 0, 0, Math.PI * 2); c.fill() // body
  c.fillStyle = '#b9ae98'
  c.beginPath(); c.ellipse(44, h - 20, 7, 5, 0, 0, Math.PI * 2); c.fill() // spot
  c.fillStyle = cream
  c.fillRect(4, h - 30, 14, 14) // head
  c.fillStyle = shade
  c.fillRect(2, h - 22, 8, 7) // muzzle
  c.fillStyle = dark
  c.fillRect(8, h - 26, 2, 2) // eye, half shut
  c.fillStyle = '#d8cfa8'
  c.fillRect(5, h - 34, 2, 5) // horns
  c.fillRect(14, h - 34, 2, 5)
  c.fillStyle = shade
  c.fillRect(59, h - 18, 3, 12) // tail
  // Ticket tag.
  c.fillStyle = '#d9453d'
  c.fillRect(24, h - 25, 30, 9)
  c.fillStyle = '#ffffff'
  c.font = 'bold 7px monospace'
  c.fillText('BLOCKER', 25, h - 18)
}

/** The same cow, up on its feet for once, head down at you. Faces left. */
function cowStanding(c: CanvasRenderingContext2D, _w: number, h: number) {
  const cream = '#e9e1cf', shade = '#c9bfa8', dark = '#3a3330'
  c.fillStyle = shade
  for (const x of [16, 24, 44, 52]) c.fillRect(x, h - 26, 5, 26) // legs
  c.fillStyle = dark
  for (const x of [16, 24, 44, 52]) c.fillRect(x, h - 3, 5, 3) // hooves
  c.fillStyle = cream
  c.beginPath(); c.ellipse(36, h - 34, 24, 13, 0, 0, Math.PI * 2); c.fill() // body
  c.fillStyle = '#b9ae98'
  c.beginPath(); c.ellipse(46, h - 38, 7, 5, 0, 0, Math.PI * 2); c.fill() // spot
  c.fillStyle = cream
  c.fillRect(2, h - 44, 15, 16) // head, low and forward
  c.fillStyle = shade
  c.fillRect(0, h - 34, 8, 7) // muzzle
  c.fillStyle = dark
  c.fillRect(6, h - 40, 3, 3) // eye, wide open now
  c.fillStyle = '#d8cfa8'
  c.fillRect(1, h - 50, 3, 7) // horns, forward
  c.fillRect(12, h - 50, 3, 7)
  c.fillStyle = shade
  c.fillRect(59, h - 40, 3, 16) // tail
  c.fillStyle = '#d9453d'
  c.fillRect(24, h - 44, 30, 9)
  c.fillStyle = '#ffffff'
  c.font = 'bold 7px monospace'
  c.fillText('BLOCKER', 25, h - 37)
}

/** Kathmandu microbus, white with a blue stripe, route board up front. Faces left. */
function microbus(c: CanvasRenderingContext2D, w: number, h: number) {
  const body = '#eeeef2', stripe = '#2f5fb3', glass = '#26314a'
  c.fillStyle = body
  c.fillRect(4, 10, w - 6, h - 22)
  c.fillRect(0, 22, 10, h - 34) // snout
  c.fillStyle = stripe
  c.fillRect(0, h - 26, w - 2, 5)
  c.fillStyle = glass
  c.fillRect(4, 14, 14, 12) // windscreen
  for (let x = 24; x < w - 12; x += 18) c.fillRect(x, 14, 14, 11) // side windows
  c.fillStyle = '#f2c53d'
  c.fillRect(0, h - 20, 4, 4) // headlight
  // Route board.
  c.fillStyle = '#1b1820'
  c.fillRect(6, 2, 40, 9)
  c.fillStyle = '#ffcf73'
  c.font = 'bold 7px monospace'
  c.fillText('RING ROAD', 8, 9)
  // Open door with the conductor leaning out.
  c.fillStyle = glass
  c.fillRect(w - 22, 14, 12, h - 30)
  c.fillStyle = PALETTE.skin
  c.fillRect(w - 18, 18, 6, 6)
  c.fillRect(w - 24, 26, 8, 3) // waving arm
  c.fillStyle = '#1b1820'
  c.beginPath(); c.arc(20, h - 10, 8, 0, Math.PI * 2); c.fill() // wheels
  c.beginPath(); c.arc(w - 22, h - 10, 8, 0, Math.PI * 2); c.fill()
  c.fillStyle = '#8a8f9c'
  c.beginPath(); c.arc(20, h - 10, 3, 0, Math.PI * 2); c.fill()
  c.beginPath(); c.arc(w - 22, h - 10, 3, 0, Math.PI * 2); c.fill()
}

/** The fake finish: says DONE, not DEPLOYED. A tiny bug sits on the cloth. That's the tell. */
function doneFlag(c: CanvasRenderingContext2D, _w: number, h: number) {
  c.fillStyle = '#c9c4dd'
  c.fillRect(2, 2, 3, h - 2)
  c.fillStyle = '#5cc27a'
  c.fillRect(5, 4, 38, 18)
  c.fillStyle = '#0d0c1a'
  c.font = 'bold 10px monospace'
  c.fillText('DONE \u2713', 8, 17)
  // The bug.
  c.fillStyle = '#d9453d'
  c.beginPath(); c.ellipse(38, 19, 3, 2, 0, 0, Math.PI * 2); c.fill()
  c.fillStyle = '#0d0c1a'
  c.fillRect(36, 18, 1, 3)
  c.fillRect(39, 18, 1, 3)
}

/** "We value your privacy": a banner you bonk your head on. */
function cookieBanner(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#f4f1ea'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#c9c4dd'
  c.fillRect(0, h - 2, w, 2)
  c.fillStyle = '#2a2740'
  c.font = 'bold 10px monospace'
  c.fillText('\u{1F36A} We value your privacy', 6, 15)
  c.fillStyle = '#2bb3a3' // the only button that works
  c.fillRect(w - 66, 4, 60, h - 8)
  c.fillStyle = '#ffffff'
  c.font = 'bold 9px monospace'
  c.fillText('Accept all', w - 63, 15)
}

/** Load-shedding: everything dark except the glow of your laptop around you. */
function darkness(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 190)
  g.addColorStop(0, 'rgba(8, 7, 20, 0)')
  g.addColorStop(0.35, 'rgba(8, 7, 20, 0.25)')
  g.addColorStop(1, 'rgba(8, 7, 20, 0.94)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}

function monsoonSky(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#1f2433')
  g.addColorStop(0.55, '#3a4256')
  g.addColorStop(1, '#5d6678')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  // Low, heavy cloud.
  const r = seeded(19)
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = 0.12 + r() * 0.12
    c.fillStyle = r() < 0.5 ? '#151926' : '#6b7488'
    c.beginPath()
    c.ellipse(r() * w, 40 + r() * h * 0.35, 80 + r() * 120, 20 + r() * 26, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.globalAlpha = 1
}

/** Tiles seamlessly: each streak wraps around the edges. */
function rain(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = seeded(23)
  c.strokeStyle = '#d6def0'
  c.lineWidth = 1
  for (let i = 0; i < 22; i++) {
    const x = r() * w
    const y = r() * h
    const len = 10 + r() * 10
    c.globalAlpha = 0.35 + r() * 0.4
    for (const [ox, oy] of [[0, 0], [-w, 0], [0, -h], [-w, -h], [w, 0], [0, h]]) {
      c.beginPath()
      c.moveTo(x + ox, y + oy)
      c.lineTo(x + ox - len * 0.12, y + oy + len)
      c.stroke()
    }
  }
  c.globalAlpha = 1
}

/** Muddy monsoon water, flush with the road. A tile of it hides a pothole. */
function water(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#4a4a3c'
  c.fillRect(0, 2, w, h - 2)
  c.fillStyle = '#8f9bb0' // sky reflected on top
  c.fillRect(0, 2, w, 3)
  c.fillStyle = 'rgba(255,255,255,0.25)'
  c.fillRect(4, 9, 10, 1)
  c.fillRect(18, 15, 8, 1)
}

/** Wednesday: the one clear day after the rain. The mountains are out; nobody looks up from the feed. */
function coworkSky(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#2c5a8c')
  g.addColorStop(0.6, '#6f9fc9')
  g.addColorStop(1, '#c9dcea')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  const r = seeded(31)
  c.fillStyle = '#ffffff'
  for (let i = 0; i < 7; i++) {
    c.globalAlpha = 0.35 + r() * 0.3
    const x = r() * w, y = 40 + r() * 120
    for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 22, y + (k % 2) * 6, 30, 12, 0, 0, Math.PI * 2); c.fill() }
  }
  c.globalAlpha = 1
}

/**
 * Co-working space, framework graveyard, and the billboard that is always up. Tiles horizontally:
 * nothing crosses the edges.
 */
function cowork(c: CanvasRenderingContext2D, w: number, h: number) {
  c.textAlign = 'center'
  // Co-working: glass front, a laptop on every table, a neon sign.
  const bx = 30, bw = 360, by = 40
  c.fillStyle = '#2d3445'
  c.fillRect(bx, by, bw, h - by)
  c.fillStyle = '#9fd3e6'
  c.globalAlpha = 0.25
  for (let f = 0; f < 3; f++) c.fillRect(bx + 12, by + 40 + f * 50, bw - 24, 38)
  c.globalAlpha = 1
  for (let f = 0; f < 3; f++) {
    for (let t = 0; t < 6; t++) {
      const tx = bx + 30 + t * 55, ty = by + 72 + f * 50
      c.fillStyle = '#6b5a4a'; c.fillRect(tx, ty, 34, 3) // table
      c.fillStyle = '#cfe6ee'; c.fillRect(tx + 10, ty - 9, 14, 9) // laptop glow
      c.fillStyle = '#1b1820'; c.fillRect(tx + 2, ty - 16, 6, 16) // someone, hunched
    }
  }
  c.font = 'bold 22px monospace'
  c.fillStyle = '#ff5fa2'
  c.shadowColor = '#ff5fa2'; c.shadowBlur = 12
  c.fillText('HUSTLE', bx + bw / 2, by + 28)
  c.shadowBlur = 0
  c.font = 'bold 11px monospace'
  c.fillStyle = '#ffcf73'
  c.fillText('cold brew Rs 450 · wifi pw on the fridge', bx + bw / 2, h - 6)

  // The billboard. It has said this every week for years.
  const ox = 440, ow = 300
  c.fillStyle = '#16121f'
  c.fillRect(ox + 40, 90, 6, h - 90); c.fillRect(ox + ow - 46, 90, 6, h - 90)
  c.fillStyle = '#f2f2f2'
  c.fillRect(ox, 20, ow, 74)
  c.fillStyle = '#d9453d'
  c.font = 'bold 17px monospace'
  c.fillText('AI WILL REPLACE ALL', ox + ow / 2, 46)
  c.fillText('DEVELOPERS BY FRIDAY', ox + ow / 2, 66)
  c.fillStyle = '#56487a'
  c.font = '10px monospace'
  c.fillText('(posted by a developer, on a Wednesday)', ox + ow / 2, 86)

  // Framework graveyard.
  const graves = [['Bower', '2012-2017'], ['Flash', '1996-2020'], ['Moment', '2011-2020'], ['AngularJS', '2010-2022']]
  graves.forEach(([name, years], i) => {
    const gx = 770 + i * 44, gy = h - 56 + (i % 2) * 8
    c.fillStyle = '#8f8aa3'
    c.beginPath(); c.moveTo(gx, h); c.lineTo(gx, gy + 12); c.arc(gx + 18, gy + 12, 18, Math.PI, 0); c.lineTo(gx + 36, h); c.fill()
    c.fillStyle = '#2d2a3a'
    c.font = 'bold 9px monospace'
    c.fillText('RIP', gx + 18, gy + 18)
    c.font = '7px monospace'
    c.fillText(name, gx + 18, gy + 30)
    c.fillText(years, gx + 18, gy + 40)
  })
  c.textAlign = 'left'
  // Behind the road: push it back a little.
  c.globalCompositeOperation = 'source-atop'
  c.fillStyle = 'rgba(21,19,48,0.2)'
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'source-over'
}

/** Thursday: night. Deep blue, a few stars, the moon over the valley. */
function nightSky(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#070818')
  g.addColorStop(0.7, '#141a3a')
  g.addColorStop(1, '#25305a')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  const r = seeded(41)
  c.fillStyle = '#ffffff'
  for (let i = 0; i < 120; i++) {
    c.globalAlpha = 0.2 + r() * 0.7
    c.fillRect(Math.floor(r() * w), Math.floor(r() * h * 0.55), 1, 1)
  }
  c.globalAlpha = 0.9
  c.fillStyle = '#e8e4cf'
  c.beginPath(); c.arc(180, 90, 22, 0, Math.PI * 2); c.fill()
  c.globalAlpha = 1
}

/**
 * The office at night: one floor still lit (yours), a security poster nobody reads, a server room
 * blinking. Tiles horizontally: nothing crosses the edges.
 */
function office(c: CanvasRenderingContext2D, _w: number, h: number) {
  c.textAlign = 'center'
  const bx = 40, bw = 420, by = 20
  c.fillStyle = '#1c2033'
  c.fillRect(bx, by, bw, h - by)
  const r = seeded(43)
  for (let f = 0; f < 5; f++) {
    for (let k = 0; k < 9; k++) {
      const lit = f === 2 ? r() < 0.8 : r() < 0.08 // your floor; the cleaner on another
      c.fillStyle = lit ? '#cfe6ee' : '#2a2f47'
      c.globalAlpha = lit ? 0.75 : 1
      c.fillRect(bx + 16 + k * 45, by + 20 + f * 44, 34, 26)
    }
  }
  c.globalAlpha = 1
  c.fillStyle = '#1b1820'
  c.fillRect(bx + 16 + 4 * 45 + 12, by + 20 + 2 * 44 + 8, 8, 18) // someone, still there
  c.font = 'bold 12px monospace'
  c.fillStyle = '#7fd1ff'
  c.fillText('ACME-ISH SOLUTIONS PVT. LTD.', bx + bw / 2, by + 14)

  // The poster.
  const px = 520, pw = 220
  c.fillStyle = '#f2f2f2'
  c.fillRect(px, 40, pw, 96)
  c.fillStyle = '#d9453d'
  c.font = 'bold 15px monospace'
  c.fillText('SECURITY AWARENESS', px + pw / 2, 66)
  c.fillText('MONTH 🔒', px + pw / 2, 86)
  c.fillStyle = '#56487a'
  c.font = '10px monospace'
  c.fillText('wifi password: Office@123', px + pw / 2, 110)
  c.fillText('(on the poster, for convenience)', px + pw / 2, 124)
  c.fillStyle = '#16121f'
  c.fillRect(px + 30, 136, 5, h - 136); c.fillRect(px + pw - 35, 136, 5, h - 136)

  // Server rack, blinking.
  const sx = 800
  c.fillStyle = '#11131f'
  c.fillRect(sx, h - 150, 110, 150)
  for (let y = h - 140; y < h - 10; y += 14) {
    c.fillStyle = '#2a2f47'; c.fillRect(sx + 8, y, 94, 9)
    c.fillStyle = r() < 0.5 ? '#3fa45b' : '#f2b45a'; c.fillRect(sx + 90, y + 3, 4, 3)
  }
  c.textAlign = 'left'
}

/** Friday: the laptop's warm light, soft to the edge. Drawn additively over the dark. */
function glow(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
  g.addColorStop(0, 'rgba(255, 207, 115, 1)')
  g.addColorStop(1, 'rgba(255, 207, 115, 0)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}

/** Saturday: a clear morning above the valley, the one day the mountains show. */
function trekSky(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#3f78c4')
  g.addColorStop(0.6, '#8fc0e8')
  g.addColorStop(1, '#e6eef2')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#fff6d8'
  c.beginPath(); c.arc(640, 90, 26, 0, Math.PI * 2); c.fill()
}

/**
 * The trail above the valley: pines, a little stupa, prayer flags strung between poles, a tea house
 * with a hand-painted "WIFI" sign that has never worked. Tiles horizontally: nothing crosses the edges.
 */
function trek(c: CanvasRenderingContext2D, _w: number, h: number) {
  const r = seeded(53)
  for (let i = 0; i < 14; i++) {
    const x = 20 + i * 58 + r() * 20, s = 30 + r() * 30
    c.fillStyle = '#2f5a3a'
    c.beginPath(); c.moveTo(x, h - s * 2.2); c.lineTo(x - s / 2, h); c.lineTo(x + s / 2, h); c.closePath(); c.fill()
  }
  // Stupa: white dome, gold spire, the eyes.
  const sx = 200, sy = h - 10
  c.fillStyle = '#f2efe6'
  c.fillRect(sx - 50, sy - 14, 100, 14)
  c.beginPath(); c.arc(sx, sy - 14, 40, Math.PI, 0); c.fill()
  c.fillStyle = '#d9a440'
  c.fillRect(sx - 12, sy - 74, 24, 20)
  c.beginPath(); c.moveTo(sx - 10, sy - 74); c.lineTo(sx, sy - 110); c.lineTo(sx + 10, sy - 74); c.fill()
  c.fillStyle = '#1d2233'
  c.fillRect(sx - 9, sy - 68, 6, 3); c.fillRect(sx + 3, sy - 68, 6, 3)
  // Prayer flags from the spire down to a pole.
  const colors = ['#3b6fd9', '#f2efe6', '#d94a3b', '#3ba55c', '#e6c23b']
  for (let i = 0; i < 22; i++) {
    const t = i / 22, x = sx + 10 + t * 260, y = sy - 100 + t * 70 + Math.sin(t * Math.PI) * 18
    c.fillStyle = colors[i % 5]
    c.fillRect(x, y, 8, 10)
  }
  c.fillStyle = '#5a4630'
  c.fillRect(sx + 270, sy - 34, 4, 34)
  // Tea house.
  const tx = 560, ty = h - 70
  c.fillStyle = '#7a5a3a'
  c.fillRect(tx, ty, 150, 70)
  c.fillStyle = '#3a6ea5'
  c.beginPath(); c.moveTo(tx - 10, ty); c.lineTo(tx + 75, ty - 28); c.lineTo(tx + 160, ty); c.fill()
  c.fillStyle = '#f2efe6'
  c.fillRect(tx + 20, ty + 14, 110, 16)
  c.fillStyle = '#1d2233'
  c.font = 'bold 10px monospace'
  c.textAlign = 'center'
  c.fillText('TEA · DAL BHAT · WIFI', tx + 75, ty + 26)
  c.fillStyle = '#d94a3b'
  c.fillText('(wifi not working)', tx + 75, ty + 46)
}

/**
 * A party palace on a Sunday evening: the शुभ विवाह (auspicious wedding) gate, marigold garlands,
 * fairy lights strung across everything, a striped tent for the bhoj, and a generator humming beside it
 * (load-shedding doesn't stop for weddings). Tiles horizontally: nothing crosses the edges.
 */
function wedding(c: CanvasRenderingContext2D, _w: number, h: number) {
  // The hall: three floors, every window lit.
  const hx = 40, hw = 360, hy = h - 150
  c.fillStyle = '#e8d3c0'
  c.fillRect(hx, hy, hw, 150)
  c.fillStyle = '#c9a98f'
  c.fillRect(hx, hy, hw, 8)
  for (let f = 0; f < 3; f++) for (let i = 0; i < 8; i++) {
    c.fillStyle = '#ffd98a'
    c.fillRect(hx + 18 + i * 43, hy + 20 + f * 42, 22, 24)
  }
  c.fillStyle = '#7a2e3a'
  c.font = 'bold 14px monospace'
  c.textAlign = 'center'
  c.fillText('PARTY PALACE & BANQUET', hx + hw / 2, hy - 6)
  // Marigold garlands hanging down the front.
  for (let i = 0; i < 12; i++) {
    const x = hx + 12 + i * 31
    for (let k = 0; k < 9; k++) {
      c.fillStyle = k % 2 ? '#f2a516' : '#f26b16'
      c.beginPath(); c.arc(x, hy + 10 + k * 7, 3.5, 0, Math.PI * 2); c.fill()
    }
  }
  // The gate: an arch of marigolds with the sign.
  const gx = 520, gw = 170, gy = h - 120
  c.fillStyle = '#b3263a'
  c.fillRect(gx, gy, 12, 120)
  c.fillRect(gx + gw - 12, gy, 12, 120)
  c.fillRect(gx, gy, gw, 34)
  for (let i = 0; i < 24; i++) {
    const t = i / 23
    c.fillStyle = i % 2 ? '#f2a516' : '#f26b16'
    c.beginPath(); c.arc(gx + t * gw, gy + 36 + Math.sin(t * Math.PI) * 14, 5, 0, Math.PI * 2); c.fill()
  }
  c.fillStyle = '#ffe9a8'
  c.font = 'bold 16px sans-serif'
  c.fillText('शुभ विवाह', gx + gw / 2, gy + 17)
  c.font = 'bold 9px monospace'
  c.fillText('SHUBHA BIBAHA', gx + gw / 2, gy + 29)
  // The bhoj tent: red and yellow stripes.
  const tx = 730, tw = 200, ty = h - 80
  for (let i = 0; i < 10; i++) {
    c.fillStyle = i % 2 ? '#e0b12e' : '#c8323c'
    c.beginPath(); c.moveTo(tx + i * 20, ty); c.lineTo(tx + tw / 2, ty - 40); c.lineTo(tx + (i + 1) * 20, ty); c.fill()
    c.fillRect(tx + i * 20, ty, 20, 14)
  }
  c.fillStyle = '#3a2a2a'
  c.fillRect(tx + 6, ty + 14, 3, 66)
  c.fillRect(tx + tw - 9, ty + 14, 3, 66)
  // The generator.
  c.fillStyle = '#3d4a3a'
  c.fillRect(440, h - 30, 44, 30)
  c.fillStyle = '#ffcf73'
  c.font = 'bold 8px monospace'
  c.fillText('GEN', 462, h - 12)
  // Fairy lights over all of it.
  const r = seeded(61)
  for (const [a, b, y, sag] of [[30, 420, hy - 24, 20], [500, 710, gy - 18, 14], [720, 940, ty - 50, 16]] as const) {
    for (let x = a; x <= b; x += 9) {
      const t = (x - a) / (b - a)
      c.fillStyle = ['#ffd24d', '#ff6b6b', '#7fd1ff', '#8aff8a'][Math.floor(r() * 4)]
      c.fillRect(x, y + Math.sin(t * Math.PI) * sag, 3, 3)
    }
  }
}

/**
 * The highway out of the valley at Dashain: terraced hills, the river far below, kites up (it's kite
 * season), a bamboo ping (swing) in a field, and a roadside hotel selling fish fry and dal bhat to every
 * bus heading home. Tiles horizontally: nothing crosses the edges.
 */
function highway(c: CanvasRenderingContext2D, w: number, h: number) {
  // Terraced hillside: stacked green bands, each a little narrower.
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#5e8f3e' : '#6fa34a'
    c.beginPath()
    c.moveTo(20 + i * 18, h - 40 - i * 18)
    c.lineTo(520 - i * 22, h - 40 - i * 18)
    c.lineTo(540 - i * 22, h - 22 - i * 18)
    c.lineTo(10 + i * 18, h - 22 - i * 18)
    c.fill()
  }
  // The river, far below the road.
  c.fillStyle = '#4f8fb8'
  c.fillRect(0, h - 22, w, 14)
  c.fillStyle = '#9cc9e6'
  for (let x = 6; x < w - 20; x += 46) c.fillRect(x, h - 17, 18, 2)
  // Ping: a bamboo swing, four poles tied at the top.
  const px = 300, py = h - 150
  c.strokeStyle = '#8a6a3a'
  c.lineWidth = 4
  c.beginPath(); c.moveTo(px - 40, h - 40); c.lineTo(px, py); c.lineTo(px + 40, h - 40); c.stroke()
  c.lineWidth = 1.5
  c.beginPath(); c.moveTo(px - 2, py + 4); c.lineTo(px - 14, h - 70); c.moveTo(px + 2, py + 4); c.lineTo(px + 10, h - 70); c.stroke()
  c.fillStyle = '#8a6a3a'
  c.fillRect(px - 18, h - 72, 32, 4)
  // Roadside hotel.
  const hx = 620, hy = h - 96
  c.fillStyle = '#d9c7a3'
  c.fillRect(hx, hy, 220, 74)
  c.fillStyle = '#4a7a9a'
  c.fillRect(hx - 8, hy - 10, 236, 12)
  c.fillStyle = '#b3263a'
  c.fillRect(hx + 20, hy + 10, 180, 22)
  c.fillStyle = '#fff4d6'
  c.font = 'bold 11px monospace'
  c.textAlign = 'center'
  c.fillText('HOTEL & LODGE · FISH FRY', hx + 110, hy + 25)
  c.fillStyle = '#3a2a2a'
  c.font = 'bold 9px monospace'
  c.fillText('dal bhat ready · clean toilet', hx + 110, hy + 50)
  // Kites.
  for (const [kx, ky, col] of [[120, 40, '#d9453d'], [420, 20, '#3d7bd9'], [560, 60, '#f2c53d'], [880, 30, '#3fa45b']] as const) {
    c.fillStyle = col
    c.beginPath(); c.moveTo(kx, ky - 12); c.lineTo(kx + 10, ky); c.lineTo(kx, ky + 12); c.lineTo(kx - 10, ky); c.fill()
    c.strokeStyle = '#ffffff88'
    c.lineWidth = 1
    c.beginPath(); c.moveTo(kx, ky + 12); c.quadraticCurveTo(kx + 30, ky + 80, kx - 20, h - 60); c.stroke()
  }
}

/**
 * A Kathmandu lane on Laxmi Puja night: narrow four- and five-storey houses shoulder to shoulder, rebar
 * on the roofs, a water tank on every one, and strings of lights hung from the parapet all the way down the
 * front. A marigold garland over each door, a rangoli on the step and a diyo either side of it (for Laxmi
 * to find the way in). Tiles horizontally: nothing crosses the edges.
 */
function tihar(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = seeded(77)
  const walls = ['#c9a27e', '#d8c3a5', '#b98a6a', '#e3d6c0', '#c7b08a', '#a8826a']
  const lights = ['#ffd24d', '#ff6b6b', '#7fd1ff', '#8aff8a', '#ff9ad5']
  let x = 6
  while (x < w - 60) {
    const bw = 70 + Math.floor(r() * 50)
    if (x + bw > w - 6) break
    const floors = 4 + Math.floor(r() * 2)
    const bh = floors * 38 + 14
    const top = h - bh
    c.fillStyle = walls[Math.floor(r() * walls.length)]
    c.fillRect(x, top, bw, bh)
    c.fillStyle = 'rgba(0,0,0,0.18)'
    c.fillRect(x, top, bw, 6) // the parapet
    // Rebar for the next floor, and the black water tank.
    c.strokeStyle = '#6b5a4a'
    c.lineWidth = 1
    for (let i = 8; i < bw - 4; i += 12) { c.beginPath(); c.moveTo(x + i, top); c.lineTo(x + i, top - 12); c.stroke() }
    c.fillStyle = '#1d1d24'
    c.fillRect(x + bw - 28, top - 20, 20, 20)
    // Windows, every one lit.
    for (let f = 0; f < floors - 1; f++) for (let i = 0; i < Math.floor((bw - 12) / 24); i++) {
      c.fillStyle = r() < 0.85 ? '#ffd98a' : '#5a4a3a'
      c.fillRect(x + 10 + i * 24, top + 16 + f * 38, 12, 18)
    }
    // The door: a marigold garland over it, a rangoli on the step, a diyo either side.
    const dx = x + bw / 2 - 9
    c.fillStyle = '#5a3a2a'
    c.fillRect(dx, h - 30, 18, 30)
    for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#f2a516' : '#f26b16'; c.beginPath(); c.arc(dx - 2 + k * 3.6, h - 32 + Math.sin((k / 6) * Math.PI) * 4, 2.4, 0, Math.PI * 2); c.fill() }
    for (const [i, col] of [[9, '#d92b6b'], [6, '#f2a516'], [3, '#3fa45b']] as const) { c.fillStyle = col; c.beginPath(); c.ellipse(dx + 9, h - 2, i * 1.6, i * 0.5, 0, 0, Math.PI * 2); c.fill() }
    for (const px of [dx - 8, dx + 26]) { c.fillStyle = '#b5651d'; c.fillRect(px - 3, h - 4, 6, 3); c.fillStyle = '#ffc94d'; c.fillRect(px - 1, h - 9, 2, 5) }
    // Light strings, parapet to the ground floor.
    for (let sx = x + 4; sx < x + bw - 2; sx += 7) {
      const len = bh - 40 - Math.floor(r() * 30)
      for (let y = top + 6; y < top + len; y += 6) { c.fillStyle = lights[Math.floor(r() * lights.length)]; c.fillRect(sx, y, 2, 2) }
    }
    x += bw + 2 + Math.floor(r() * 6)
  }
}
