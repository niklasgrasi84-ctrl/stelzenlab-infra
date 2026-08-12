/**
 * Central brand constants. Colors here mirror the Tailwind theme tokens
 * defined in globals.css (`@theme`) — keep both in sync if the palette
 * changes. JS-side copies are needed for the PWA manifest and <meta
 * theme-color>, which can't read Tailwind/CSS variables.
 */
export const branding = {
  productName: "Stelzen Lab OS",
  shortName: "Stelzen Lab",
  tagline: "One place for the company.",
  description:
    "The internal operating system for Stelzen Lab — AI, CRM, Company Brain, projects, automations, and infrastructure in one place.",
  initials: "SL",
  colors: {
    background: "#0A0A0A",
    surface: "#111111",
    elevated: "#181818",
    border: "#242424",
    textPrimary: "#FFFFFF",
    textSecondary: "#A1A1A1",
    accent: "#FF5A1F",
  },
} as const;
