export function RestaurantCardSkeleton() {
  return (
    <div className="place" aria-hidden="true">
      <span className="plate empty-plate" />
      <span className="skeleton" style={{ width: "60%", height: 26 }} />
      <span className="skeleton" style={{ width: "80%", height: 14 }} />
    </div>
  )
}

export function MealRowSkeleton() {
  return (
    <div className="meal" aria-hidden="true">
      <div className="meal-dish"><span className="plate empty-plate" /></div>
      <div className="meal-words">
        <span className="skeleton" style={{ width: "55%", height: 22 }} />
        <span className="skeleton" style={{ width: "85%", height: 14, marginTop: 10 }} />
      </div>
    </div>
  )
}

export function OrderCardSkeleton() {
  return (
    <div className="hang" aria-hidden="true">
      <div className="ticket">
        <span className="skeleton" style={{ width: "50%", height: 24 }} />
        <span className="skeleton" style={{ width: "70%", height: 14, margin: "14px 0 40px" }} />
        <span className="skeleton" style={{ width: "100%", height: 10 }} />
      </div>
    </div>
  )
}
