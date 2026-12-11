const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

export const IconSearch = (props) => (
  <svg {...base} {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.6-3.6" />
  </svg>
)

export const IconCart = (props) => (
  <svg {...base} {...props}>
    <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
    <circle cx="10" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
  </svg>
)

export const IconHeart = (props) => (
  <svg {...base} {...props}>
    <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20Z" />
  </svg>
)

export const IconCompare = (props) => (
  <svg {...base} {...props}>
    <path d="M4 9h13" />
    <path d="m14 6 3 3-3 3" />
    <path d="M20 15H7" />
    <path d="m10 12-3 3 3 3" />
  </svg>
)

export const IconUser = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="9" r="3.6" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </svg>
)

export const IconSun = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
  </svg>
)

export const IconMoon = (props) => (
  <svg {...base} {...props}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8.2 8.2 0 1 0 20 14.5Z" />
  </svg>
)

export const IconMenu = (props) => (
  <svg {...base} {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

export const IconClose = (props) => (
  <svg {...base} {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)

export const IconPin = (props) => (
  <svg {...base} {...props}>
    <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
)

export const IconPhone = (props) => (
  <svg {...base} {...props}>
    <path d="M5 4h4l1.6 4-2.2 1.4a12 12 0 0 0 6.2 6.2L16 13.4 20 15v4a1.7 1.7 0 0 1-1.9 1.7A16.4 16.4 0 0 1 3.3 5.9 1.7 1.7 0 0 1 5 4Z" />
  </svg>
)

export const IconChat = (props) => (
  <svg {...base} {...props}>
    <path d="M4 5h16v11H9l-5 4V5Z" />
    <path d="M8 10h8M8 13h5" />
  </svg>
)

export const IconArrowUp = (props) => (
  <svg {...base} {...props}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
)

export const IconCheck = (props) => (
  <svg {...base} {...props}>
    <path d="m4 12.5 5 5L20 6.5" />
  </svg>
)

export const IconTruck = (props) => (
  <svg {...base} {...props}>
    <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17.5" cy="18" r="1.6" />
  </svg>
)

export const IconShield = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3 5 6v5.5c0 4.4 3 7.8 7 9.5 4-1.7 7-5.1 7-9.5V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

export const IconWrench = (props) => (
  <svg {...base} {...props}>
    <path d="M14.5 6.5a4.5 4.5 0 0 0 6 6L13 20a3 3 0 0 1-4.2-4.2L16 8.5" />
    <path d="M9 4.5 4 9.5l3 3 5-5-3-3Z" />
  </svg>
)

export const IconStar = (props) => (
  <svg {...base} {...props}>
    <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8L12 3.5Z" />
  </svg>
)
