export const THEME = {
  colors: {
    green: "#0B6839",
    yellow: "#FEE101",
    yellowWarm: "#F9DC01",
    yellowMuted: "#EDD723",
    pink: "#FF0080",
    cream: "#FFFBE8",
    white: "#FFFFFF",
    black: "#000000",
    destructive: "#DC2626",
  },
  font: {
    display: "Imbue",
    body: "Victor Mono",
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extraBold: 800,
    },
  },
  radius: {
    none: "0px",
    small: "6px",
    medium: "8px",
    default: "10px",
    pill: "9999px",
  },
  border: {
    thin: "1px",
    medium: "2px",
    strong: "3px",
  },
  shadow: {
    ctaGlow:
      "0 0 17.1773px 3.81717px rgba(254,225,1,.286), 0 0 38.1717px 7.63435px rgba(254,225,1,.098)",
    floating: "0 4px 12px rgba(0,0,0,.3)",
    offsetMedium: "6px 8px 0 rgba(0,0,0,.25)",
    offsetLarge: "8px 10px 0 rgba(0,0,0,.25)",
  },
  motion: {
    duration: "150ms",
    easing: "cubic-bezier(.4,0,.2,1)",
    hoverScale: 1.06,
    activeScale: 0.98,
  },
} as const;
