import { useNotificationActions } from '../notificationStore'
import { useAnecdoteActions } from '../store'

const AnecdoteForm = () => {
  const { create } = useAnecdoteActions()
  const { show } = useNotificationActions()

  const addAnecdote = async (event) => {
    event.preventDefault()
    const anecdote = await create(event.target.anecdote.value)
    show(`you created '${anecdote.content}'`)
    event.target.reset()
  }

  return (
    <>
      <h2>create new</h2>
      <form onSubmit={addAnecdote}>
        <div>
          <input name="anecdote" data-testid="new" />
        </div>
        <button type="submit">create</button>
      </form>
    </>
  )
}

export default AnecdoteForm
