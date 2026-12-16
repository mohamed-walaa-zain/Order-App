import { useState, useEffect } from "react"
import { Order, OrderStatus } from "../types"
import { useApp } from "../store"
import { apiGetOrders, apiUpdateOrderStatus } from "../mockData"
import { OrderLines, StatusTag, STATUS_LABELS } from "../components/OrderTicket"
import OrderStatusTracker from "../components/OrderStatusTracker"
import { OrderCardSkeleton } from "../components/Skeleton"

const STATUS_SEQUENCE: OrderStatus[] = [
  "pending",
  "preparing",
  "on_the_way",
  "delivered",
]

function nextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_SEQUENCE.indexOf(current)
  if (idx === -1 || idx >= STATUS_SEQUENCE.length - 1) return null
  return STATUS_SEQUENCE[idx + 1]
}

export default function OwnerOrdersPage() {
  const { navigate, toast } = useApp()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<OrderStatus | "all">("all")

  useEffect(() => {
    apiGetOrders().then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  const handleAdvance = async (orderId: string, current: OrderStatus) => {
    const next = nextStatus(current)
    if (!next) return
    const updated = await apiUpdateOrderStatus(orderId, next)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
    toast(`Order advanced to ${STATUS_LABELS[next]}`, "success")
  }

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter)
  const activeCount = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status),
  ).length

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    })

  return (
    <main className="page">
      <div className="title-row">
        <h1>Incoming orders</h1>
        {activeCount > 0 && <p className="lead">{activeCount} active order{activeCount !== 1 ? "s" : ""}</p>}
      </div>

      <div className="segmented scrolls" role="group" aria-label="Show orders">
        {(["all", ...STATUS_SEQUENCE, "cancelled"] as const).map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s === "all" ? "All" : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {loading && <div className="rail wide">{[1, 2, 3].map((i) => <OrderCardSkeleton key={i} />)}</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty">
          <h2>No orders here</h2>
          <p>
            {filter === "all"
              ? "Orders from your restaurants will appear here."
              : `No ${STATUS_LABELS[filter].toLowerCase()} orders right now.`}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="rail wide">
          {filtered.map((order) => {
            const next = nextStatus(order.status)
            return (
              <div className="hang" key={order.id}>
                <article className="ticket">
                  <div className="ticket-head">
                    <h3>#{order.id.toUpperCase()}</h3>
                    <StatusTag status={order.status} />
                  </div>
                  <p className="soft">{order.restaurantName}, {formatDate(order.createdAt)}</p>
                  {order.status !== "delivered" && <OrderStatusTracker status={order.status} />}
                  <OrderLines order={order} />
                  <p className="soft">To {order.address.street}, {order.address.city}</p>
                  {next && (
                    <button className="btn" onClick={() => handleAdvance(order.id, order.status)}>
                      Mark as {STATUS_LABELS[next].toLowerCase()}
                    </button>
                  )}
                  {["on_the_way", "delivered"].includes(order.status) && (
                    <button className="btn plain" onClick={() => navigate("order-tracking", undefined, order.id)}>
                      Open delivery tracking
                    </button>
                  )}
                </article>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
