import {
  loadMarketplaceState,
  saveMarketplaceState,
} from '../src/features/crafts/persistence'
test('hydrate missing arrays, recover invalid JSON', () => {
  let value = '{'
  global.window = {
    localStorage: {
      getItem: () => value,
      setItem: (_, v) => {
        value = v
      },
    },
  }
  expect(loadMarketplaceState().crafts.length).toBeGreaterThan(0)
  saveMarketplaceState({
    crafts: [{ id: 'old', title: 'Bowl' }],
    reviews: null,
  })
  const s = loadMarketplaceState()
  expect(s.alerts).toEqual([])
  expect(s.reviews).toEqual([])
  expect(s.crafts[0].title).toBe('Bowl')
})
test('maps legacy opportunity identities to both participants', () => {
  global.window = {
    localStorage: {
      getItem: () =>
        JSON.stringify({
          data: {
            opportunities: [{ id: 'o', creatorId: 'a', title: 'Clay' }],
            interests: [{ id: 'p', opportunityId: 'o', userId: 'f' }],
          },
        }),
    },
  }
  expect(loadMarketplaceState().interests[0]).toMatchObject({
    artisanId: 'a',
    freelancerId: 'f',
    sender: 'f',
    title: 'Clay',
  })
})
test('filters broken child records', () => {
  global.window = {
    localStorage: {
      getItem: () =>
        JSON.stringify({
          data: {
            reviews: [{ id: 'bad', rating: 6 }],
            profiles: { bad: null },
            views: [null],
            favoritesByUser: { one: 3 },
            interests: [{ id: 'bad', history: [null] }],
          },
        }),
    },
  }
  const s = loadMarketplaceState()
  expect(s.reviews).toEqual([])
  expect(s.views).toEqual([])
  expect(s.profiles).toEqual({})
  expect(s.favoritesByUser).toEqual({})
  expect(s.interests[0].history).toEqual([])
})
test('reports quota failure', () => {
  global.window = {
    localStorage: {
      setItem() {
        throw Error('quota')
      },
    },
  }
  expect(saveMarketplaceState({})).toBe(false)
})

test('migrate guest bookmarks from v1', () => {
  global.window = {
    localStorage: {
      getItem: (k) =>
        k.endsWith('v1')
          ? JSON.stringify({ data: { favoriteIds: ['abc'] } })
          : null,
    },
  }
  expect(loadMarketplaceState().favoritesByUser.guest).toEqual(['abc'])
})
