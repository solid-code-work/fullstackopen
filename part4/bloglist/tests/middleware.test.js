const { test } = require('node:test')
const assert = require('node:assert')
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const { tokenExtractor, userExtractor } = require('../utils/middleware')

require('dotenv').config()

const extractToken = (authorization) => {
  const request = {
    get: () => authorization,
  }

  tokenExtractor(request, {}, () => {})
  return request.token
}

test('tokenExtractor assigns a valid Bearer token to request.token', () => {
  assert.strictEqual(extractToken('Bearer valid-token'), 'valid-token')
})

test('tokenExtractor assigns null when the Authorization header is missing', () => {
  assert.strictEqual(extractToken(undefined), null)
})

test('tokenExtractor assigns null for a malformed Authorization header', () => {
  assert.strictEqual(extractToken('Token malformed-token'), null)
})

const responseRecorder = () => {
  const response = {}
  response.status = (statusCode) => {
    response.statusCode = statusCode
    return response
  }
  response.json = (body) => {
    response.body = body
    return response
  }
  return response
}

test('userExtractor resolves the user identified by a valid token', async () => {
  const originalFindById = User.findById
  const user = { _id: 'user-id', username: 'tester' }
  let nextWasCalled = false

  User.findById = async (id) => {
    assert.strictEqual(id, 'user-id')
    return user
  }

  try {
    const request = {
      token: jwt.sign({ id: 'user-id', username: 'tester' }, process.env.SECRET),
    }

    await userExtractor(request, responseRecorder(), () => {
      nextWasCalled = true
    })

    assert.strictEqual(request.user, user)
    assert.strictEqual(nextWasCalled, true)
  } finally {
    User.findById = originalFindById
  }
})

test('userExtractor rejects a missing token', async () => {
  const response = responseRecorder()

  await userExtractor({ token: null }, response, () => {
    assert.fail('next should not be called')
  })

  assert.strictEqual(response.statusCode, 401)
  assert.deepStrictEqual(response.body, { error: 'token missing' })
})

test('userExtractor rejects an invalid token', async () => {
  const response = responseRecorder()

  await userExtractor({ token: 'not-a-valid-token' }, response, () => {
    assert.fail('next should not be called')
  })

  assert.strictEqual(response.statusCode, 401)
  assert.deepStrictEqual(response.body, { error: 'token invalid' })
})
