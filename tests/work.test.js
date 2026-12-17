import reducer, {
  addCraft,
  saveProfile,
  addOpportunity,
} from '../src/features/crafts/craftsSlice'
const a = { role: 'artisan', id: 'a' },
  f = { role: 'freelancer', id: 'f' }
const act = (s, user, event, extra = {}) =>
  reducer(s, {
    type: 'marketplace/work',
    payload: { user, event, id: s.interests[0]?.id, ...extra },
  })
const base = reducer(
  undefined,
  saveProfile({ userId: 'f', role: 'freelancer', name: 'Dev' }),
)
const invite = (s = base) =>
  act(s, a, 'invite', {
    target: 'f',
    title: 'Photo shoot',
    service: 'Photo',
    description: 'Clay pots',
    deadline: '2099-02-02',
    message: 'Join us',
  })
test('one shared pending invitation, no duplicate', () => {
  let s = invite()
  expect(s.interests).toHaveLength(1)
  expect(invite(s)).toEqual(s)
  expect(s.alerts[0].to).toBe('f')
})
test('review only once after revisions and approval', () => {
  let s = invite()
  for (const [u, event] of [
    [a, 'Accepted'],
    [f, 'Completed'],
    [a, 'review'],
    [{ ...f, id: 'stranger' }, 'Accepted'],
  ])
    expect(act(s, u, event, { rating: 5, message: 'Good' })).toEqual(s)
  for (const [u, event] of [
    [f, 'Accepted'],
    [f, 'In Progress'],
    [f, 'Submitted for Review'],
    [a, 'Revision Requested'],
    [f, 'Submitted for Review'],
    [a, 'Completed'],
  ]) {
    s = act(s, u, event, { message: 'Work notes' })
    expect(s.interests[0].status).toBe(event)
  }
  const review = (x) => act(x, a, 'review', { rating: 5, message: 'Very good' })
  expect(review(review(s)).reviews).toHaveLength(1)
  expect(review(s).alerts).toHaveLength(8)
})
test.each(['Rejected', 'Cancelled'])('%s closes project', (event) => {
  let s = act(invite(), event === 'Rejected' ? f : a, event)
  expect(s.interests[0].status).toBe(event)
  expect(act(s, f, 'Accepted')).toEqual(s)
})
test.each(['craft', 'opportunity'])('proposal from %s', (kind) => {
  let s = reducer(
    base,
    kind === 'craft'
      ? addCraft({ title: 'Clay', ownerId: 'a' })
      : addOpportunity({ title: 'Clay', creatorId: 'a' }),
  )
  s = act(s, f, 'proposal', {
    craftId: s.crafts[0]?.id,
    opportunityId: s.opportunities[0]?.id,
    deadline: '2099-10-10',
    message: 'Hello',
    service: 'Photo',
    description: 'Plan',
  })
  expect(act(s, a, 'Accepted').interests[0].status).toBe('Accepted')
})
test('enquiry with private read flag', () => {
  let s = reducer(base, addCraft({ ownerId: 'a', title: 'Art' }))
  s = act(s, { id: 'c', role: 'customer' }, 'ask', {
    craftId: s.crafts[0].id,
    message: 'Price?',
  })
  expect(s.alerts[0].to).toBe('a')
  expect(act(s, f, 'read')).toEqual(s)
  expect(act(s, a, 'read').alerts[0].read).toBe(true)
})
test.each(['https://bad link', 'https://?', 'javascript:bad'])(
  'block malformed portfolio %s',
  (portfolio) => {
    const next = act(base, a, 'invite', {
      target: 'f',
      title: 'Shoot',
      message: 'Hello',
      description: 'Photos',
      service: 'Light',
      deadline: '2099-02-02',
      portfolio,
    })
    expect(next).toBe(base)
  },
)
test('reject unknown deadline format', () => {
  expect(
    act(base, a, 'invite', {
      target: 'f',
      title: 'Shoot',
      message: 'Hello',
      description: 'Photos',
      service: 'Light',
      deadline: '2099',
    }),
  ).toBe(base)
})

test('block an invitation to a missing profile', () => {
  expect(act(base, a, 'invite', { target: 'none', title: 'X' })).toBe(base)
})
