import { OrderStatus } from "../types"
import Icon, { IconName } from "./Icon"

const STEPS: { key: OrderStatus; label: string; icon: IconName }[] = [
  { key: "pending", label: "Pending", icon: "receipt" },
  { key: "preparing", label: "Preparing", icon: "pan" },
  { key: "on_the_way", label: "On the way", icon: "scooter" },
  { key: "delivered", label: "Delivered", icon: "home" },
]

export default function OrderStatusTracker({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="journey-cancelled">
        <Icon name="close" size={18} /> Order cancelled
      </p>
    )
  }
  const now = STEPS.findIndex((step) => step.key === status)
  return (
    <ol className="journey" style={{ "--step": now } as React.CSSProperties}>
      {STEPS.map((step, index) => (
        <li
          key={step.key}
          className={index < now ? "done" : index === now ? "now" : ""}
          aria-current={index === now ? "step" : undefined}
        >
          {step.label}
        </li>
      ))}
      <li role="presentation" className={`journey-marker ${status}`} aria-hidden="true">
        <Icon name={STEPS[now].icon} />
      </li>
    </ol>
  )
}
