/** A page of a list endpoint, as far as walking through the pages goes. */
interface Page<Row> {
  count: number
  next: string | null
  results: Row[]
}

/** The API's largest page. */
const PAGE_SIZE = 100

/** Where an export stops, so a very long list can't hang the browser. */
export const EXPORT_ROW_LIMIT = 5000

/**
 * Every row of a paginated list, fetched a page of 100 at a time, up to `limit` rows. `fetchPage` takes the page
 * number and size and returns that page; the caller adds the list's filters.
 */
export async function fetchAllPages<Row>(
  fetchPage: (page: number, pageSize: number) => Promise<Page<Row>>,
  limit = EXPORT_ROW_LIMIT,
): Promise<Row[]> {
  const rows: Row[] = []
  let page = 1
  while (rows.length < limit) {
    const current = await fetchPage(page, PAGE_SIZE)
    rows.push(...current.results)
    if (current.next === null || current.results.length === 0) break
    page += 1
  }
  return rows.slice(0, limit)
}
