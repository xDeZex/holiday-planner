const DAY = 86_400_000;
const holidays = new Set(['12-25', '12-26', '01-01', '01-06']);
const format = time => new Date(time).toISOString().slice(0, 10);

export function calculatePlan(selectedDates = []) {
  const charged = new Set();
  const isFree = time => {
    const day = new Date(time).getUTCDay();
    const date = format(time);
    return day === 0 || day === 6 || holidays.has(date.slice(5))
      || date === '2026-12-24'
      || date === '2026-12-31';
  };
  for (const date of selectedDates) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || date < '2026-12-01' || date > '2027-01-31') {
      throw new RangeError('Select calendar dates from 2026-12-01 through 2027-01-31');
    }
    const time = Date.parse(`${date}T00:00:00Z`);
    if (!Number.isFinite(time) || format(time) !== date) throw new RangeError('Invalid calendar date');
    if (!isFree(time)) charged.add(time);
  }
  const breaks = [];
  for (const time of [...charged].sort((a, b) => a - b)) {
    if (breaks.length && time <= Date.parse(`${breaks.at(-1).end}T00:00:00Z`)) continue;
    let start = time;
    let end = time;
    while (isFree(start - DAY) || charged.has(start - DAY)) start -= DAY;
    while (isFree(end + DAY) || charged.has(end + DAY)) end += DAY;
    breaks.push({ start: format(start), end: format(end), days: (end - start) / DAY + 1, returnToWork: format(end + DAY) });
  }
  return {
    vacationDays: charged.size,
    totalBreakDays: breaks.reduce((total, item) => total + item.days, 0),
    breaks,
    longestBreak: breaks.reduce((longest, item) => !longest || item.days > longest.days ? item : longest, null),
  };
}
