const baseUrl = 'http://localhost:3001/anecdotes'

const getData = async (response) => {
  if (!response.ok) {
    throw new Error('Anecdote request failed')
  }

  return response.json()
}

export const getAll = async () => getData(await fetch(baseUrl))

export const create = async (content) => getData(await fetch(baseUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ content, votes: 0 }),
}))

export const update = async (id, anecdote) => getData(await fetch(`${baseUrl}/${id}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(anecdote),
}))

export const remove = async (id) => {
  const response = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' })

  if (!response.ok) {
    throw new Error('Anecdote request failed')
  }
}
