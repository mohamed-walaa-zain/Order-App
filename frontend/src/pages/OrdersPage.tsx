import { useState, useEffect } from "react"
import { Order } from "../types"
import { apiGetOrders, apiUpdateOrderStatus } from "../mockData"
import { useApp } from "../store"
import { OrderLines, StatusTag } from "../components/OrderTicket"
import OrderStatusTracker from "../components/OrderStatusTracker"
import { OrderCardSkeleton } from "../components/Skeleton"

export default function OrdersPage() {
  const { state, navigate, toast } = useApp()
  const justPlaced = state.nav.orderId
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiGetOrders().then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  const active = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status),
  )
  const past = orders.filter((o) =>
    ["delivered", "cancelled"].includes(o.status),
  )

  const handleCancel = async (orderId: string) => {
    const updated = await apiUpdateOrderStatus(orderId, "cancelled")
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
    toast("Order cancelled", "info")
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const ticket = (order: Order) => (
    <div className="hang" key={order.id}>
      <article className={`ticket ${order.id === justPlaced ? "printing" : ""}`}>
        <div className="ticket-head">
          <h3>{order.restaurantName}</h3>
          <StatusTag status={order.status} />
        </div>
        <p className="soft">Order #{order.id}, {formatDate(order.createdAt)}</p>
        {order.status !== "delivered" && <OrderStatusTracker status={order.status} />}
        <OrderLines order={order} />
        <p className="soft">To {order.address.street}, {order.address.city}</p>
        {["on_the_way", "delivered"].includes(order.status) && (
          <button className={`btn ${order.status === "delivered" ? "plain" : ""}`} onClick={() => navigate("order-tracking", undefined, order.id)}>
            {order.status === "on_the_way" ? "Track live delivery" : "View delivery route"}
          </button>
        )}
        {order.status === "pending" && (
          <button className="btn plain danger" onClick={() => handleCancel(order.id)}>Cancel order</button>
        )}
      </article>
    </div>
  )

  return (
    <main className="page">
      <h1>Orders</h1>
      {loading && <div className="rail wide">{[1, 2, 3].map((i) => <OrderCardSkeleton key={i} />)}</div>}

      {!loading && orders.length === 0 && (
        <div className="empty">
          <h2>No orders yet</h2>
          <p>Your order history will appear here once you place your first order.</p>
          <button className="btn" onClick={() => navigate("browse")}>Browse restaurants</button>
        </div>
      )}

      {!loading && active.length > 0 && (
        <section>
          <h2>Active orders</h2>
          <div className="rail wide">{active.map(ticket)}</div>
        </section>
      )}

      {!loading && past.length > 0 && (
        <section>
          <h2>Past orders</h2>
          <div className="rail wide past">{past.map(ticket)}</div>
        </section>
      )}
    </main>
  )
}
