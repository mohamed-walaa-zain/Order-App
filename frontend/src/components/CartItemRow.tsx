import { CartLineItem } from "../types"
import { useApp } from "../store"
import Icon from "./Icon"
import Stepper from "./Stepper"

export default function CartItemRow({ item }: { item: CartLineItem }) {
  const { removeFromCart, setCartQty } = useApp()
  const { meal, quantity } = item

  return (
    <div className="line-item">
      <span className="line-name">{meal.name}</span>
      <span className="line-price">${(meal.price * quantity).toFixed(2)}</span>
      <Stepper
        name={meal.name}
        quantity={quantity}
        onLess={() => setCartQty(meal.id, quantity - 1)}
        onMore={() => setCartQty(meal.id, quantity + 1)}
      />
      <button className="quiet-icon" onClick={() => removeFromCart(meal.id)} aria-label={`Remove ${meal.name}`}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
