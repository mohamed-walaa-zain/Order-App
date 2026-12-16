export const PATHS = {
  search: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5",
  receipt: "M5 3v18l2.5-2 2.3 2 2.2-2 2.2 2 2.3-2 2.5 2V3ZM9 8h6M9 12h6",
  pin: "M12 21.5s7-6.2 7-11.7a7 7 0 0 0-14 0c0 5.5 7 11.7 7 11.7ZM12 12.3a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  user: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM3.5 21c.8-4 4.2-6 8.5-6s7.7 2 8.5 6",
  store: "M4 10v10.5h16V10M2.5 9 5 3.5h14L21.5 9a3.2 3.2 0 0 1-6.3.4 3.2 3.2 0 0 1-6.4 0A3.2 3.2 0 0 1 2.5 9ZM9.5 20.5V15h5v5.5",
  tally: "M4 20V10M9.3 20V4M14.7 20v-7M20 20V7",
  home: "M3 11.5 12 4l9 7.5M5.5 9.7V20h13V9.7M10 20v-5.5h4V20",
  work: "M3.5 8h17v12h-17ZM8.5 8V4.5h7V8M3.5 13.5h17",
  pan: "M2.5 10.5h13v3.5a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5ZM15.5 11.5 22 9M6 7c0-1.5 1.5-1.5 1.5-3M10.5 7c0-1.5 1.5-1.5 1.5-3",
  scooter: "M5.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 17h5.5c.3-3 1.5-5 3.5-5.5L15.5 5H13M3.5 11.5h7l1 5.5",
  check: "m4.5 12.5 5 5 10-11",
  close: "M5.5 5.5l13 13M18.5 5.5l-13 13",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  edit: "M4 20l1-4.5L16.5 4 20 7.5 8.5 19ZM14 6.5l3.5 3.5",
  trash: "M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7 20.5h10l1-14M10 10.5v6M14 10.5v6",
  back: "M20 12H4.5M11 5l-7 7 7 7",
  target: "M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM12 2v5M12 17v5M2 12h5M17 12h5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.5M12 7.5v.1",
}

export type IconName = keyof typeof PATHS

export default function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
