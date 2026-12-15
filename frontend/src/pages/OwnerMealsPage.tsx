import { useState, useEffect } from "react"
import { Meal, Restaurant } from "../types"
import { useApp } from "../store"
import {
  apiCreateMeal,
  apiDeleteMeal,
  apiGetMeals,
  apiGetRestaurant,
  apiUpdateMeal,
} from "../mockData"
import { DishBowl } from "../components/Bowl"
import Icon from "../components/Icon"
import { MealRowSkeleton } from "../components/Skeleton"

const EMPTY_FORM = { name: "", description: "", price: "", category: "Mains" }
const CATEGORIES = ["Starters", "Mains", "Sides", "Desserts", "Drinks"]

export default function OwnerMealsPage() {
  const { state, navigate, toast } = useApp()
  const restaurantId = state.nav.restaurantId ?? ""
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    Promise.all([apiGetRestaurant(restaurantId), apiGetMeals(restaurantId)])
      .then(([restaurantData, mealsData]) => {
        setRestaurant(restaurantData)
        setMeals(mealsData)
      })
      .finally(() => setLoading(false))
  }, [restaurantId])

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(true)
  }
  const openEdit = (m: Meal) => {
    setForm({
      name: m.name,
      description: m.description,
      price: String(m.price),
      category: m.category ?? "Mains",
    })
    setEditId(m.id)
    setShowForm(true)
  }
  const closeForm = () => {
    setShowForm(false)
    setEditId(null)
  }

  const handleSave = async () => {
    if (!form.name || !form.price) {
      toast("Name and price are required", "error")
      return
    }
    const price = parseFloat(form.price)
    if (isNaN(price) || price <= 0) {
      toast("Enter a valid price", "error")
      return
    }
    if (editId) {
      const updated = await apiUpdateMeal(editId, {
        name: form.name,
        description: form.description,
        price,
      })
      setMeals((prev) =>
        prev.map((m) =>
          m.id === editId ? { ...updated, category: form.category } : m,
        ),
      )
      toast("Meal updated", "success")
    } else {
      const created = await apiCreateMeal(restaurantId, {
        name: form.name,
        description: form.description,
        price,
      })
      const newMeal: Meal = { ...created, category: form.category }
      setMeals((prev) => [...prev, newMeal])
      toast("Meal added!", "success")
    }
    closeForm()
  }

  const handleDelete = async (id: string) => {
    await apiDeleteMeal(id)
    setMeals((prev) => prev.filter((m) => m.id !== id))
    toast("Meal removed", "info")
  }

  const toggleAvailable = async (id: string) => {
    const meal = meals.find((item) => item.id === id)
    if (!meal) return
    const updated = await apiUpdateMeal(id, { isAvailable: !meal.isAvailable })
    setMeals((prev) =>
      prev.map((m) => (m.id === id ? { ...updated, category: m.category } : m)),
    )
  }

  const categories = [...new Set(meals.map((m) => m.category ?? "Other"))]

  return (
    <main className="page">
      <button className="back" onClick={() => navigate("owner-restaurants")}><Icon name="back" /> My restaurants</button>
      <div className="title-row">
        <div>
          <h1>{restaurant?.name ?? "Restaurant"} meals</h1>
          <p className="lead">{meals.length} item{meals.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn small" onClick={openAdd}>Add meal</button>
      </div>

      {showForm && (
        <div className="form sheet with-preview">
          <DishBowl text={`${form.name} ${form.description}`} grain={1.5} className="preview-bowl" />
          <div className="form">
            <h2>{editId ? "Edit meal" : "New meal"}</h2>
            <label className="field">
              Meal name
              <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="field">
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={2}
                placeholder="Name the ingredients and they appear in the bowl."
              />
            </label>
            <div className="actions">
              <label className="field">
                Price ($)
                <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} min="0" step="0.5" />
              </label>
              <label className="field">
                Category
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
            <div className="actions">
              <button className="btn ghost" onClick={closeForm}>Cancel</button>
              <button className="btn" onClick={handleSave}>{editId ? "Update" : "Save meal"}</button>
            </div>
          </div>
        </div>
      )}

      {loading && Array.from({ length: 4 }).map((_, i) => <MealRowSkeleton key={i} />)}

      {!loading && categories.map((cat) => (
        <section key={cat}>
          {categories.length > 1 && <h2>{cat}</h2>}
          {meals.filter((m) => (m.category ?? "Other") === cat).map((meal) => (
            <article key={meal.id} className={`meal ${meal.isAvailable ? "" : "unavailable"}`}>
              <div className="meal-dish">
                {meal.imageUrl ? <img src={meal.imageUrl} alt="" /> : <DishBowl text={`${meal.name} ${meal.description}`} grain={1.9} />}
              </div>
              <div className="meal-words">
                <h3>{meal.name}</h3>
                <p>{meal.description}</p>
              </div>
              <div className="meal-buy owner">
                <span className="price">${meal.price.toFixed(2)}</span>
                <button className="toggle" aria-pressed={meal.isAvailable} aria-label={`${meal.name} available`} onClick={() => toggleAvailable(meal.id)}>
                  <span className="toggle-track" aria-hidden="true" />
                  {meal.isAvailable ? "Available" : "Unavailable"}
                </button>
                <span>
                  <button className="quiet" onClick={() => openEdit(meal)} aria-label={`Edit ${meal.name}`}>Edit</button>
                  <button className="quiet danger" onClick={() => handleDelete(meal.id)} aria-label={`Delete ${meal.name}`}>Delete</button>
                </span>
              </div>
            </article>
          ))}
        </section>
      ))}

      {!loading && meals.length === 0 && (
        <div className="empty">
          <h2>No meals yet</h2>
          <p>Add your first meal to start building your menu.</p>
          <button className="btn" onClick={openAdd}>Add meal</button>
        </div>
      )}
    </main>
  )
}
