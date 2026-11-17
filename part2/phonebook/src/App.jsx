import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    window.setTimeout(() => setMessage(null), 5000)
  }

  useEffect(() => {
    personService.getAll().then(setPersons).catch(() => showMessage('Could not load phonebook entries', 'error'))
  }, [])

  const clearForm = () => {
    setNewName('')
    setNewNumber('')
  }

  const addPerson = event => {
    event.preventDefault()
    const name = newName.trim()
    const number = newNumber.trim()
    if (!name || !number) return

    const existingPerson = persons.find(person => person.name.toLowerCase() === name.toLowerCase())
    if (existingPerson) {
      if (!window.confirm(`${existingPerson.name} is already added to phonebook, replace the old number with a new one?`)) return

      personService.update(existingPerson.id, { ...existingPerson, number })
        .then(returnedPerson => {
          setPersons(persons.map(person => person.id === existingPerson.id ? returnedPerson : person))
          clearForm()
          showMessage(`Changed ${returnedPerson.name}'s number`)
        })
        .catch(() => {
          setPersons(persons.filter(person => person.id !== existingPerson.id))
          showMessage(`Information of ${existingPerson.name} has already been removed from server`, 'error')
        })
      return
    }

    personService.create({ name, number })
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        clearForm()
        showMessage(`Added ${returnedPerson.name}`)
      })
      .catch(() => showMessage(`Could not add ${name}`, 'error'))
  }

  const deletePerson = person => {
    if (!window.confirm(`Delete ${person.name}?`)) return
    personService.remove(person.id)
      .then(() => {
        setPersons(persons.filter(item => item.id !== person.id))
        showMessage(`Deleted ${person.name}`)
      })
      .catch(() => {
        setPersons(persons.filter(item => item.id !== person.id))
        showMessage(`Information of ${person.name} has already been removed from server`, 'error')
      })
  }

  const personsToShow = persons.filter(person => person.name.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} />
      <Filter value={filter} onChange={event => setFilter(event.target.value)} />
      <h3>Add a new</h3>
      <PersonForm onSubmit={addPerson} newName={newName} onNameChange={event => setNewName(event.target.value)} newNumber={newNumber} onNumberChange={event => setNewNumber(event.target.value)} />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
