import { useCallback, useEffect, useState } from "react"
import {
  apiGetAdminOverview,
  apiGetOrders,
  apiGetOwnerApplications,
  apiReviewOwnerApplication,
} from "../mockData"
import { AdminStats, Order, OwnerApplication } from "../types"
import { StatusTag } from "../components/OrderTicket"
import { useApp } from "../store"

export default function AdminDashboardPage() {
  const { navigate, toast } = useApp()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [applications, setApplications] = useState<OwnerApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<string | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [stamps, setStamps] = useState<Record<string, "Approved" | "Rejected">>({})

  const load = useCallback(async () => {
    try {
      const [overview, pending, recentOrders] = await Promise.all([
        apiGetAdminOverview(),
        apiGetOwnerApplications(),
        apiGetOrders(),
      ])
      setStats(overview)
      setApplications(pending)
      setOrders(recentOrders)
    } catch (error: any) {
      toast(error.message ?? "Could not load admin dashboard", "error")
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  async function review(id: string, decision: "approve" | "reject") {
    setReviewing(id)
    try {
      await apiReviewOwnerApplication(id, decision)
      // Leave the stamped ticket up long enough to read before it comes down.
      setStamps((current) => ({ ...current, [id]: decision === "approve" ? "Approved" : "Rejected" }))
      await new Promise((done) => setTimeout(done, 900))
      setApplications((current) =>
        current.filter((application) => application.id !== id),
      )
      setStats((current) =>
        current
          ? {
              ...current,
              pendingApplications: Math.max(0, current.pendingApplications - 1),
              restaurantOwners:
                current.restaurantOwners + (decision === "approve" ? 1 : 0),
            }
          : current,
      )
      toast(
        `Application ${decision === "approve" ? "approved" : "rejected"}`,
        "success",
      )
    } catch (error: any) {
      toast(error.message ?? "Review failed", "error")
    } finally {
      setReviewing(null)
    }
  }

  return (
    <main className="page">
      <h1>Admin dashboard</h1>
      <p className="lead">Review restaurant partners and monitor the marketplace from one protected workspace.</p>
      {loading ? (
        <p className="soft">Loading dashboard…</p>
      ) : (
        <>
          <dl className="tally">
            {[
              ["Customers", stats?.customers],
              ["Restaurant owners", stats?.restaurantOwners],
              ["Restaurants", stats?.restaurants],
              ["Orders", stats?.orders],
              ["Awaiting review", stats?.pendingApplications],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <dt>{label}</dt>
                <dd key={value}>{value ?? 0}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h2>Pending applications</h2>
            {applications.length === 0 ? (
              <div className="empty">
                <h3>All caught up</h3>
                <p>There are no restaurant applications waiting for review.</p>
              </div>
            ) : (
              <div className="rail wide">
                {applications.map((application) => (
                  <div className="hang" key={application.id}>
                    <article className="ticket">
                      <h3>{application.businessName}</h3>
                      <p className="soft">{application.applicant?.name ?? "Applicant"}</p>
                      <p className="soft breakable">{application.applicant?.email ?? "Email unavailable"}</p>
                      {application.notes && <p>{application.notes}</p>}
                      <div className="actions">
                        <button className="btn plain danger" disabled={reviewing === application.id} onClick={() => review(application.id, "reject")}>Reject</button>
                        <button className="btn" disabled={reviewing === application.id} onClick={() => review(application.id, "approve")}>Approve owner</button>
                      </div>
                      {stamps[application.id] && (
                        <span className={`stamp ${stamps[application.id].toLowerCase()}`} role="status">{stamps[application.id]}</span>
                      )}
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2>Recent orders</h2>
            {orders.length === 0 ? (
              <p className="soft">No orders yet.</p>
            ) : (
              <ul className="order-list">
                {orders.map((order) => (
                  <li key={order.id}>
                    <strong>#{order.id}</strong>
                    <span>{order.restaurantName}</span>
                    <span className="soft">{order.address.city}</span>
                    <StatusTag status={order.status} />
                    <button className="quiet" onClick={() => navigate("order-tracking", undefined, order.id)} aria-label={`Inspect tracking for order ${order.id}`}>
                      Inspect tracking
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  )
}
