import { lazy, Suspense, useEffect } from "react"
import { listenForTouch } from "./bowl/fx"
import { AppProvider, useApp } from "./store"
import NavBar from "./components/NavBar"
import ToastContainer from "./components/Toast"
import AuthPage from "./pages/AuthPage"
import BrowsePage from "./pages/BrowsePage"
import RestaurantDetailPage from "./pages/RestaurantDetailPage"
import CartPage from "./pages/CartPage"
import AddressesPage from "./pages/AddressesPage"
import OrdersPage from "./pages/OrdersPage"
import ProfilePage from "./pages/ProfilePage"
import OwnerRestaurantsPage from "./pages/OwnerRestaurantsPage"
import OwnerMealsPage from "./pages/OwnerMealsPage"
import OwnerOrdersPage from "./pages/OwnerOrdersPage"
import PartnerApplicationPage from "./pages/PartnerApplicationPage"
import AdminDashboardPage from "./pages/AdminDashboardPage"

// Only this page needs the map library.
const TrackingPage = lazy(() => import("./pages/TrackingPage"))

function Router() {
  const { state } = useApp()
  const { user, nav } = state

  if (state.sessionLoading) {
    return <p className="loading-page">Loading…</p>
  }

  // Unauthenticated routes
  if (!user) {
    return <AuthPage />
  }

  // Authenticated routes
  switch (nav.page) {
    case "browse":
      return <BrowsePage />
    case "restaurant":
      return <RestaurantDetailPage />
    case "cart":
      return <CartPage />
    case "addresses":
      return <AddressesPage />
    case "orders":
      return <OrdersPage />
    case "order-tracking":
      return (
        <Suspense fallback={<p className="loading-page">Loading…</p>}>
          <TrackingPage />
        </Suspense>
      )
    case "profile":
      return <ProfilePage />
    case "owner-restaurants":
      return <OwnerRestaurantsPage />
    case "owner-meals":
      return <OwnerMealsPage />
    case "owner-orders":
      return <OwnerOrdersPage />
    case "partner-application":
      return <PartnerApplicationPage />
    case "admin-dashboard":
      return <AdminDashboardPage />
    default:
      return user.role === "admin" ? (
        <AdminDashboardPage />
      ) : user.role === "owner" ? (
        <OwnerRestaurantsPage />
      ) : (
        <BrowsePage />
      )
  }
}

function AppShell() {
  const { state } = useApp()
  useEffect(listenForTouch, [])
  return (
    <>
      {state.user && <NavBar />}
      <Router />
      <ToastContainer />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
