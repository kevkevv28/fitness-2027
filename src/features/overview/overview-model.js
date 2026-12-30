// Pure read-only projection of the existing v1 fitness journal.
// No finance records or fictional balances are created here.
import * as C from '../../lib/core.js';
import { APP_CONFIG } from '../../config/app.js';

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_CONFIG.timezone, year: 'numeric', month: '2-digit', day: '2-digit'
});

export function overviewToday(now = new Date()) {
  const fields = Object.fromEntries(dayFormatter.formatToParts(now).map(p => [p.type, p.value]));
  return [fields.year, fields.month, fields.day].join('-');
}

export function buildOverview(journal, today = overviewToday()) {
  const inYear = C.validDate(today);
  const beforeStart = today < C.START;
  const afterEnd = today > C.END;
  const planned = C.PLAN;
  const completedThrough = sessions => C.completion(journal, sessions.filter(p => p.date <= today));
  const elapsed = planned.filter(p => p.date <= today).length;
  const completed = completedThrough(planned);
  const monthSessions = inYear ? C.monthSessions(C.monthOf(today)) : [];
  const weekDates = inYear ? C.weekDates(today) : [];
  const weekSessions = planned.filter(p => weekDates.includes(p.date));
  const todayPlan = inYear ? C.scheduled(today) : null;
  const todayLog = inYear ? journal.workouts[today] : null;
  const next = planned.find(p => p.date >= today && !journal.workouts[p.date]?.completed) ?? null;
  const habit = inYear ? journal.habits[today] : null;
  const meals = inYear ? journal.nutrition[today] ?? [] : [];
  const latest = C.metricSeries(journal, 'weight').filter(p => p.date <= today).at(-1) ?? null;
  const checked = habit ? C.HABITS.filter(([id]) => habit.checked.includes(id)).length : null;
  const week = weekDates.map(day => ({
    date: day,
    isToday: day === today,
    planned: !!C.scheduled(day),
    completed: day <= today && !!C.scheduled(day) && journal.workouts[day]?.completed === true,
    future: day > today,
  }));

  return {
    today, inYear, beforeStart, afterEnd, todayPlan, todayLog, next,
    year: { completed, elapsed, total: planned.length },
    month: inYear ? { completed: completedThrough(monthSessions), total: monthSessions.length } : null,
    week: { days: week, completed: completedThrough(weekSessions), total: weekSessions.length },
    habit: { checked, total: C.HABITS.length },
    nutrition: { count: meals.length, hasEntries: meals.length > 0 },
    latestWeight: latest
  };
}
