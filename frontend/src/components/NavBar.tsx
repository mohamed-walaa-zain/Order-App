import { useApp } from "../store"
import { Page } from "../types"
import BrandLogo from "./BrandLogo"
import Icon, { IconName } from "./Icon"
import OrderBowl from "./OrderBowl"

interface NavItem {
  page: Page
  label: string
  icon: IconName
  /** Left out of the phone bar; the Profile page links to it instead. */
  wideOnly?: boolean
  /** Other pages that belong to this link. */
  also?: Page[]
}

const NAV: Record<"customer" | "owner" | "admin", NavItem[]> = {
  customer: [
    { page: "browse", label: "Discover", icon: "search", also: ["restaurant"] },
    { page: "orders", label: "Orders", icon: "receipt", also: ["order-tracking"] },
    { page: "addresses", label: "Addresses", icon: "pin" },
    { page: "profile", label: "Profile", icon: "user" },
    { page: "partner-application", label: "Sell with us", icon: "store", wideOnly: true },
  ],
  owner: [
    { page: "owner-restaurants", label: "Restaurants", icon: "store", also: ["owner-meals"] },
    { page: "owner-orders", label: "Orders", icon: "receipt", also: ["order-tracking"] },
    { page: "profile", label: "Profile", icon: "user" },
  ],
  admin: [
    { page: "admin-dashboard", label: "Dashboard", icon: "tally", also: ["order-tracking"] },
    { page: "profile", label: "Profile", icon: "user" },
  ],
}

export default function NavBar() {
  const { state, navigate, cartCount, cartTotal } = useApp()
  const { user, nav } = state
  if (!user) return null

  const items = NAV[user.role]
  const links = items.map((item) => (
    <button
      key={item.page}
      className={`nav-link ${item.wideOnly ? "wide-only" : ""}`}
      aria-current={nav.page === item.page || item.also?.includes(nav.page) ? "page" : undefined}
      onClick={() => navigate(item.page)}
    >
      <Icon name={item.icon} />
      <span>{item.label}</span>
    </button>
  ))
  const cart = user.role === "customer" && (
    <button
      className="nav-cart"
      aria-current={nav.page === "cart" ? "page" : undefined}
      aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
      onClick={() => navigate("cart")}
    >
      <OrderBowl grain={2.6} />
      <span className="nav-cart-text">
        <strong>Cart</strong>
        <span>{cartCount ? `$${cartTotal.toFixed(2)}` : "Empty"}</span>
      </span>
      {cartCount > 0 && <span key={cartCount} className="nav-count">{cartCount}</span>}
    </button>
  )

  return (
    <header className="counter">
      <BrandLogo />
      <nav className="nav" aria-label="Main">
        {links}
        {cart}
      </nav>
    </header>
  )
}
