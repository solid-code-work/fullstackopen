require('dotenv').config()

const PORT = process.env.PORT || 3003
const NODE_ENV = process.env.NODE_ENV || 'development'
const MONGODB_URI = NODE_ENV === 'test'
  ? process.env.MONGODB_URI_TEST
  : process.env.MONGODB_URI

if (NODE_ENV === 'test' && !MONGODB_URI) {
  throw new Error('MONGODB_URI_TEST is required when NODE_ENV is test')
}

module.exports = { MONGODB_URI, PORT, NODE_ENV }
