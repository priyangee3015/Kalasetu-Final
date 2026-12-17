/** @jest-environment jsdom */
import { render, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import reducer from '../src/features/crafts/craftsSlice'
import { SessionContext } from '../src/context/sessionContext'
import Review from '../src/components/FreelancerReviewForm'
import Profile from '../src/pages/ProfileFormPage'
const store = configureStore({ reducer: { marketplace: reducer } })
test('hover and select a star with a mouse', () => {
  render(
    <Provider store={store}>
      <Review
        opportunity={{ id: 'project' }}
        freelancer={{ userId: 'f' }}
        reviewer={{ id: 'a' }}
      />
    </Provider>,
  )
  const star = screen.getByLabelText('4 stars')
  fireEvent.mouseEnter(star)
  fireEvent.click(star)
  fireEvent.mouseLeave(screen.getByRole('radiogroup'))
  expect(star.getAttribute('aria-checked')).toBe('true')
})
test('reject invalid email in a legacy session', () => {
  const updateUser = jest.fn()
  render(
    <MemoryRouter>
      <Provider store={store}>
        <SessionContext.Provider
          value={{
            session: {
              user: {
                name: 'Tester',
                email: 'incomplete',
                phone: '999999999',
                bio: 'Artisan in Jaipur',
              },
            },
            role: 'artisan',
            updateUser,
          }}
        >
          <Profile />
        </SessionContext.Provider>
      </Provider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByText('Save profile'))
  expect(screen.getByText('Enter a valid email address.')).toBeTruthy()
  expect(updateUser).not.toHaveBeenCalled()
})
