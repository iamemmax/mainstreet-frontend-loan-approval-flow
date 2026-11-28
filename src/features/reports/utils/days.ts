/** The API's days decimal string ("1.84") as "1.8 days"; "Under a day" below one tenth. */
export function formatDays(days: string) {
  const value = Number(days)
  if (value < 0.1) return "Under a day"
  const rounded = value.toFixed(1)
  return rounded === "1.0" ? "1 day" : `${rounded} days`
}
