/**
 * Brand constants. Source: ELI Brand Guidelines (Documents/Brand Guidelines).
 */
export const brand = {
  name: "Engineering Ladies Initiative",
  short: "ELi",
  university: "University of Lagos",
  site: "https://eliunilag.com",
  // ⚠ OPEN QUESTION: the brief uses @eliunilag; the brand guidelines show _eliofficial.
  // Confirm the current handle on each platform before launch.
  handle: "@eliunilag",
  // ⚠ Profile URLs are assumed from the handle. Verify each before launch.
  social: {
    instagram: "https://www.instagram.com/eliunilag/",
    linkedin: "https://www.linkedin.com/company/eliunilag/",
    x: "https://x.com/eliunilag",
  },
  logo: {
    horizontal: "/wrapped/branding/logo/horizontal.svg",
    stampPink: "/wrapped/branding/logo/stamp-pink.svg",
    stampPurple: "/wrapped/branding/logo/stamp-purple.svg",
    stampWhite: "/wrapped/branding/logo/stamp-white.svg",
    stampBlack: "/wrapped/branding/logo/stamp-black.svg",
  },
  colors: {
    pink: "#DE3054",
    purple: "#7340EA",
    teal: "#23A094",
    yellow: "#F1F333",
    orange: "#FF611E",
    periwinkle: "#90A8ED",
    charcoal: "#242423",
    white: "#FFFFFF",
  },
} as const;
