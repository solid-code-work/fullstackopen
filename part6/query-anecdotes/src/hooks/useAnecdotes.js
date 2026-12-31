import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createAnecdote, getAnecdotes, updateAnecdote } from '../requests'

export const useAnecdotes = () => {
  const queryClient = useQueryClient()
  const result = useQuery({
    queryKey: ['anecdotes'],
    queryFn: getAnecdotes,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: createAnecdote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anecdotes'] })
    },
  })

  const voteMutation = useMutation({
    // Queue votes and read the latest cached count when each vote starts.
    scope: { id: 'anecdote-votes' },
    mutationFn: (id) => {
      const anecdote = queryClient.getQueryData(['anecdotes']).find((item) => item.id === id)
      return updateAnecdote({ ...anecdote, votes: anecdote.votes + 1 })
    },
    onSuccess: (updatedAnecdote) => {
      queryClient.setQueryData(['anecdotes'], (anecdotes) =>
        anecdotes.map((item) => item.id === updatedAnecdote.id ? updatedAnecdote : item),
      )
      return queryClient.invalidateQueries({ queryKey: ['anecdotes'] })
    },
  })

  return {
    anecdotes: result.data,
    isError: result.isError,
    isPending: result.isPending,
    create: (content, options) => createMutation.mutate(content, options),
    vote: (anecdote) => voteMutation.mutateAsync(anecdote.id),
  }
}
