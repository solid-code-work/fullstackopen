import { useEffect, useState } from 'react'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)
  const notify = (text, error = false) => { setMessage({ text, error }); window.setTimeout(() => setMessage(null), 5000) }
  useEffect(() => { personService.getAll().then(setPersons).catch(error => notify(error.response?.data?.error || 'Could not load phonebook', true)) }, [])
  const submit = event => {
    event.preventDefault()
    const existing = persons.find(person => person.name.toLowerCase() === name.trim().toLowerCase())
    if (existing) {
      if (!window.confirm(`${existing.name} is already added to phonebook, replace the old number?`)) return
      personService.update(existing.id, { ...existing, number }).then(updated => { setPersons(persons.map(person => person.id === updated.id ? updated : person)); notify(`Changed ${updated.name}'s number`); setName(''); setNumber('') }).catch(error => { setPersons(persons.filter(person => person.id !== existing.id)); notify(error.response?.data?.error || `Information of ${existing.name} has already been removed`, true) })
    } else personService.create({ name, number }).then(created => { setPersons(persons.concat(created)); notify(`Added ${created.name}`); setName(''); setNumber('') }).catch(error => notify(error.response?.data?.error || 'Could not add person', true))
  }
  const deletePerson = person => { if (window.confirm(`Delete ${person.name}?`)) personService.remove(person.id).then(() => { setPersons(persons.filter(item => item.id !== person.id)); notify(`Deleted ${person.name}`) }).catch(() => { setPersons(persons.filter(item => item.id !== person.id)); notify(`Information of ${person.name} has already been removed`, true) }) }
  const shown = persons.filter(person => person.name.toLowerCase().includes(filter.toLowerCase()))
  return <div><h2>Phonebook</h2>{message && <div className={message.error ? 'error' : 'success'}>{message.text}</div>}<div>filter shown with <input value={filter} onChange={event => setFilter(event.target.value)} /></div><h3>Add a new</h3><form onSubmit={submit}><div>name: <input value={name} onChange={event => setName(event.target.value)} /></div><div>number: <input value={number} onChange={event => setNumber(event.target.value)} /></div><button type="submit">add</button></form><h3>Numbers</h3>{shown.map(person => <p key={person.id}>{person.name} {person.number} <button onClick={() => deletePerson(person)}>delete</button></p>)}</div>
}
export default App
