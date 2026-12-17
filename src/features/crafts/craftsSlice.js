import { handleWork } from './work'
import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit'

const initialState = {
  crafts: [],
  favoritesByUser: {},
  interests: [],
  views: [],
  profiles: {},
  opportunities: [],
  completedCollaborations: [],
  reviews: [],
  alerts: [],
}
const activeFavorites = (state, userId) =>
  state.marketplace.favoritesByUser[userId || 'guest'] || []

const craftsSlice = createSlice({
  name: 'marketplace',
  initialState,
  reducers: {
    addCraft: {
      reducer: (state, action) => {
        state.crafts.push(action.payload)
      },
      prepare: (craft) => ({
        payload: {
          ...craft,
          id: nanoid(),
          isSample: false,
          published: true,
          views: 0,
        },
      }),
    },
    editCraft(state, action) {
      const { craft, userId } = action.payload
      const index = state.crafts.findIndex(
        (item) => item.id === craft.id && item.ownerId === userId,
      )
      if (index !== -1)
        state.crafts[index] = {
          ...state.crafts[index],
          ...craft,
          ownerId: userId,
        }
    },
    deleteCraft(state, action) {
      const { id, userId } = action.payload
      if (!state.crafts.some((c) => c.id === id && c.ownerId === userId)) return
      for (const key of Object.keys(state.favoritesByUser))
        state.favoritesByUser[key] = state.favoritesByUser[key].filter(
          (v) => v !== id,
        )
      state.crafts = state.crafts.filter(
        (craft) => craft.id !== id || craft.ownerId !== userId,
      )
    },
    setPublished(state, action) {
      const craft = state.crafts.find(
        (item) =>
          item.id === action.payload.id &&
          item.ownerId === action.payload.userId,
      )
      if (craft) craft.published = Boolean(action.payload.published)
    },
    toggleFavorite(state, action) {
      const { craftId, userId = 'guest' } = action.payload
      if (!state.crafts.some((craft) => craft.id === craftId)) return
      const saved = state.favoritesByUser[userId] || []
      state.favoritesByUser[userId] = saved.includes(craftId)
        ? saved.filter((id) => id !== craftId)
        : [...saved, craftId]
    },
    removeFavorite(state, action) {
      const { craftId, userId = 'guest' } = action.payload
      state.favoritesByUser[userId] = (
        state.favoritesByUser[userId] || []
      ).filter((id) => id !== craftId)
    },
    recordView(state, action) {
      const { craftId, visitorId = 'anonymous', visitKey } = action.payload
      if (
        !state.crafts.some((c) => c.id === craftId) ||
        !visitKey ||
        state.views.some(
          (v) => v.craftId === craftId && v.visitKey === visitKey,
        )
      )
        return
      state.views.push({
        id: nanoid(),
        craftId,
        visitorId,
        visitKey,
        createdAt: new Date().toISOString(),
      })
    },
    work: handleWork,
    saveProfile(state, action) {
      state.profiles[action.payload.userId] = {
        ...(state.profiles[action.payload.userId] || {}),
        ...action.payload,
      }
    },
    addOpportunity: {
      reducer: (state, action) => {
        state.opportunities.unshift(action.payload)
      },
      prepare: (value) => ({
        payload: {
          ...value,
          id: nanoid(),
          status: 'Open',
          createdAt: new Date().toISOString(),
        },
      }),
    },
  },
})

export const {
  addCraft,
  editCraft,
  deleteCraft,
  setPublished,
  toggleFavorite,
  removeFavorite,
  recordView,
  work,
  saveProfile,
  addOpportunity,
} = craftsSlice.actions
export const selectCrafts = (state) => state.marketplace.crafts
export const selectPublishedCrafts = createSelector(
  [(state) => state.marketplace],
  (marketplace) => marketplace.crafts.filter((c) => c.published !== false),
)
export const selectCraftById = (state, id) =>
  state.marketplace.crafts.find((c) => c.id === id)
export const selectFavorites = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, userId) =>
    marketplace.crafts.filter(
      (c) =>
        c.published && activeFavorites({ marketplace }, userId).includes(c.id),
    ),
)
export const selectIsFavorite = (state, id, userId) =>
  activeFavorites(state, userId).includes(id)
export const selectOwnedCrafts = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, userId) =>
    marketplace.crafts.filter((c) => c.ownerId === userId),
)
export const selectInterestForFreelancer = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, userId) =>
    marketplace.interests.filter((i) => i.freelancerId === userId),
)
export const selectInterestForArtisan = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, userId) =>
    marketplace.interests.filter((i) => i.artisanId === userId),
)
export const selectCraftAnalytics = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, craftId) => {
    const views = marketplace.views.filter((v) => v.craftId === craftId)
    const interests = marketplace.interests.filter((i) => i.craftId === craftId)
    return {
      views: views.length,
      uniqueViews: new Set(views.map((v) => v.visitorId)).size,
      interests: interests.length,
      latestInterest: interests[0]?.createdAt,
    }
  },
)
export const selectFreelancers = createSelector(
  [(state) => state.marketplace],
  (marketplace) =>
    Object.values(marketplace.profiles).filter((p) => p.role === 'freelancer'),
)
export const selectOpportunities = (state) =>
  state.marketplace.opportunities || []
export const selectInterestsForOpportunity = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, id) =>
    (marketplace.interests || []).filter((i) => i.opportunityId === id),
)
export const selectHasExpressedInterest = (state, id, userId) =>
  (state.marketplace.interests || []).some(
    (i) =>
      i.opportunityId === id &&
      (i.userId === userId || i.freelancerId === userId),
  )
export const selectReviewsForFreelancer = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, freelancerId) =>
    (marketplace.reviews || []).filter((i) => i.freelancerId === freelancerId),
)
export const selectFreelancerRating = createSelector(
  [(state) => state.marketplace, (_, id) => id],
  (marketplace, freelancerId) => {
    const reviews = selectReviewsForFreelancer({ marketplace }, freelancerId)
    return {
      count: reviews.length,
      average: reviews.length
        ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
        : null,
    }
  },
)
export default craftsSlice.reducer
