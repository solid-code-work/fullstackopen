const baseUrl = 'http://localhost:3001/anecdotes'

const getData = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.error ?? 'Anecdote request failed')
  }

  return response.json()
}

export const getAnecdotes = async () => getData(await fetch(baseUrl))

export const createAnecdote = async (content) => getData(await fetch(baseUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ content }),
}))

export const updateAnecdote = async (anecdote) => getData(await fetch(`${baseUrl}/${anecdote.id}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(anecdote),
}))
