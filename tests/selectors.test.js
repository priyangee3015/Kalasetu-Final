import * as slice from '../src/features/crafts/craftsSlice'
const state = { marketplace: slice.default(undefined, { type: 'init' }) }
test.each([
  'selectPublishedCrafts',
  'selectOwnedCrafts',
  'selectFavorites',
  'selectInterestForArtisan',
  'selectInterestForFreelancer',
  'selectFreelancers',
  'selectReviewsForFreelancer',
  'selectFreelancerRating',
  'selectCraftAnalytics',
])('stable React Redux selector: %s', (key) => {
  expect(slice[key](state, 'a')).toBe(slice[key](state, 'a'))
})
test('remove only owned listing and prune stale bookmark', () => {
  let s = slice.default(
    undefined,
    slice.addCraft({ ownerId: 'a', title: 'Clay' }),
  )
  const id = s.crafts[0].id
  s = slice.default(s, slice.toggleFavorite({ craftId: id, userId: 'f' }))
  expect(slice.default(s, slice.deleteCraft({ id, userId: 'b' }))).toEqual(s)
  s = slice.default(s, slice.deleteCraft({ id, userId: 'a' }))
  expect(s.crafts).toHaveLength(0)
  expect(s.favoritesByUser.f).toEqual([])
})

import { canRoleAccessPath } from '../src/routes/roleRoutes'
test.each([
  ['/profile', 'artisan', true],
  ['/tracker', 'customer', false],
  ['/requests', 'artisan', true],
  ['/crafts/a/interest', 'freelancer', true],
  ['/panel', 'customer', true],
  ['/panel', 'invalid', false],
])('route %s for %s', (path, role, ok) =>
  expect(canRoleAccessPath(path, role)).toBe(ok),
)
test('board counts by user and opportunity', () => {
  const s = {
    marketplace: {
      opportunities: [{ id: 'o' }],
      interests: [{ opportunityId: 'o', freelancerId: 'f' }],
    },
  }
  expect(slice.selectOpportunities(s)).toHaveLength(1)
  expect(slice.selectInterestsForOpportunity(s, 'o')).toHaveLength(1)
  expect(slice.selectHasExpressedInterest(s, 'o', 'f')).toBe(true)
  expect(slice.selectHasExpressedInterest(s, 'o', 'b')).toBe(false)
})
test('ignore a duplicate visit and allow unsaving', () => {
  let s = slice.default(
    undefined,
    slice.addCraft({ ownerId: 'a', title: 'Pot' }),
  )
  const craftId = s.crafts[0].id
  const view = slice.recordView({ craftId, visitKey: 'x' })
  s = slice.default(slice.default(s, view), view)
  expect(s.views).toHaveLength(1)
  const fav = slice.toggleFavorite({ craftId, userId: 'f' })
  expect(slice.default(slice.default(s, fav), fav).favoritesByUser.f).toEqual(
    [],
  )
})
