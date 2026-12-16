import { useState, useEffect } from "react"
import { Address } from "../types"
import { useApp } from "../store"
import { apiCreateAddress, apiCreateOrder, apiGetAddresses } from "../mockData"
import { pop } from "../bowl/fx"
import { recipeFor } from "../bowl/recipes"
import CartItemRow from "../components/CartItemRow"
import OrderBowl from "../components/OrderBowl"
import AddressCard from "../components/AddressCard"

export default function CartPage() {
  const { state, navigate, cartTotal, clearCart, setAddress, toast } = useApp()
  const { cart, selectedAddress } = state
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [showAddNew, setShowAddNew] = useState(false)
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    street: "",
    city: "",
    phone: "",
  })

  useEffect(() => {
    apiGetAddresses().then((addrs) => {
      setAddresses(addrs)
      if (addrs.length > 0 && !selectedAddress) setAddress(addrs[0])
      setLoadingAddresses(false)
    })
  }, [])

  const deliveryFee = 2.5
  const total = cartTotal + deliveryFee

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast("Please select a delivery address", "error")
      return
    }
    if (cart.length === 0) {
      toast("Your cart is empty", "error")
      return
    }
    setPlacing(true)
    try {
      const order = await apiCreateOrder({
        restaurant_id: cart[0].meal.restaurantId,
        address_id: selectedAddress.id,
        items: cart.map((item) => ({
          meal_id: item.meal.id,
          quantity: item.quantity,
        })),
      })
      const food = cart.flatMap(({ meal }) => recipeFor(`${meal.name} ${meal.description}`))
      pop(innerWidth / 2, innerHeight * 0.55, 70, food, 3)
      clearCart()
      toast(
        "Order placed! Hang tight, the restaurant is getting to work.",
        "success",
      )
      navigate("orders", undefined, order.id)
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not place the order",
        "error",
      )
    } finally {
      setPlacing(false)
    }
  }

  if (cart.length === 0) {
    return (
      <main className="page empty cart-empty">
        <OrderBowl grain={1.4} />
        <h1>Your cart is empty</h1>
        <p>Browse restaurants and add some items to get started.</p>
        <button className="btn" onClick={() => navigate("browse")}>Browse restaurants</button>
      </main>
    )
  }

  return (
    <main className="page cart">
      <div className="cart-bowl">
        <h1>Your cart</h1>
        <OrderBowl grain={1.3} />
      </div>

      <div className="cart-work">
        <section className="deliver-to" aria-labelledby="deliver-to">
          <div className="title-row">
            <h2 id="deliver-to">Delivery address</h2>
            <button className="quiet" onClick={() => setShowAddNew((v) => !v)}>{showAddNew ? "Cancel" : "Add new"}</button>
          </div>
          {loadingAddresses ? (
            <p className="soft">Loading addresses…</p>
          ) : (
            addresses.map((addr) => (
              <AddressCard key={addr.id} address={addr} selected={selectedAddress?.id === addr.id} onSelect={() => setAddress(addr)} />
            ))
          )}
          {!loadingAddresses && addresses.length === 0 && !showAddNew && (
            <p className="soft">No saved addresses. Use “Add new” to enter one.</p>
          )}
          {showAddNew && (
            <div className="form">
              <div className="segmented" role="group" aria-label="Address label">
                {["Home", "Work", "Other"].map((label) => (
                  <button key={label} aria-pressed={newAddr.label === label} onClick={() => setNewAddr((a) => ({ ...a, label }))}>{label}</button>
                ))}
              </div>
              <label className="field">
                Street address
                <input type="text" value={newAddr.street} autoComplete="street-address" onChange={(e) => setNewAddr((a) => ({ ...a, street: e.target.value }))} />
              </label>
              <label className="field">
                City
                <input type="text" value={newAddr.city} autoComplete="address-level2" onChange={(e) => setNewAddr((a) => ({ ...a, city: e.target.value }))} />
              </label>
              <label className="field">
                Phone number
                <input type="tel" value={newAddr.phone} autoComplete="tel" onChange={(e) => setNewAddr((a) => ({ ...a, phone: e.target.value }))} />
              </label>
              <button
                className="btn"
                onClick={async () => {
                  if (!newAddr.street || !newAddr.city || !newAddr.phone) {
                    toast("Please fill all address fields", "error")
                    return
                  }
                  const addr = await apiCreateAddress(newAddr)
                  setAddresses((prev) => [...prev, addr])
                  setAddress(addr)
                  setShowAddNew(false)
                  toast("Address added", "success")
                }}
              >
                Save address
              </button>
            </div>
          )}
        </section>

        <section className="ticket bill" aria-labelledby="bill">
          <h2 id="bill">Order summary</h2>
          {cart.map((item) => <CartItemRow key={item.meal.id} item={item} />)}
          <p className="row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></p>
          <p className="row"><span>Delivery fee</span><span>${deliveryFee.toFixed(2)}</span></p>
          <p className="sum"><span>Total</span><strong key={total}>${total.toFixed(2)}</strong></p>
          <button className="btn" onClick={handlePlaceOrder} disabled={placing}>
            {placing ? "Placing order…" : `Place order, $${total.toFixed(2)}`}
          </button>
        </section>
      </div>
    </main>
  )
}
