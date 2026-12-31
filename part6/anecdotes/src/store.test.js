import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./services/anecdotes', () => ({
  getAll: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}))

import * as anecdoteService from './services/anecdotes'
import useAnecdoteStore from './store'

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '' })
  vi.resetAllMocks()
})

describe('anecdote store', () => {
  it('initializes state with anecdotes returned by the backend', async () => {
    const anecdotes = [
      { id: '1', content: 'First anecdote', votes: 1 },
      { id: '2', content: 'Second anecdote', votes: 2 },
    ]
    anecdoteService.getAll.mockResolvedValue(anecdotes)

    await useAnecdoteStore.getState().actions.initialize()

    expect(useAnecdoteStore.getState().anecdotes).toEqual(anecdotes)
  })

  it('increments an anecdote vote count', async () => {
    const anecdote = { id: '1', content: 'Vote for this', votes: 2 }
    const updatedAnecdote = { ...anecdote, votes: 3 }
    useAnecdoteStore.setState({ anecdotes: [anecdote] })
    anecdoteService.update.mockResolvedValue(updatedAnecdote)

    await useAnecdoteStore.getState().actions.vote(anecdote.id)

    expect(anecdoteService.update).toHaveBeenCalledWith(anecdote.id, updatedAnecdote)
    expect(useAnecdoteStore.getState().anecdotes).toEqual([updatedAnecdote])
  })

  it('serializes repeated votes and continues after a failed request', async () => {
    const first = { id: '1', content: 'First anecdote', votes: 2 }
    const second = { id: '2', content: 'Second anecdote', votes: 4 }
    useAnecdoteStore.setState({ anecdotes: [first, second] })
    anecdoteService.update.mockRejectedValueOnce(new Error('request failed'))
      .mockImplementation(async (_id, updated) => updated)

    const { vote } = useAnecdoteStore.getState().actions
    const results = await Promise.allSettled([vote(first.id), vote(first.id), vote(second.id), vote(first.id)])

    expect(results.map((result) => result.status)).toEqual(['rejected', 'fulfilled', 'fulfilled', 'fulfilled'])
    expect(anecdoteService.update.mock.calls.map(([id, item]) => [id, item.votes])).toEqual([
      ['1', 3], ['1', 3], ['2', 5], ['1', 4],
    ])
    expect(useAnecdoteStore.getState().anecdotes).toEqual([
      { ...first, votes: 4 }, { ...second, votes: 5 },
    ])
  })

  it('does not delete an anecdote after an earlier pending vote succeeds', async () => {
    const anecdote = { id: '1', content: 'Vote or delete', votes: 0 }
    useAnecdoteStore.setState({ anecdotes: [anecdote] })
    anecdoteService.update.mockResolvedValue({ ...anecdote, votes: 1 })
    anecdoteService.remove.mockResolvedValue(undefined)

    const { vote, remove } = useAnecdoteStore.getState().actions
    const results = await Promise.allSettled([vote(anecdote.id), remove(anecdote.id)])

    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'rejected'])
    expect(anecdoteService.remove).not.toHaveBeenCalled()
    expect(useAnecdoteStore.getState().anecdotes).toEqual([{ ...anecdote, votes: 1 }])
  })

  it('deletes a zero-vote anecdote and rejects a later queued vote for it', async () => {
    const anecdote = { id: '1', content: 'Vote or delete', votes: 0 }
    useAnecdoteStore.setState({ anecdotes: [anecdote] })
    anecdoteService.remove.mockResolvedValue(undefined)

    const { vote, remove } = useAnecdoteStore.getState().actions
    const results = await Promise.allSettled([remove(anecdote.id), vote(anecdote.id)])

    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'rejected'])
    expect(anecdoteService.remove).toHaveBeenCalledWith(anecdote.id)
    expect(anecdoteService.update).not.toHaveBeenCalled()
    expect(useAnecdoteStore.getState().anecdotes).toEqual([])
  })
})
