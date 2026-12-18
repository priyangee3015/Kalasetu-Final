import { sampleCrafts } from './sampleData'
export const STORAGE_KEY = 'kalasetu-marketplace-v3'
const freshData = () => ({
  crafts: structuredClone(
    sampleCrafts.map((craft) => ({
      ...craft,
      isSample: true,
      ownerId: `sample-${craft.id}`,
      published: true,
    })),
  ),
  alerts: [],
  reviews: [],
  completedCollaborations: [],
  opportunities: [],
  favoritesByUser: {},
  interests: [],
  views: [],
  profiles: {},
})
const clean = (data) => ({
  ...freshData(),
  ...data,
  ...Object.fromEntries(
    ['reviews', 'opportunities', 'completedCollaborations', 'alerts'].map(
      (k) => [
        k,
        Array.isArray(data[k])
          ? data[k].filter(
              (x) =>
                x?.id &&
                (k !== 'reviews' || [1, 2, 3, 4, 5].includes(x.rating)),
            )
          : [],
      ],
    ),
  ),
  crafts: Array.isArray(data?.crafts)
    ? data.crafts
        .filter((c) => c?.id && c?.title)
        .map((c) => ({
          ...c,
          ownerId: c.ownerId || `sample-${c.id}`,
          published: c.published !== false,
        }))
    : freshData().crafts,
  favoritesByUser:
    data?.favoritesByUser && typeof data.favoritesByUser === 'object'
      ? Object.fromEntries(
          Object.entries(data.favoritesByUser).filter(([, v]) =>
            Array.isArray(v),
          ),
        )
      : {},
  interests: Array.isArray(data?.interests)
    ? data.interests
        .filter((i) => i?.id)
        .map((i) => {
          const o =
            Array.isArray(data.opportunities) &&
            data.opportunities.find((x) => x?.id === i.opportunityId)
          return {
            ...i,
            freelancerId: i.freelancerId || i.userId,
            artisanId: i.artisanId || o?.creatorId,
            title: i.title || o?.title || i.service,
            sender: i.sender || i.freelancerId || i.userId,
            status: i.status || 'Pending',
            history: Array.isArray(i.history)
              ? i.history.filter((h) => typeof h?.status === 'string')
              : [],
          }
        })
    : [],
  views: Array.isArray(data?.views) ? data.views.filter((v) => v?.craftId) : [],
  profiles: Object.fromEntries(
    Object.entries(data?.profiles || {}).filter(
      ([, v]) =>
        v?.userId &&
        typeof v.name === 'string' &&
        ['artisan', 'customer', 'freelancer'].includes(v.role),
    ),
  ),
})
export function loadMarketplaceState() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY))
    if (saved?.data) return clean(saved.data)
    const legacy = JSON.parse(
      window.localStorage.getItem('kalasetu-marketplace-v1'),
    )
    if (legacy?.data)
      return clean({
        ...legacy.data,
        favoritesByUser: { guest: legacy.data.favoriteIds || [] },
      })
  } catch {
    /* browser storage is optional */
  }
  return freshData()
}
export function saveMarketplaceState(data) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 3, data }),
    )
    return true
  } catch {
    return false
  }
}
