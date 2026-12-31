import { useAnecdoteActions, useAnecdoteFilter } from '../store'

const Filter = () => {
  const filter = useAnecdoteFilter()
  const { setFilter } = useAnecdoteActions()

  return (
    <div style={{ marginBottom: 10 }}>
      <label>
        filter <input data-testid="filter" value={filter} onChange={(event) => setFilter(event.target.value)} />
      </label>
    </div>
  )
}

export default Filter
