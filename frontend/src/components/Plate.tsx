import { Restaurant } from "../types"
import { DishBowl } from "./Bowl"

/** A restaurant on the table: its photo when it has one, otherwise a bowl made from its name. */
export default function Plate({ restaurant, grain }: { restaurant: Restaurant; grain?: number }) {
  const style = { viewTransitionName: `plate-${restaurant.id}` } as React.CSSProperties
  return (
    <span className={`plate ${restaurant.isOpen ? "" : "covered"}`} style={style}>
      {restaurant.imageUrl ? (
        <img src={restaurant.imageUrl} alt="" />
      ) : (
        <DishBowl text={`${restaurant.name} ${restaurant.cuisine}`} grain={grain} />
      )}
      {!restaurant.isOpen && <span className="cloche" aria-hidden="true" />}
    </span>
  )
}
