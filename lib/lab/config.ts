export const app = {
  name: "InboxPilot",
  slug: "inboxpilot",
  tagline: "Your support inbox, sorted before you open it.",
  repoUrl: "https://github.com/SohaibRamzan01/inboxpilot",
  liveUrl: "https://inboxpilot-sohaib.vercel.app",
  portfolioUrl: "https://muhammadsohaib.vercel.app",
  upworkUrl: "https://www.upwork.com/freelancers/sohaibramzan",
} as const;

export function hireUrl() {
  return `${app.portfolioUrl}/?project=${app.slug}#contact`;
}
