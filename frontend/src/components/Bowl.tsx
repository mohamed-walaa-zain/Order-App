import { CSSProperties, PointerEvent, Ref, useEffect, useImperativeHandle, useRef } from "react"
import { Bowl as Engine, BOWL_SCALE, Portion } from "../bowl/engine"
import { calm } from "../bowl/fx"
import { recipeFor } from "../bowl/recipes"

const RIMS = {
  turmeric: [1, 0.74, 0.14],
  cobalt: [0.13, 0.33, 0.86],
  mint: [0.42, 0.83, 0.62],
  petal: [1, 0.5, 0.66],
} satisfies Record<string, [number, number, number]>
type Rim = keyof typeof RIMS

export interface BowlHandle {
  toss: () => void
}

interface Props {
  portions: Portion[]
  /** Grain size: 1 for the largest bowls, more for small ones so the food stays readable. */
  grain?: number
  rim?: Rim
  intro?: boolean
  className?: string
  style?: CSSProperties
  ref?: Ref<BowlHandle>
}

export default function Bowl({ portions, grain = 1, rim = "turmeric", intro, className = "", style, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const filled = useRef(false)
  const contents = JSON.stringify(portions)

  useImperativeHandle(ref, () => ({ toss: () => !calm() && engine.current?.toss(0, 0, 1) }), [])

  useEffect(() => {
    const bowl = new Engine(canvas.current!, { rim: RIMS[rim], grain })
    engine.current = bowl
    const seen = new IntersectionObserver(([entry]) => {
      bowl.visible = entry.isIntersecting
      if (entry.isIntersecting) bowl.wake()
    })
    const sized = new ResizeObserver(() => bowl.paint())
    seen.observe(canvas.current!)
    sized.observe(canvas.current!)
    return () => {
      seen.disconnect()
      sized.disconnect()
      bowl.stop()
      engine.current = null
      filled.current = false
    }
  }, [rim, grain])

  useEffect(() => {
    const poured = !calm() && (filled.current || intro)
    filled.current = true
    engine.current?.fill(portions, poured ? "poured" : "settled")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contents, rim, grain])

  function inBowl(event: PointerEvent) {
    const box = canvas.current!.getBoundingClientRect()
    return [
      ((event.clientX - box.left) / box.width - 0.5) * 2 / BOWL_SCALE,
      -((event.clientY - box.top) / box.height - 0.5) * 2 / BOWL_SCALE,
    ] as const
  }

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={`bowl ${className}`}
      style={style}
      onPointerMove={(event) => !calm() && engine.current?.stir(...inBowl(event))}
      onPointerDown={(event) => !calm() && engine.current?.toss(...inBowl(event))}
      onPointerLeave={() => engine.current?.rest()}
      onPointerUp={(event) => event.pointerType !== "mouse" && engine.current?.rest()}
    />
  )
}

const hash = (text: string) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 1, 7)

/** The bowl that stands for one dish or restaurant: same words, same bowl, every time. */
export function DishBowl({ text, ...rest }: { text: string; grain?: number; className?: string; style?: CSSProperties; intro?: boolean }) {
  const rims = Object.keys(RIMS) as Rim[]
  const kinds = recipeFor(text)
  return (
    <Bowl
      {...rest}
      rim={rims[(hash(text) >> 4) % rims.length]}
      portions={[{ tag: kinds.join(), kinds, amount: 1 }]}
    />
  )
}
