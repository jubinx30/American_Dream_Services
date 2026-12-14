export function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatISODate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatMonthDayYear(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthDay(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getRelativeDayLabel(offsetDays) {
  const target = addDays(new Date(), offsetDays);
  const formatted = formatMonthDay(target);
  if (offsetDays === 0) return `Today, ${formatted}`;
  if (offsetDays === -1) return `Yesterday, ${formatted}`;
  if (offsetDays === 1) return `Tomorrow, ${formatted}`;
  return formatted;
}
