import AnecdoteForm from './components/AnecdoteForm'
import Notification from './components/Notification'
import { useNotify } from './NotificationContext'
import { useAnecdotes } from './hooks/useAnecdotes'

const App = () => {
  const { anecdotes, create, isError, isPending, vote } = useAnecdotes()
  const { notify } = useNotify()

  const handleVote = async (anecdote) => {
    try {
      const updatedAnecdote = await vote(anecdote)
      notify(`you voted '${updatedAnecdote.content}'`)
    } catch (error) {
      notify(error.message)
    }
  }

  if (isError) {
    return <div>anecdote service not available due to problems in server</div>
  }

  if (isPending) {
    return <div>loading data...</div>
  }

  return (
    <div>
      <h3>Anecdote app</h3>

      <Notification />
      <AnecdoteForm create={create} />

      {anecdotes.map((anecdote) => (
        <div key={anecdote.id}>
          <div>{anecdote.content}</div>
          <div>
            has {anecdote.votes}
            <button onClick={() => handleVote(anecdote)}>vote</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default App
