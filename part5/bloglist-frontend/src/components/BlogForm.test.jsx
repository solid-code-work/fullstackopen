import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('calls the creation handler with title, author, and URL', async () => {
  const onCreate = vi.fn().mockResolvedValue(true)
  const user = userEvent.setup()

  render(<BlogForm onCreate={onCreate} />)

  await user.type(screen.getByLabelText('title'), 'The Joel Test')
  await user.type(screen.getByLabelText('author'), 'Joel Spolsky')
  await user.type(screen.getByLabelText('url'), 'https://www.joelonsoftware.com/the-joel-test/')
  await user.click(screen.getByRole('button', { name: 'create' }))

  expect(onCreate).toHaveBeenCalledTimes(1)
  expect(onCreate).toHaveBeenCalledWith({
    title: 'The Joel Test',
    author: 'Joel Spolsky',
    url: 'https://www.joelonsoftware.com/the-joel-test/',
  })
})
