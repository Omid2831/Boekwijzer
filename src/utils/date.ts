const days = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const months = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

/** Bijvoorbeeld: { day: "6", month: "dec", weekday: "zaterdag", time: "10:00" } */
export function formatActivityDate(iso: string) {
  const date = new Date(iso);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return {
    day: String(date.getDate()),
    month: months[date.getMonth()],
    weekday: days[date.getDay()],
    time: `${hours}:${minutes}`,
  };
}
