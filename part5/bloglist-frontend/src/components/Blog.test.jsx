import { render, screen } from '@testing-library/react'
import Blog from './Blog'

const blog = {
  id: 'blog-id',
  title: 'The Joel Test',
  author: 'Joel Spolsky',
  url: 'https://www.joelonsoftware.com/the-joel-test/',
  likes: 7,
  user: {
    id: 'user-id',
    username: 'joel',
    name: 'Joel Spolsky',
  },
}

const renderBlog = (overrides = {}) => {
  const onLike = vi.fn()
  const onDelete = vi.fn()

  render(
    <Blog
      blog={blog}
      user={{ username: 'other-user' }}
      onLike={onLike}
      onDelete={onDelete}
      {...overrides}
    />,
  )

  return { onLike, onDelete }
}

test('shows blog information and likes without controls to an unauthenticated user', () => {
  renderBlog({ user: null })

  expect(screen.getByRole('heading', { name: 'The Joel Test Joel Spolsky' })).toBeInTheDocument()
  expect(screen.getByText(blog.url)).toBeInTheDocument()
  expect(screen.getByText(`likes ${blog.likes}`)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'like' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'remove' })).not.toBeInTheDocument()
})

test('shows only the like control to a logged-in non-owner', () => {
  renderBlog()

  expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'remove' })).not.toBeInTheDocument()
})

test('shows like and remove controls to the creator', () => {
  renderBlog({ user: { username: 'joel' } })

  expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'remove' })).toBeInTheDocument()
})
