/** @jest-environment jsdom */
import { render, fireEvent, screen } from '@testing-library/react'
import { Story, Editor } from '../src/components/Story'
import { useState } from 'react'
function Form() {
  const [form, setForm] = useState({ story: 'Original' })
  return <Editor form={form} setForm={setForm} />
}
test('preview, accept, restore', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ text: 'Draft' }),
  }))
  render(<Form />)
  expect(fetch).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Improve my story'))
  fireEvent.click(await screen.findByText('Use suggestion'))
  expect(screen.getByDisplayValue('Draft')).toBeTruthy()
  fireEvent.click(screen.getByText('Restore original'))
  expect(screen.getByDisplayValue('Original')).toBeTruthy()
})
test('preserve original on failure', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 503 }))
  render(<Story craft={{ story: 'ਮਿੱਟੀ' }} />)
  fireEvent.click(screen.getByText('Translate story'))
  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(screen.getByText('ਮਿੱਟੀ')).toBeTruthy()
})

import CraftCards from '../src/components/CraftCards'
test('nonlinked card uses a fallback when its image fails', () => {
  render(
    <CraftCards
      crafts={[{ id: 'c', title: 'Clay', image: '/not-found.jpg' }]}
    />,
  )
  const img = screen.getByRole('img')
  fireEvent.error(img)
  expect(img.getAttribute('src')).toBe('/images/kalasetu-logo.png')
})
test('reject empty AI response and preserve the editable text', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ text: ' ' }),
  }))
  render(<Form />)
  fireEvent.click(screen.getByText('Improve my story'))
  expect((await screen.findByRole('alert')).textContent).toContain(
    'Empty response',
  )
  expect(screen.getByDisplayValue('Original')).toBeTruthy()
})
test('change language, context and draft before accepting', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ text: 'Draft' }),
  }))
  render(<Form />)
  for (const [label, value] of [
    [/Story title/, 'Pottery'],
    [/Language/, 'Punjabi'],
    [/Techniques/, 'Wheel'],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  fireEvent.click(screen.getByText('Improve my story'))
  fireEvent.change(await screen.findByDisplayValue('Draft'), {
    target: { value: 'Edited' },
  })
  fireEvent.click(screen.getByText('Use suggestion'))
  expect(screen.getByDisplayValue('Edited')).toBeTruthy()
})
test('revert translation when target changes', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ text: 'Translated' }),
  }))
  render(<Story craft={{ story: 'Clay' }} />)
  fireEvent.click(screen.getByText('Translate story'))
  await screen.findByText('Translated')
  fireEvent.change(screen.getByLabelText('Language'), {
    target: { value: 'Tamil' },
  })
  expect(screen.getByText('Clay')).toBeTruthy()
})

test.each([
  ['quota', 'quota'],
  ['missing', 'GEMINI_API_KEY'],
  ['network', 'internet'],
  ['timeout', 'timed out'],
  ['credentials', 'access'],
])('specific explanation for %s', async (error, word) => {
  global.fetch = jest.fn(async () => ({
    ok: false,
    status: 502,
    json: async () => ({ error }),
  }))
  render(<Form />)
  fireEvent.click(screen.getByText('Improve my story'))
  expect((await screen.findByRole('alert')).textContent).toContain(word)
  expect(screen.getByDisplayValue('Original')).toBeTruthy()
})
