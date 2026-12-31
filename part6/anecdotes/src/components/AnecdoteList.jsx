import { useNotificationActions } from '../notificationStore'
import { useAnecdoteActions, useFilteredAnecdotes } from '../store'

const AnecdoteList = () => {
  const anecdotes = useFilteredAnecdotes()
  const { remove, vote } = useAnecdoteActions()
  const { show } = useNotificationActions()
  const sortedAnecdotes = anecdotes.toSorted((a, b) => b.votes - a.votes)

  const voteFor = async (id) => {
    try {
      const anecdote = await vote(id)
      show(`you voted '${anecdote.content}'`)
    } catch (error) {
      show(error.message)
    }
  }

  const removeAnecdote = async (id) => {
    try {
      await remove(id)
    } catch (error) {
      show(error.message)
    }
  }

  return (
    <>
      {sortedAnecdotes.map((anecdote) => (
        <div key={anecdote.id}>
          <div>{anecdote.content}</div>
          <div>
            has {anecdote.votes}
            <button onClick={() => voteFor(anecdote.id)}>vote</button>
            {anecdote.votes === 0 && (
              <button onClick={() => removeAnecdote(anecdote.id)}>delete</button>
            )}
          </div>
        </div>
      ))}
    </>
  )
}

export default AnecdoteList
