import { useEffect, useRef, useState } from "react"
import { Portion } from "../bowl/engine"
import { recipeFor } from "../bowl/recipes"
import { useApp } from "../store"
import Bowl from "./Bowl"

/** Everything in the cart, as one bowl. It fills as dishes are added. */
export default function OrderBowl({ grain = 1.5, className }: { grain?: number; className?: string }) {
  const { state, cartCount } = useApp()
  const portions: Portion[] = state.cart.map(({ meal, quantity }) => ({
    tag: meal.id,
    kinds: recipeFor(`${meal.name} ${meal.description}`),
    amount: quantity * 0.13,
  }))
  const [shown, setShown] = useState(portions)
  const before = useRef(cartCount)

  useEffect(() => {
    // New food is still in the air: let it land before the bowl fills.
    const wait = cartCount > before.current ? 380 : 0
    before.current = cartCount
    const timer = setTimeout(() => setShown(portions), wait)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.cart])

  return (
    <span data-order-bowl className={`order-bowl ${className ?? ""}`}>
      <Bowl portions={shown} grain={grain} rim="turmeric" />
    </span>
  )
}
