export const APP_CONFIG = Object.freeze({
  name: "FORM Life OS",
  shortName: "FORM",
  tagline: "Build your body. Manage your money.",

  targetVersion: "3.0.0",
  fitnessYear: 2027,

  locale: "en-PH",
  currency: "PHP",
  timezone: "Asia/Manila",

  defaultTheme: "dark",
  themeStorageKey: "form-2027-theme",

  modules: Object.freeze({
    overview: "Overview",
    fitness: "Fitness",
    finance: "Finance",
    goals: "Goals & Review",
    settings: "Settings",
  }),
});

export function resolveTheme(value) {
  return value === "light" || value === "dark"
    ? value
    : APP_CONFIG.defaultTheme;
}
