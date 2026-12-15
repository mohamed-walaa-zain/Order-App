import { useRef } from "react"
import { throwInto } from "../bowl/fx"
import { recipeFor } from "../bowl/recipes"
import { Meal } from "../types"
import { useApp } from "../store"
import { DishBowl } from "./Bowl"
import Stepper from "./Stepper"

export default function MealRow({ meal }: { meal: Meal }) {
  const { addToCart, setCartQty, state } = useApp()
  const dish = useRef<HTMLDivElement>(null)
  const quantity = state.cart.find((item) => item.meal.id === meal.id)?.quantity ?? 0
  const words = `${meal.name} ${meal.description}`

  const add = () => {
    throwInto(dish.current!, recipeFor(words))
    addToCart(meal)
  }

  return (
    <article className={`meal ${meal.isAvailable ? "" : "unavailable"}`}>
      <div className="meal-dish" ref={dish}>
        {meal.imageUrl ? <img src={meal.imageUrl} alt="" /> : <DishBowl text={words} grain={1.9} />}
      </div>
      <div className="meal-words">
        <h3>{meal.name}</h3>
        <p>{meal.description}</p>
      </div>
      <div className="meal-buy">
        <span className="price">${meal.price.toFixed(2)}</span>
        {!meal.isAvailable ? (
          <span className="soft">Unavailable</span>
        ) : quantity === 0 ? (
          <button className="btn small" onClick={add} aria-label={`Add ${meal.name}`}>Add</button>
        ) : (
          <Stepper name={meal.name} quantity={quantity} onLess={() => setCartQty(meal.id, quantity - 1)} onMore={add} />
        )}
      </div>
    </article>
  )
}
