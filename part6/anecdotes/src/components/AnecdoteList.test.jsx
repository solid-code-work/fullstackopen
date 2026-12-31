import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import useAnecdoteStore from '../store'
import AnecdoteList from './AnecdoteList'
import Notification from './Notification'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '' })
})

describe('AnecdoteList', () => {
  it('receives anecdotes from the store in descending vote order', () => {
    useAnecdoteStore.setState({
      anecdotes: [
        { id: '1', content: 'lowest', votes: 1 },
        { id: '2', content: 'highest', votes: 3 },
        { id: '3', content: 'middle', votes: 2 },
      ],
    })

    render(<AnecdoteList />)

    const highest = screen.getByText('highest')
    const middle = screen.getByText('middle')
    const lowest = screen.getByText('lowest')

    expect(highest.compareDocumentPosition(middle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(middle.compareDocumentPosition(lowest) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('receives only anecdotes matching the active filter', () => {
    useAnecdoteStore.setState({
      anecdotes: [
        { id: '1', content: 'Readable code', votes: 2 },
        { id: '2', content: 'Fast feedback', votes: 1 },
      ],
      filter: 'code',
    })

    render(<AnecdoteList />)

    expect(screen.getByText('Readable code')).toBeTruthy()
    expect(screen.queryByText('Fast feedback')).toBeNull()
  })

  it('reports a failed vote without changing the count and allows a retry', async () => {
    const anecdote = { id: '1', content: 'Vote for this', votes: 2 }
    useAnecdoteStore.setState({ anecdotes: [anecdote] })
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(Response.json({ ...anecdote, votes: 3 }))
    vi.stubGlobal('fetch', fetchMock)

    render(<><Notification /><AnecdoteList /></>)
    fireEvent.click(screen.getByRole('button', { name: 'vote' }))
    await waitFor(() => expect(screen.getByTestId('notification').textContent).toMatch(/failed/i))
    expect(useAnecdoteStore.getState().anecdotes).toEqual([anecdote])

    fireEvent.click(screen.getByRole('button', { name: 'vote' }))
    await waitFor(() => expect(screen.getByTestId('notification').textContent).toMatch(/you voted/i))
    expect(useAnecdoteStore.getState().anecdotes[0].votes).toBe(3)
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).votes).toBe(3)
  })
})
