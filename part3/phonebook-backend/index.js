require('dotenv').config()
const path = require('path')
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const mongoose = require('mongoose')
const Person = require('./models/person')

const app = express()
app.use(cors())
app.use(express.json())
morgan.token('body', request => request.method === 'POST' ? JSON.stringify(request.body) : '')
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || 'phonebook' }).catch(error => console.error('MongoDB connection failed:', error.message))
} else {
  console.warn('MONGODB_URI is not configured; database API requests will return 503.')
}

const databaseReady = (request, response, next) => {
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'database unavailable' })
  next()
}

app.get('/api/persons', databaseReady, (request, response, next) => {
  Person.find({}).then(persons => response.json(persons)).catch(next)
})

app.get('/info', databaseReady, (request, response, next) => {
  Person.countDocuments({}).then(count => response.send(`<p>Phonebook has info for ${count} people</p><p>${new Date()}</p>`)).catch(next)
})

app.get('/api/persons/:id', databaseReady, (request, response, next) => {
  Person.findById(request.params.id).then(person => person ? response.json(person) : response.status(404).end()).catch(next)
})

app.delete('/api/persons/:id', databaseReady, (request, response, next) => {
  Person.findByIdAndDelete(request.params.id).then(person => person ? response.status(204).end() : response.status(404).end()).catch(next)
})

app.post('/api/persons', databaseReady, (request, response, next) => {
  const { name, number } = request.body
  if (!name || !number) return response.status(400).json({ error: 'name or number missing' })
  Person.findOne({ name }).then(existing => {
    if (existing) return response.status(400).json({ error: 'name must be unique' })
    return new Person({ name, number }).save().then(person => response.status(201).json(person))
  }).catch(next)
})

app.put('/api/persons/:id', databaseReady, (request, response, next) => {
  const { name, number } = request.body
  Person.findByIdAndUpdate(request.params.id, { name, number }, { new: true, runValidators: true, context: 'query' })
    .then(person => person ? response.json(person) : response.status(404).end())
    .catch(next)
})

app.use(express.static(path.join(__dirname, 'build')))
app.get('*splat', (request, response, next) => {
  if (request.path.startsWith('/api/') || request.path === '/info') return next()
  response.sendFile(path.join(__dirname, 'build', 'index.html'), error => { if (error) next() })
})

app.use((request, response) => response.status(404).json({ error: 'unknown endpoint' }))
app.use((error, request, response, next) => {
  if (error.name === 'CastError') return response.status(400).json({ error: 'malformatted id' })
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  next(error)
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
