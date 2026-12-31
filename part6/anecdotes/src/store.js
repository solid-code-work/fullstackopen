import { create } from 'zustand'
import * as anecdoteService from './services/anecdotes'

// Decide votes and zero-vote deletions against the latest confirmed state.
let updateQueue = Promise.resolve()
const queueUpdate = (operation) => {
  const nextUpdate = updateQueue.then(operation)
  // A rejected operation must not block later updates.
  updateQueue = nextUpdate.catch(() => {})
  return nextUpdate
}

const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  filter: '',
  actions: {
    initialize: async () => {
      const anecdotes = await anecdoteService.getAll()
      set({ anecdotes })
    },
    create: async (content) => {
      const anecdote = await anecdoteService.create(content)
      set((state) => ({ anecdotes: state.anecdotes.concat(anecdote) }))
      return anecdote
    },
    vote: (id) => queueUpdate(async () => {
      const anecdote = get().anecdotes.find((item) => item.id === id)
      if (!anecdote) throw new Error('Anecdote no longer exists')
      const updatedAnecdote = await anecdoteService.update(id, {
        ...anecdote,
        votes: anecdote.votes + 1,
      })
      set((state) => ({
        anecdotes: state.anecdotes.map((item) =>
          item.id === id ? updatedAnecdote : item,
        ),
      }))
      return updatedAnecdote
    }),
    remove: (id) => queueUpdate(async () => {
      const anecdote = get().anecdotes.find((item) => item.id === id)
      if (!anecdote || anecdote.votes !== 0) {
        throw new Error('Only anecdotes with zero votes can be deleted')
      }
      await anecdoteService.remove(id)
      set((state) => ({
        anecdotes: state.anecdotes.filter((anecdote) => anecdote.id !== id),
      }))
    }),
    setFilter: (filter) => set({ filter }),
  },
}))

export const useAnecdotes = () => useAnecdoteStore((state) => state.anecdotes)
export const useAnecdoteFilter = () => useAnecdoteStore((state) => state.filter)
export const useFilteredAnecdotes = () => {
  const anecdotes = useAnecdotes()
  const filter = useAnecdoteFilter()

  return anecdotes.filter((anecdote) =>
    anecdote.content.toLowerCase().includes(filter.toLowerCase()),
  )
}
export const useAnecdoteActions = () => useAnecdoteStore((state) => state.actions)

export default useAnecdoteStore
