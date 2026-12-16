import { Address } from "../types"
import Icon, { IconName } from "./Icon"

const LABEL_ICONS: Record<string, IconName> = { Home: "home", Work: "work" }

interface Props {
  address: Address
  selected?: boolean
  onSelect?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export default function AddressCard({ address, selected, onSelect, onEdit, onDelete }: Props) {
  const words = (
    <>
      <span className="address-icon"><Icon name={LABEL_ICONS[address.label] ?? "pin"} /></span>
      <span className="address-words">
        <strong>{address.label}</strong>
        <span>{address.street}, {address.city}</span>
        <span>{address.phone}</span>
      </span>
    </>
  )
  if (onSelect) {
    return (
      <button type="button" className="address choice" aria-pressed={Boolean(selected)} onClick={onSelect}>
        {words}
        <span className="address-tick" aria-hidden="true"><Icon name="check" size={18} /></span>
      </button>
    )
  }
  return (
    <div className="address">
      {words}
      <span className="address-actions">
        {onEdit && <button className="quiet" onClick={onEdit} aria-label={`Edit ${address.label}`}>Edit</button>}
        {onDelete && <button className="quiet danger" onClick={onDelete} aria-label={`Delete ${address.label}`}>Delete</button>}
      </span>
    </div>
  )
}
