import { useNotify } from '../NotificationContext'

const AnecdoteForm = ({ create }) => {
  const { notify } = useNotify()

  const onCreate = (event) => {
    event.preventDefault()
    const content = event.target.anecdote.value
    event.target.reset()
    create(content, {
      onSuccess: (anecdote) => {
        notify(`you created '${anecdote.content}'`)
      },
      onError: (error) => {
        notify(error.message)
      },
    })
  }

  return (
    <div>
      <h3>create new</h3>
      <form onSubmit={onCreate}>
        <input name="anecdote" />
        <button type="submit">create</button>
      </form>
    </div>
  )
}

export default AnecdoteForm
