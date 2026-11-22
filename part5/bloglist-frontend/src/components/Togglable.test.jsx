import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Togglable from './Togglable'

test('shows and hides its children', async () => {
  const user = userEvent.setup()

  render(
    <Togglable buttonLabel="create new blog">
      <div>new blog form</div>
    </Togglable>,
  )

  const content = screen.getByText('new blog form')
  expect(content).not.toBeVisible()

  await user.click(screen.getByRole('button', { name: 'create new blog' }))
  expect(content).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'cancel' }))
  expect(content).not.toBeVisible()
})
