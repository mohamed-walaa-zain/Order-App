import { useState, useEffect } from "react"
import { Restaurant, Meal } from "../types"
import { apiGetRestaurant, apiGetMeals, seenRestaurant } from "../mockData"
import { useApp } from "../store"
import MealRow from "../components/MealRow"
import { MealRowSkeleton } from "../components/Skeleton"
import CartItemRow from "../components/CartItemRow"
import Icon from "../components/Icon"
import OrderBowl from "../components/OrderBowl"
import Plate from "../components/Plate"

export default function RestaurantDetailPage() {
  const { state, navigate, cartTotal } = useApp()
  const restaurantId = state.nav.restaurantId ?? ""
  const [restaurant, setRestaurant] = useState<Restaurant | null>(() => seenRestaurant(restaurantId))
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState("")
  const cartItems = state.cart.filter(
    (i) => i.meal.restaurantId === restaurantId,
  )
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      apiGetRestaurant(restaurantId),
      apiGetMeals(restaurantId),
    ]).then(([r, m]) => {
      if (cancelled) return
      setRestaurant(r)
      setMeals(m)
      const cats = [...new Set(m.map((x) => x.category ?? "Other"))]
      setActiveCategory(cats[0] ?? "")
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [restaurantId])

  const categories = [...new Set(meals.map((m) => m.category ?? "Other"))]
  const mealsByCategory = meals.filter(
    (m) => (m.category ?? "Other") === activeCategory,
  )

  const handleCheckout = () => {
    if (cartItems.length === 0) return
    navigate("cart")
  }

  return (
    <main className="page restaurant">
      <button className="back" onClick={() => navigate("browse")}><Icon name="back" /> All restaurants</button>
      <header className="restaurant-head">
        {restaurant ? <Plate restaurant={restaurant} grain={1.25} /> : <span className="plate empty-plate" />}
        {restaurant && (
          <div>
            <h1>{restaurant.name}</h1>
            <p className="lead">{restaurant.address}</p>
            <p className="place-facts">
              <span className={`open-sign ${restaurant.isOpen ? "open" : ""}`}>{restaurant.isOpen ? "Open" : "Closed"}</span>
              {restaurant.cuisine && <span>{restaurant.cuisine}</span>}
              {restaurant.rating > 0 && <span>★ {restaurant.rating}</span>}
            </p>
          </div>
        )}
      </header>

      <div className="menu-layout">
        <section aria-label="Menu">
          {!loading && categories.length > 1 && (
            <div className="segmented scrolls" role="group" aria-label="Menu sections">
              {categories.map((cat) => (
                <button key={cat} aria-pressed={activeCategory === cat} onClick={() => setActiveCategory(cat)}>{cat}</button>
              ))}
            </div>
          )}
          {loading && Array.from({ length: 4 }).map((_, i) => <MealRowSkeleton key={i} />)}
          {!loading && mealsByCategory.map((meal) => <MealRow key={meal.id} meal={meal} />)}
        </section>

        <aside className="order-side" aria-label="Your order">
          <OrderBowl />
          <div className="ticket">
            <h2>Your order</h2>
            {cartItems.length === 0 ? (
              <p className="soft">Add a dish and watch it land in the bowl.</p>
            ) : (
              <>
                {cartItems.map((item) => <CartItemRow key={item.meal.id} item={item} />)}
                <p className="sum"><span>Total</span><strong>${cartTotal.toFixed(2)}</strong></p>
                <button className="btn" onClick={handleCheckout}>Proceed to checkout</button>
              </>
            )}
          </div>
        </aside>
      </div>

      {cartCount > 0 && (
        <button className="cart-bar btn" onClick={handleCheckout}>
          <span>View cart ({cartCount})</span>
          <span>${cartTotal.toFixed(2)}</span>
        </button>
      )}
    </main>
  )
}
