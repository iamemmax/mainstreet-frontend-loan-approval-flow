/**
 * What the type-of-work field is called for a sector, matched on a word in the sector's name. Add a line here for
 * a new kind of sector; anything unmatched is "Type of work".
 */
const LABEL_BY_SECTOR_WORD: [word: string, label: string][] = [
  ["service", "Service rendered"],
  ["trad", "Goods traded"],
  ["commerce", "Goods traded"],
  ["agric", "Produce or livestock"],
  ["farm", "Produce or livestock"],
  ["manufactur", "Products made"],
  ["transport", "Transport service"],
  ["construct", "Construction work"],
]

/** The field's label for the chosen sector's name. */
export function workTypeLabel(sectorName: string | undefined) {
  const name = (sectorName ?? "").toLowerCase()
  for (const [word, label] of LABEL_BY_SECTOR_WORD) {
    if (name.includes(word)) return label
  }
  return "Type of work"
}
