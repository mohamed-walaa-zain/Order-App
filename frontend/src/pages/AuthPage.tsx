import { useRef, useState, FormEvent } from "react"
import { useApp } from "../store"
import { Page, Role } from "../types"
import { apiEnterDemo, apiLogin, apiRegister, DemoRole } from "../mockData"
import Bowl, { BowlHandle } from "../components/Bowl"
import BrandLogo from "../components/BrandLogo"
import Icon, { IconName } from "../components/Icon"
import { recipeFor } from "../bowl/recipes"

const DEMO_ROLES: Record<DemoRole, { label: string; does: string; icon: IconName }> = {
  customer: { label: "Customer", does: "Pick a dish, order it, follow it home", icon: "user" },
  owner: { label: "Restaurant owner", does: "Cook what comes in on the rail", icon: "pan" },
  admin: { label: "Admin", does: "Approve new restaurants, watch orders", icon: "tally" },
}

const HOME: Record<Role, Page> = { customer: "browse", owner: "owner-restaurants", admin: "admin-dashboard" }

const HERO = [{ tag: "hero", kinds: recipeFor("koshari, spicy, herbs"), amount: 1 }]

export default function AuthPage() {
  const { login, navigate, toast } = useApp()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [accountType, setAccountType] =
    useState<"customer" | "restaurant_owner">("customer")
  const [businessName, setBusinessName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  // An error belongs next to the part of the page that caused it.
  const [formUsed, setFormUsed] = useState(false)
  const bowl = useRef<BowlHandle>(null)

  async function enterDemo(role: DemoRole) {
    setFormUsed(false)
    setError("")
    setLoading(true)
    try {
      const user = await apiEnterDemo(role)
      login(user)
      navigate(HOME[user.role])
      toast(`Demo: you are signed in as the ${DEMO_ROLES[role].label.toLowerCase()}.`, "success")
    } catch (err: any) {
      setError(err.message ?? "The demo is not available right now")
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormUsed(true)
    setError("")
    setLoading(true)
    try {
      if (mode === "login") {
        const user = await apiLogin(email, password)
        login(user)
        navigate(HOME[user.role])
        toast(`Welcome back, ${user.name.split(" ")[0]}!`, "success")
      } else {
        if (!name.trim()) {
          setError("Name is required")
          setLoading(false)
          return
        }
        const user = await apiRegister(
          name,
          email,
          password,
          accountType,
          businessName,
        )
        login(user)
        navigate(
          accountType === "restaurant_owner" ? "partner-application" : "browse",
        )
        toast(
          accountType === "restaurant_owner"
            ? "Partner account created. Your restaurant is awaiting review."
            : `Account created! Welcome, ${user.name.split(" ")[0]}!`,
          "success",
        )
      }
    } catch (err: any) {
      setError(err.message ?? "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth">
      <section className="auth-hero">
        <div className="auth-copy">
          <BrandLogo size={48} />
          <h1>Good food, right on time.</h1>
          <p className="lead">Try the demo, no sign-up. Sample data only, shared by visitors.</p>
          <div className="rail">
            {(Object.keys(DEMO_ROLES) as DemoRole[]).map((role) => (
              <div className="hang" key={role}>
                <button type="button" className="ticket role-ticket" disabled={loading} onClick={() => enterDemo(role)}>
                  <Icon name={DEMO_ROLES[role].icon} size={26} />
                  <strong>{DEMO_ROLES[role].label}</strong>
                  <span>{DEMO_ROLES[role].does}</span>
                </button>
              </div>
            ))}
          </div>
          {error && !formUsed && <p className="alert" role="alert">{error}</p>}
          <a className="text-link" href="#account">Use your own account</a>
        </div>
        <div className="auth-bowl">
          <Bowl ref={bowl} portions={HERO} intro />
          <button type="button" className="btn ghost toss" onClick={() => bowl.current?.toss()}>Toss the bowl</button>
        </div>
      </section>

      <section id="account" className="auth-account">
        <div className="segmented" role="group" aria-label="Account">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m)
                setError("")
              }}
            >
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="form">
          {mode === "register" && (
            <>
              <div className="segmented" role="group" aria-label="Account type">
                {([
                  ["customer", "Order food"],
                  ["restaurant_owner", "Restaurant partner"],
                ] as const).map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={accountType === value} onClick={() => setAccountType(value)}>
                    {label}
                  </button>
                ))}
              </div>
              <label className="field">
                Full name
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Layla Hassan" autoComplete="name" required />
              </label>
              {accountType === "restaurant_owner" && (
                <label className="field">
                  Restaurant or business name
                  <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Cairo Kitchen" required maxLength={255} />
                </label>
              )}
            </>
          )}
          <label className="field">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="layla@example.com" autoComplete="email" required />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={8}
            />
          </label>
          {error && formUsed && <p className="alert" role="alert">{error}</p>}
          <button type="submit" className="btn" disabled={loading}>
            {loading
              ? "Loading…"
              : mode === "login"
                ? "Sign in"
                : accountType === "restaurant_owner"
                  ? "Apply as restaurant partner"
                  : "Create account"}
          </button>
        </form>
      </section>
    </main>
  )
}
