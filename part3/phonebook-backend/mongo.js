require('dotenv').config()
const mongoose = require('mongoose')
const Person = require('./models/person')

const [, , password, name, number] = process.argv
const template = process.env.MONGODB_URI_TEMPLATE
const uri = template ? template.replace('<password>', encodeURIComponent(password || '')) : process.env.MONGODB_URI

if (!password || !uri) {
  console.error('Usage: node mongo.js <password> [name] [number]')
  process.exit(1)
}

const main = async () => {
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || 'phonebook' })
  try {
    if (name && number) {
      await new Person({ name, number }).save()
      console.log(`added ${name} number ${number} to phonebook`)
    } else if (name || number) {
      throw new Error('Usage: node mongo.js <password> [name] [number]')
    } else {
      const persons = await Person.find({})
      console.log('phonebook:')
      persons.forEach(person => console.log(`${person.name} ${person.number}`))
    }
  } finally {
    await mongoose.connection.close()
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
