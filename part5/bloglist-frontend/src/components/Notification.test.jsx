import { render, screen } from '@testing-library/react'
import Notification from './Notification'

test('renders a notification message and type', () => {
  render(<Notification notification={{ message: 'Added blog', type: 'success' }} />)

  const notification = screen.getByRole('alert')
  expect(notification).toHaveTextContent('Added blog')
  expect(notification).toHaveClass('success')
})

test('does not render without a notification', () => {
  render(<Notification notification={null} />)

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
