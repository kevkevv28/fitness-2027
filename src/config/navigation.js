// Route IDs are stable public hash links. Keep the original fitness IDs.
const group = (id, label, items) =>
  Object.freeze({ id, label, items: Object.freeze(items.map(
    ([id, label, icon]) => Object.freeze({ id, label, icon })
  )) });

export const NAV_GROUPS = Object.freeze([
  group('workspace', 'Workspace', [
    ['overview', 'Overview', 'home'],
  ]),
  group('fitness', 'Fitness', [
    ['dashboard', 'Fitness overview', 'dumbbell'],
    ['workouts', 'Workouts', 'activity'],
    ['nutrition', 'Nutrition', 'utensils'],
    ['progress', 'Progress', 'chart'],
    ['habits', 'Daily habits', 'check-square'],
    ['roadmap', '2027 roadmap', 'calendar'],
  ]),
  group('planning', 'Planning', [
    ['finance', 'Finance', 'wallet'],
    ['goals', 'Goals & Review', 'target'],
    ['settings', 'Settings & backup', 'settings'],
  ]),
]);

export const NAV_ITEMS = Object.freeze(NAV_GROUPS.flatMap(g => g.items));
export const ROUTES = Object.freeze(NAV_ITEMS.map(item => item.id));
export const DEFAULT_ROUTE = 'overview';

const FITNESS_ROUTES = new Set(
  NAV_GROUPS.find(g => g.id === 'fitness').items.map(item => item.id)
);

export function matchRoute(value) {
  if (typeof value !== 'string') return null;
  const hash = value.startsWith('#') ? value.slice(1) : value;
  if (hash === 'fitness') return 'dashboard';
  return ROUTES.includes(hash) ? hash : null;
}

export function resolveRoute(value) {
  return matchRoute(value) ?? DEFAULT_ROUTE;
}

export function routeLabel(value) {
  return NAV_ITEMS.find(item => item.id === resolveRoute(value)).label;
}

export function isFitnessRoute(value) {
  return FITNESS_ROUTES.has(matchRoute(value));
}
