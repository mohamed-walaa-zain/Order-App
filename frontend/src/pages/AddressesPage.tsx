import { useState, useEffect } from "react"
import { Address } from "../types"
import { useApp } from "../store"
import {
  apiCreateAddress,
  apiDeleteAddress,
  apiGetAddresses,
  apiUpdateAddress,
} from "../mockData"
import AddressCard from "../components/AddressCard"
import Icon from "../components/Icon"

const EMPTY_FORM = { label: "Home", street: "", city: "", phone: "", latitude: null as number | null, longitude: null as number | null }

export default function AddressesPage() {
  const { toast } = useApp()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    apiGetAddresses().then((data) => {
      setAddresses(data)
      setLoading(false)
    })
  }, [])

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(true)
  }
  const openEdit = (a: Address) => {
    setForm({ label: a.label, street: a.street, city: a.city, phone: a.phone, latitude: a.latitude ?? null, longitude: a.longitude ?? null })
    setEditId(a.id)
    setShowForm(true)
  }
  const closeForm = () => {
    setShowForm(false)
    setEditId(null)
  }

  const handleSave = async () => {
    if (!form.street || !form.city || !form.phone) {
      toast("Please fill all fields", "error")
      return
    }
    try {
      if (editId) {
        const updated = await apiUpdateAddress(editId, form)
        setAddresses((prev) => prev.map((a) => (a.id === editId ? updated : a)))
        toast("Address updated", "success")
      } else {
        const newAddr = await apiCreateAddress(form)
        setAddresses((prev) => [...prev, newAddr])
        toast("Address added", "success")
      }
      closeForm()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not save address",
        "error",
      )
    }
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast("Location is not available in this browser", "error")
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({ ...current, latitude: coords.latitude, longitude: coords.longitude }))
        toast("Delivery pin added", "success")
      },
      () => toast("Location permission was not granted", "error"),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handleDelete = async (id: string) => {
    try {
      await apiDeleteAddress(id)
      setAddresses((prev) => prev.filter((a) => a.id !== id))
      toast("Address removed", "info")
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not remove address",
        "error",
      )
    }
  }

  return (
    <main className="page narrow">
      <div className="title-row">
        <h1>Addresses</h1>
        <button className="btn small" onClick={openAdd}>Add address</button>
      </div>

      {showForm && (
        <div className="form sheet">
          <h2>{editId ? "Edit address" : "New address"}</h2>
          <div className="segmented" role="group" aria-label="Address label">
            {["Home", "Work", "Other"].map((label) => (
              <button key={label} aria-pressed={form.label === label} onClick={() => setForm((f) => ({ ...f, label }))}>{label}</button>
            ))}
          </div>
          <label className="field">
            Street address
            <input type="text" value={form.street} autoComplete="street-address" onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))} />
          </label>
          <label className="field">
            City
            <input type="text" value={form.city} autoComplete="address-level2" onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          </label>
          <label className="field">
            Phone number
            <input type="tel" value={form.phone} autoComplete="tel" onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </label>
          <button className="btn ghost" onClick={useCurrentLocation}>
            <Icon name="target" /> {form.latitude == null ? "Add precise delivery pin" : "Delivery pin added. Update location"}
          </button>
          <div className="actions">
            <button className="btn ghost" onClick={closeForm}>Cancel</button>
            <button className="btn" onClick={handleSave}>{editId ? "Update" : "Save address"}</button>
          </div>
        </div>
      )}

      {loading && [1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 92, marginBottom: 12 }} />)}

      {!loading && addresses.map((a) => (
        <AddressCard key={a.id} address={a} onEdit={() => openEdit(a)} onDelete={() => handleDelete(a.id)} />
      ))}
      {!loading && addresses.length === 0 && (
        <div className="empty">
          <h2>No saved addresses</h2>
          <p>Add your first delivery address to get started.</p>
        </div>
      )}
    </main>
  )
}
