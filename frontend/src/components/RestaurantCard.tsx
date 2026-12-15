import { Restaurant } from "../types"
import { useApp } from "../store"
import Plate from "./Plate"

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const { navigate } = useApp()
  const facts = [restaurant.cuisine, restaurant.rating && `★ ${restaurant.rating}`, restaurant.deliveryTime].filter(Boolean)

  return (
    <button className="place" onClick={() => navigate("restaurant", restaurant.id)}>
      <Plate restaurant={restaurant} grain={1.35} />
      <span className="place-name">{restaurant.name}</span>
      <span className="place-address">{restaurant.address}</span>
      <span className="place-facts">
        <span className={`open-sign ${restaurant.isOpen ? "open" : ""}`}>{restaurant.isOpen ? "Open" : "Closed"}</span>
        {facts.map((fact) => <span key={fact}>{fact}</span>)}
      </span>
    </button>
  )
}
