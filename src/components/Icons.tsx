interface P {
  size?: number
}
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

export const IconFlame = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
)

export const IconBarbell = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M3 10v4M6.5 7.5v9M17.5 7.5v9M21 10v4M6.5 12h11" />
  </svg>
)

export const IconChart = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M3 17l6-6 4 4 8-9" />
    <path d="M15 6h6v6" />
  </svg>
)

export const IconClipboard = ({ size }: P) => (
  <svg {...base(size)}>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 2.5h6V6H9zM9 11h6M9 15h4" />
  </svg>
)

export const IconCheck = ({ size }: P) => (
  <svg {...base(size)} strokeWidth={3}>
    <path d="M4 12.5l5 5L20 6.5" />
  </svg>
)

export const IconPlus = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const IconMinus = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M5 12h14" />
  </svg>
)

export const IconX = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const IconTrash = ({ size }: P) => (
  <svg {...base(size)}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
)

export const IconChevron = ({ size, open }: P & { open?: boolean }) => (
  <svg {...base(size)} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .25s' }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
)

export const IconTimer = ({ size }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 13V9M10 2h4" />
  </svg>
)

export const IconInfo = ({ size }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
)
