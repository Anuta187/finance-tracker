import { parseISO, isWithinInterval, startOfDay, endOfDay } from "date-fns";

export function inRange(iso, start, end) {
  const d = parseISO(iso);
  return isWithinInterval(d, { start: startOfDay(start), end: endOfDay(end) });
}
