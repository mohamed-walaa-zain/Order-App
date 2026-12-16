export default function BrandLogo({ size = 44 }: { size?: number }) {
  return (
    <span className="brand">
      <svg aria-hidden="true" viewBox="0 0 64 64" width={size} height={size}>
        <circle cx="32" cy="32" r="30" fill="#ffc22e" />
        <circle cx="32" cy="32" r="24.5" fill="#fff" />
        <circle cx="32" cy="32" r="19.5" fill="#b81d2c" />
        <g fill="none" strokeLinecap="round">
          <path d="M22 30c3-6 8-8 13-7" stroke="#fff3d6" strokeWidth="4.5" />
          <path d="M28 41c5 3 11 1 14-4" stroke="#ffc22e" strokeWidth="4.5" />
        </g>
        <circle cx="30.5" cy="32.5" r="3.6" fill="#8fe3b0" />
        <circle cx="41" cy="29" r="3" fill="#fff3d6" />
      </svg>
      <span className="brand-name">Order App</span>
    </span>
  )
}
