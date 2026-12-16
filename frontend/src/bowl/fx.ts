// Grains that leave the bowl: a small pop under every tap, and food flying to the order.
import { grainSize, sprite } from "./engine"
import { Kind } from "./recipes"

interface Flyer {
  picture: HTMLCanvasElement
  size: number
  x: number; y: number
  vx: number; vy: number
  angle: number; spin: number
  age: number; life: number
  to?: { x: number; y: number; fromX: number; fromY: number; arc: number }
}

const flyers: Flyer[] = []
let canvas: HTMLCanvasElement | null = null
let frame = 0
let last = 0

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

function stage() {
  if (!canvas) {
    canvas = document.createElement("canvas")
    canvas.className = "grain-stage"
    canvas.setAttribute("aria-hidden", "true")
    document.body.append(canvas)
  }
  const ratio = Math.min(devicePixelRatio || 1, 2)
  const width = Math.round(innerWidth * ratio)
  const height = Math.round(innerHeight * ratio)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }
}

function draw(now: number) {
  const step = Math.min((now - last) / 16.7, 2.5) || 1
  last = now
  const context = canvas!.getContext("2d")!
  const ratio = canvas!.width / innerWidth
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, innerWidth, innerHeight)
  for (let i = flyers.length - 1; i >= 0; i--) {
    const flyer = flyers[i]
    flyer.age += step
    if (flyer.age < 0) continue
    const t = flyer.age / flyer.life
    if (t >= 1) {
      flyers.splice(i, 1)
      continue
    }
    if (flyer.to) {
      const ease = t * t * (3 - 2 * t)
      flyer.x = flyer.to.fromX + (flyer.to.x - flyer.to.fromX) * ease
      flyer.y = flyer.to.fromY + (flyer.to.y - flyer.to.fromY) * ease - Math.sin(t * Math.PI) * flyer.to.arc
    } else {
      flyer.vy += 0.42 * step
      flyer.x += flyer.vx * step
      flyer.y += flyer.vy * step
    }
    flyer.angle += flyer.spin * step
    context.save()
    context.globalAlpha = flyer.to ? 1 : Math.min(1, (1 - t) * 3)
    context.translate(flyer.x, flyer.y)
    context.rotate(flyer.angle)
    context.drawImage(flyer.picture, -flyer.size / 2, -flyer.size / 2, flyer.size, flyer.size)
    context.restore()
  }
  if (flyers.length) frame = requestAnimationFrame(draw)
  else {
    frame = 0
    context.clearRect(0, 0, innerWidth, innerHeight)
  }
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
const TAP: Kind[] = ["rice", "chickpea", "lentil", "chili", "herb", "berry"]

export function pop(x: number, y: number, count = 7, kinds: Kind[] = TAP, force = 1) {
  if (calm()) return
  for (let i = 0; i < count; i++) {
    const kind = pick(kinds)
    const picture = sprite(kind)
    if (!picture) return
    const turn = Math.random() * Math.PI * 2
    const speed = (1.5 + Math.random() * 4) * force
    flyers.push({
      picture, x, y, size: 12 + grainSize(kind) * 190,
      vx: Math.cos(turn) * speed, vy: Math.sin(turn) * speed - 4.5 * force,
      angle: Math.random() * 6, spin: (Math.random() - 0.5) * 0.4, age: 0, life: 34 + Math.random() * 18,
    })
  }
  stage()
}

/** Throw a dish's ingredients from where it was tapped into whichever order bowl is on screen. */
export function throwInto(from: Element, kinds: Kind[]) {
  if (calm()) return
  const target = [...document.querySelectorAll("[data-order-bowl]")]
    .map((element) => element.getBoundingClientRect())
    .filter((box) => box.width && box.bottom > 0 && box.top < innerHeight)
    .sort((a, b) => b.width - a.width)[0]
  if (!target) return
  const start = from.getBoundingClientRect()
  for (let i = 0; i < 18; i++) {
    const kind = kinds[i % kinds.length]
    const picture = sprite(kind)
    if (!picture) return
    const fromX = start.left + start.width * (0.3 + Math.random() * 0.4)
    const fromY = start.top + start.height * (0.3 + Math.random() * 0.4)
    flyers.push({
      picture, x: fromX, y: fromY, vx: 0, vy: 0, size: 14 + grainSize(kind) * 260,
      angle: Math.random() * 6, spin: (Math.random() - 0.5) * 0.35, age: -i * 0.9, life: 30 + Math.random() * 8,
      to: {
        fromX, fromY,
        x: target.left + target.width * (0.35 + Math.random() * 0.3),
        y: target.top + target.height * (0.35 + Math.random() * 0.3),
        arc: 70 + Math.random() * 110,
      },
    })
  }
  stage()
}

/** One listener for the whole app, so every control answers a touch the same way. */
export function listenForTouch() {
  const tap = (event: PointerEvent) => {
    const control = (event.target as Element).closest?.("button, a")
    if (!control || (control as HTMLButtonElement).disabled) return
    pop(event.clientX, event.clientY)
    navigator.vibrate?.(8)
  }
  // Hanging tickets swing away from the pointer, then spring back.
  const brush = (event: PointerEvent) => {
    const ticket = (event.target as Element).closest?.<HTMLElement>(".hang")
    if (!ticket || calm() || Math.abs(event.movementX) < 2) return
    const angle = Math.max(-5, Math.min(5, -event.movementX * 0.45))
    ticket.style.setProperty("--swing", `${angle}deg`)
    setTimeout(() => ticket.style.setProperty("--swing", "0deg"), 60)
  }
  addEventListener("pointerdown", tap, { passive: true })
  addEventListener("pointermove", brush, { passive: true })
  return () => {
    removeEventListener("pointerdown", tap)
    removeEventListener("pointermove", brush)
  }
}
