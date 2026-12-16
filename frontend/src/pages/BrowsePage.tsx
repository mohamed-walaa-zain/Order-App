import { useState, useEffect, useRef } from "react"
import { Restaurant } from "../types"
import { apiGetRestaurants } from "../mockData"
import { recipeFor } from "../bowl/recipes"
import Bowl, { BowlHandle } from "../components/Bowl"
import Icon from "../components/Icon"
import RestaurantCard from "../components/RestaurantCard"
import { RestaurantCardSkeleton } from "../components/Skeleton"

const HERO_DISH = "koshari, spicy, herbs"

export default function BrowsePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [openOnly, setOpenOnly] = useState(false)
  const [sort, setSort] = useState("newest")
  const [words, setWords] = useState(HERO_DISH)
  const bowl = useRef<BowlHandle>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError("")
    const timer = setTimeout(async () => {
      // The big bowl follows the search: type "grill" and grilled meat falls in.
      setWords(query.trim() || HERO_DISH)
      try {
        const data = await apiGetRestaurants(query, openOnly, sort)
        if (!cancelled) setRestaurants(data)
      } catch {
        if (!cancelled)
          setError("Failed to load restaurants. Please try again.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, openOnly, sort])

  return (
    <main className="page browse">
      <section className="hero">
        <div className="hero-copy">
          <h1>What are you craving today?</h1>
          <p className="lead">Discover local favorites, order in a few taps, and follow every step to your door.</p>
          <label className="search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants"
              aria-label="Search restaurants"
            />
          </label>
          <div className="filters">
            <button className="toggle" aria-pressed={openOnly} onClick={() => setOpenOnly((v) => !v)}>
              <span className="toggle-track" aria-hidden="true" />
              Open now
            </button>
            <div className="segmented" role="group" aria-label="Sort restaurants">
              {[
                { value: "newest", label: "Newest" },
                { value: "name", label: "A–Z" },
              ].map((s) => (
                <button key={s.value} aria-pressed={sort === s.value} onClick={() => setSort(s.value)}>{s.label}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="hero-bowl">
          <Bowl ref={bowl} portions={[{ tag: words, kinds: recipeFor(words), amount: 1 }]} intro />
          <button className="btn ghost toss" onClick={() => bowl.current?.toss()}>Toss the bowl</button>
        </div>
      </section>

      <section className="restaurants" aria-label="Restaurants" aria-busy={loading}>
        {!loading && !error && restaurants.length > 0 && (
          <h2 className="restaurants-title">
            {restaurants.length} {restaurants.length === 1 ? "restaurant" : "restaurants"} found
          </h2>
        )}
        {error && (
          <div className="empty" role="alert">
            <h2>Something went wrong</h2>
            <p>{error}</p>
          </div>
        )}
        {loading && (
          <div className="places">
            {Array.from({ length: 3 }).map((_, i) => <RestaurantCardSkeleton key={i} />)}
          </div>
        )}
        {!loading && !error && restaurants.length > 0 && (
          <div className="places">
            {restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
        )}
        {!loading && !error && restaurants.length === 0 && (
          <div className="empty">
            <h2>No restaurants found</h2>
            <p>Try a different search term or remove the "open now" filter to see more options.</p>
            <button
              className="btn"
              onClick={() => {
                setQuery("")
                setOpenOnly(false)
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
