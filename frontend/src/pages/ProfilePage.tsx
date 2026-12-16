import { DishBowl } from "../components/Bowl"
import Icon, { IconName } from "../components/Icon"
import { useApp } from "../store"
import { Page, Role } from "../types"

const ROLE_LABELS: Record<Role, string> = { customer: "Customer", owner: "Restaurant owner", admin: "Admin" }

const LINKS: Record<Role, { icon: IconName; label: string; page: Page }[]> = {
  customer: [
    { icon: "receipt", label: "Order history", page: "orders" },
    { icon: "pin", label: "Saved addresses", page: "addresses" },
    { icon: "store", label: "Sell with us", page: "partner-application" },
  ],
  owner: [
    { icon: "store", label: "My restaurants", page: "owner-restaurants" },
    { icon: "receipt", label: "Incoming orders", page: "owner-orders" },
  ],
  admin: [],
}

export default function ProfilePage() {
  const { state, logout, navigate } = useApp()
  const { user } = state
  if (!user) return null

  return (
    <main className="page narrow">
      <h1>Profile</h1>
      <div className="who">
        <DishBowl text={user.name} grain={2} className="who-bowl" />
        <div>
          <h2>{user.name}</h2>
          <p className="breakable">{user.email}</p>
          <p className="soft">{ROLE_LABELS[user.role]}</p>
        </div>
      </div>
      <div className="link-list">
        {LINKS[user.role].map(({ icon, label, page }) => (
          <button key={page} onClick={() => navigate(page)}>
            <Icon name={icon} /> {label}
          </button>
        ))}
      </div>
      <button className="btn ghost" onClick={logout}>Sign out</button>
    </main>
  )
}
