import { useState, useEffect } from "react"
import { Restaurant } from "../types"
import { useApp } from "../store"
import {
  apiCreateRestaurant,
  apiDeleteRestaurant,
  apiGetOwnerRestaurants,
  apiUpdateRestaurant,
} from "../mockData"
import Icon from "../components/Icon"
import Plate from "../components/Plate"
import { RestaurantCardSkeleton } from "../components/Skeleton"

const EMPTY_FORM = { name: "", address: "", cuisine: "", latitude: null as number | null, longitude: null as number | null }

export default function OwnerRestaurantsPage() {
  const { navigate, toast } = useApp()
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    apiGetOwnerRestaurants()
      .then(setRestaurants)
      .catch((error) =>
        toast(
          error instanceof Error ? error.message : "Could not load restaurants",
          "error",
        ),
      )
      .finally(() => setLoading(false))
  }, [toast])

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(true)
  }
  const openEdit = (r: Restaurant) => {
    setForm({ name: r.name, address: r.address, cuisine: r.cuisine, latitude: r.latitude ?? null, longitude: r.longitude ?? null })
    setEditId(r.id)
    setShowForm(true)
  }
  const closeForm = () => {
    setShowForm(false)
    setEditId(null)
  }

  const handleSave = async () => {
    if (!form.name || !form.address) {
      toast("Name and address are required", "error")
      return
    }
    if (editId) {
      const updated = await apiUpdateRestaurant(editId, {
        name: form.name,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
      })
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === editId ? { ...updated, cuisine: form.cuisine } : r,
        ),
      )
      toast("Restaurant updated", "success")
    } else {
      const created = await apiCreateRestaurant({
        name: form.name,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
      })
      const newR: Restaurant = { ...created, cuisine: form.cuisine }
      setRestaurants((prev) => [...prev, newR])
      toast("Restaurant added!", "success")
    }
    closeForm()
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast("Location is not available in this browser", "error")
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({ ...current, latitude: coords.latitude, longitude: coords.longitude }))
        toast("Restaurant pin added", "success")
      },
      () => toast("Location permission was not granted", "error"),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handleDelete = async (id: string) => {
    await apiDeleteRestaurant(id)
    setRestaurants((prev) => prev.filter((r) => r.id !== id))
    toast("Restaurant removed", "info")
  }

  const toggleOpen = async (id: string) => {
    const restaurant = restaurants.find((item) => item.id === id)
    if (!restaurant) return
    const updated = await apiUpdateRestaurant(id, {
      isOpen: !restaurant.isOpen,
    })
    setRestaurants((prev) => prev.map((r) => (r.id === id ? updated : r)))
  }

  return (
    <main className="page">
      <div className="title-row">
        <div>
          <h1>My restaurants</h1>
          <p className="lead">{restaurants.length} location{restaurants.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn small" onClick={openAdd}>Add restaurant</button>
      </div>

      {showForm && (
        <div className="form sheet">
          <h2>{editId ? "Edit restaurant" : "New restaurant"}</h2>
          <label className="field">
            Restaurant name
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="field">
            Address
            <input type="text" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </label>
          <label className="field">
            Cuisine
            <input type="text" value={form.cuisine} placeholder="Lebanese" onChange={(e) => setForm((f) => ({ ...f, cuisine: e.target.value }))} />
          </label>
          <button className="btn ghost" onClick={useCurrentLocation}>
            <Icon name="target" /> {form.latitude == null ? "Add restaurant map pin" : "Restaurant pin added. Update location"}
          </button>
          <div className="actions">
            <button className="btn ghost" onClick={closeForm}>Cancel</button>
            <button className="btn" onClick={handleSave}>{editId ? "Update" : "Save restaurant"}</button>
          </div>
        </div>
      )}

      {loading && <div className="places">{[1, 2, 3].map((i) => <RestaurantCardSkeleton key={i} />)}</div>}

      {!loading && restaurants.length > 0 && (
        <div className="places">
          {restaurants.map((r) => (
            <article key={r.id} className="place">
              <Plate restaurant={r} grain={1.35} />
              <h2 className="place-name">{r.name}</h2>
              <span className="place-address">{r.address}</span>
              <button className="toggle" aria-pressed={r.isOpen} aria-label={`${r.name} open`} onClick={() => toggleOpen(r.id)}>
                <span className="toggle-track" aria-hidden="true" />
                {r.isOpen ? "Open" : "Closed"}
              </button>
              <span className="place-actions">
                <button className="btn small" onClick={() => navigate("owner-meals", r.id)}>Meals</button>
                <button className="quiet" onClick={() => openEdit(r)} aria-label={`Edit ${r.name}`}>Edit</button>
                <button className="quiet danger" onClick={() => handleDelete(r.id)} aria-label={`Delete ${r.name}`}>Delete</button>
              </span>
            </article>
          ))}
        </div>
      )}

      {!loading && restaurants.length === 0 && (
        <div className="empty">
          <h2>No restaurants yet</h2>
          <p>Add your first restaurant to start accepting orders.</p>
          <button className="btn" onClick={openAdd}>Add restaurant</button>
        </div>
      )}
    </main>
  )
}
