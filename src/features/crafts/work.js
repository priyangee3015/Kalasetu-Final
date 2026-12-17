import { nanoid } from '@reduxjs/toolkit'
export const closed = ['Completed', 'Cancelled', 'Rejected', 'Declined']
export function validUrl(v) {
  if (!v) return true
  try {
    return (
      /^https?:\/\//i.test(v) &&
      !/[\s\\]/.test(v) &&
      Boolean(new URL(v).hostname)
    )
  } catch {
    return false
  }
}
export function handleWork(s, { payload: p }) {
  const {
    user: { id: me, role },
    event,
    id,
    message = '',
    service = '',
    description = '',
    deadline = '',
    budget = '',
    portfolio = '',
    title = '',
  } = p
  const at = new Date().toISOString()
  function notify(to, text, project) {
    s.alerts.unshift({ id: nanoid(), to, text, project, at, read: false })
  }
  if (event === 'invite' || event === 'proposal') {
    const invite = event === 'invite',
      craft = s.crafts.find(
        (c) => c.id === p.craftId && c.published && !c.isSample,
      ),
      o = s.opportunities.find((x) => x.id === p.opportunityId)
    if (
      invite
        ? role !== 'artisan' ||
          s.profiles[p.target]?.role !== 'freelancer' ||
          !title.trim()
        : role !== 'freelancer' || (!craft && !o)
    )
      return
    const artisanId = invite ? me : craft?.ownerId || o.creatorId,
      freelancerId = invite ? p.target : me
    const name = invite ? title.trim() : craft?.title || o.title
    if (
      artisanId === freelancerId ||
      ![message, service, description].every((x) => x.trim()) ||
      !validUrl(portfolio) ||
      !Number.isFinite(+budget) ||
      +budget < 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
      !Number.isFinite(Date.parse(deadline)) ||
      new Date(deadline).toISOString().slice(0, 10) !== deadline ||
      Date.parse(deadline + 'T23:59:59') < Date.now()
    )
      return
    if (
      s.interests.some(
        (i) =>
          !closed.includes(i.status) &&
          i.artisanId === artisanId &&
          i.freelancerId === freelancerId &&
          (invite
            ? i.title?.toLowerCase() === name.toLowerCase()
            : craft
              ? i.craftId === craft.id
              : i.opportunityId === o.id),
      )
    )
      return
    const project = nanoid()
    s.interests.unshift({
      id: project,
      artisanId,
      freelancerId,
      craftId: craft?.id,
      opportunityId: o?.id,
      title: name,
      service,
      description,
      deadline,
      budget,
      portfolio,
      message,
      createdAt: at,
      sender: me,
      status: 'Pending',
      history: [{ at, status: 'Pending', by: me }],
    })
    notify(
      invite ? freelancerId : artisanId,
      `${invite ? 'Invitation' : 'Proposal'} · ${name}`,
      project,
    )
    return
  }
  if (event === 'read') {
    for (const n of s.alerts)
      if (n.to === me && (!id || id === n.id)) n.read = true
    return
  }
  if (event === 'ask' && role === 'customer' && message.trim()) {
    const c = s.crafts.find(
      (x) => x.id === p.craftId && x.published && !x.isSample,
    )
    if (c) {
      notify(
        c.ownerId,
        `Enquiry from ${s.profiles[me]?.name || 'Customer'} · ${c.title}: ${message}`,
      )
      s.alerts[0].craftId = c.id
    }
    return
  }
  const item = s.interests.find((x) => x.id === id)
  if (!item) return
  const user = { id: me, role }
  if (!participant(item, user)) return
  const other = me === item.artisanId ? item.freelancerId : item.artisanId
  if (event === 'review') {
    if (
      role !== 'artisan' ||
      item.status !== 'Completed' ||
      s.reviews.some((r) => r.project === id) ||
      ![1, 2, 3, 4, 5].includes(p.rating)
    )
      return
    s.reviews.unshift({
      id: nanoid(),
      project: id,
      freelancerId: other,
      rating: p.rating,
      text: message,
      createdAt: at,
      reviewerName: s.profiles[me]?.name,
    })
    notify(other, `New review · ${item.title}`, id)
    return
  }
  if (
    !actions(item, user).includes(event) ||
    (needsNote(event) && !message.trim())
  )
    return
  item.status = event
  item.history.push({ at, by: me, status: event, message })
  if (event === 'Accepted') item.started = at
  if (event === 'Completed')
    s.completedCollaborations.push({
      id,
      artisanId: item.artisanId,
      freelancerId: item.freelancerId,
      completedAt: at,
    })
  notify(other, `${event} · ${item.title || item.service}`, id)
}
export function participant(i, u) {
  return u.role === 'artisan'
    ? i.artisanId === u.id
    : u.role === 'freelancer' && i.freelancerId === u.id
}
export const needsNote = (e) =>
  ['Submitted for Review', 'Revision Requested'].includes(e)
export function actions(i, u) {
  if (!participant(i, u) || closed.includes(i.status)) return []
  if (i.status === 'Pending')
    return u.id === i.sender ? ['Cancelled'] : ['Accepted', 'Rejected']
  const next =
    u.role === 'artisan'
      ? i.status === 'Submitted for Review'
        ? ['Completed', 'Revision Requested']
        : []
      : i.status === 'Accepted'
        ? ['In Progress']
        : ['In Progress', 'Revision Requested'].includes(i.status)
          ? ['Submitted for Review']
          : []
  return [...next, 'Cancelled']
}
