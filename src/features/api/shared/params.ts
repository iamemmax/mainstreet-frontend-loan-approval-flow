/** The opaque `cursor` inside a `next` / `previous` link, or undefined at the end of the list. */
export function cursorFrom(link: string | null): string | undefined {
  if (!link) return undefined
  return new URL(link).searchParams.get("cursor") ?? undefined
}

/** Leaves out empty filters so they aren't sent as `?search=`. Lists are sent as repeated parameters. */
export function cleanParams(params: object) {
  const kept: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    if (Array.isArray(value) && value.length === 0) continue
    kept[key] = value
  }
  return kept
}

/** Pass with `params` so lists go as ?role=A&role=B, the form the API reads. */
export const REPEAT_LISTS = { indexes: null } as const
