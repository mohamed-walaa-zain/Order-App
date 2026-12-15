import Icon from "./Icon"

interface Props {
  name: string
  quantity: number
  onLess: () => void
  onMore: () => void
}

export default function Stepper({ name, quantity, onLess, onMore }: Props) {
  return (
    <span className="stepper">
      <button type="button" onClick={onLess} aria-label={`One less ${name}`}><Icon name="minus" size={18} /></button>
      <span key={quantity} aria-live="polite">{quantity}</span>
      <button type="button" onClick={onMore} aria-label={`One more ${name}`}><Icon name="plus" size={18} /></button>
    </span>
  )
}
