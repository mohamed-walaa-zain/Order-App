import { Order, OrderStatus } from "../types"

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

export function StatusTag({ status }: { status: OrderStatus }) {
  return <span className={`tag ${status}`}>{STATUS_LABELS[status]}</span>
}

/** What was ordered, as printed on every ticket. */
export function OrderLines({ order }: { order: Order }) {
  return (
    <div className="lines">
      {order.items.map((item, index) => (
        <p className="row" key={index}>
          <span><b>{item.quantity}×</b> {item.meal.name}</span>
          <span>${(item.price * item.quantity).toFixed(2)}</span>
        </p>
      ))}
      <p className="sum"><span>Total</span><strong>${order.total.toFixed(2)}</strong></p>
    </div>
  )
}
