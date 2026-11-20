const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const supertest = require('supertest')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const testMongoUri = process.env.MONGODB_URI_TEST

if (!testMongoUri) {
  test('Blog API integration tests require MONGODB_URI_TEST', { skip: true }, () => {})
} else {
  process.env.NODE_ENV = 'test'

  const config = require('../utils/config')
  const app = require('../app')
  const Blog = require('../models/blog')
  const User = require('../models/user')
  const api = supertest(app)

  const initialBlogs = [
    {
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      likes: 5,
    },
    {
      title: 'First class tests',
      author: 'Robert C. Martin',
      url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html',
      likes: 10,
    },
  ]

  const initialUser = {
    username: 'root',
    name: 'Superuser',
    password: 'secret',
  }

  before(async () => {
    assert.strictEqual(config.MONGODB_URI, testMongoUri)
    await mongoose.connection.asPromise()
    await User.init()
  })

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    await User.create({
      username: initialUser.username,
      name: initialUser.name,
      passwordHash: await bcrypt.hash(initialUser.password, 10),
    })
    await Blog.insertMany(initialBlogs)
  })

  const tokenForInitialUser = async () => {
    const response = await api
      .post('/api/login')
      .send({ username: initialUser.username, password: initialUser.password })
      .expect(200)

    return response.body.token
  }

  test('blogs are returned as JSON with the seeded count', async () => {
    const response = await api
      .get('/api/blogs')
      .expect('Content-Type', /application\/json/)
      .expect(200)

    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('returned blogs have an id but no _id', async () => {
    const response = await api
      .get('/api/blogs')
      .expect('Content-Type', /application\/json/)
      .expect(200)

    response.body.forEach((blog) => {
      assert.strictEqual(typeof blog.id, 'string')
      assert.strictEqual('_id' in blog, false)
    })
  })

  test('a valid blog can be added', async () => {
    const newBlog = {
      title: 'The Mythical Man-Month',
      author: 'Frederick P. Brooks Jr.',
      url: 'https://archive.org/details/mythicalmanmonth00fred',
      likes: 7,
    }

    const token = await tokenForInitialUser()
    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect('Content-Type', /application\/json/)
      .expect(201)

    assert.strictEqual(response.body.title, newBlog.title)
    assert.strictEqual(response.body.author, newBlog.author)
    assert.strictEqual(response.body.url, newBlog.url)
    assert.strictEqual(response.body.likes, newBlog.likes)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length + 1)
  })

  test('a blog without likes is saved with zero likes', async () => {
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
    }

    const token = await tokenForInitialUser()
    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect('Content-Type', /application\/json/)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)

    const savedBlog = await Blog.findOne({ title: newBlog.title })
    assert.strictEqual(savedBlog.likes, 0)
  })

  test('a blog without a title is rejected', async () => {
    const newBlog = {
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      likes: 7,
    }

    const token = await tokenForInitialUser()
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('a blog without a url is rejected', async () => {
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      likes: 7,
    }

    const token = await tokenForInitialUser()
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('a blog creator can delete their blog', async () => {
    const token = await tokenForInitialUser()
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
    }

    const createdBlog = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    await api
      .delete(`/api/blogs/${createdBlog.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})
    const ids = blogsAtEnd.map((blog) => blog.id)

    assert.strictEqual(ids.includes(createdBlog.body.id), false)
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('a blog likes value can be updated', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToUpdate = blogsAtStart[0]
    const updatedLikes = 12

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ likes: updatedLikes })
      .expect('Content-Type', /application\/json/)
      .expect(200)

    assert.strictEqual(response.body.likes, updatedLikes)

    const updatedBlog = await Blog.findById(blogToUpdate.id)
    assert.strictEqual(updatedBlog.likes, updatedLikes)
  })

  test('a valid user can be created', async () => {
    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'secret',
    }

    const response = await api
      .post('/api/users')
      .send(newUser)
      .expect('Content-Type', /application\/json/)
      .expect(201)

    assert.strictEqual(response.body.username, newUser.username)
    assert.strictEqual(response.body.name, newUser.name)
    assert.strictEqual('passwordHash' in response.body, false)

    const savedUser = await User.findOne({ username: newUser.username })
    assert.notStrictEqual(savedUser.passwordHash, newUser.password)
  })

  test('all users are returned', async () => {
    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'secret',
    }

    await api.post('/api/users').send(newUser).expect(201)

    const response = await api
      .get('/api/users')
      .expect('Content-Type', /application\/json/)
      .expect(200)

    const createdUser = response.body.find((user) => user.username === newUser.username)
    assert.strictEqual(response.body.length, 2)
    assert.strictEqual(createdUser.name, newUser.name)
    assert.strictEqual('passwordHash' in createdUser, false)
  })

  test('users with missing or short usernames are rejected', async () => {
    const invalidUsers = [
      { name: 'Matti Luukkainen', password: 'secret' },
      { username: 'ab', name: 'Matti Luukkainen', password: 'secret' },
    ]

    for (const invalidUser of invalidUsers) {
      const response = await api
        .post('/api/users')
        .send(invalidUser)
        .expect(400)

      assert.strictEqual(typeof response.body.error, 'string')
    }

    assert.strictEqual(await User.countDocuments({}), 1)
  })

  test('users with missing or short passwords are rejected', async () => {
    const invalidUsers = [
      { username: 'mluukkai', name: 'Matti Luukkainen' },
      { username: 'mluukkai', name: 'Matti Luukkainen', password: 'ab' },
    ]

    for (const invalidUser of invalidUsers) {
      const response = await api
        .post('/api/users')
        .send(invalidUser)
        .expect(400)

      assert.strictEqual(typeof response.body.error, 'string')
    }

    assert.strictEqual(await User.countDocuments({}), 1)
  })

  test('users with duplicate usernames are rejected', async () => {
    const user = {
      username: initialUser.username,
      name: initialUser.name,
      password: 'secret',
    }

    const response = await api
      .post('/api/users')
      .send({ ...user, name: 'Duplicate User' })
      .expect(400)

    assert.strictEqual(typeof response.body.error, 'string')
    assert.strictEqual(await User.countDocuments({}), 1)
  })

  test('blogs include their creator information', async () => {
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      likes: 7,
    }

    const token = await tokenForInitialUser()
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(201)

    const response = await api.get('/api/blogs').expect(200)
    const addedBlog = response.body.find((blog) => blog.title === newBlog.title)

    assert.strictEqual(addedBlog.user.username, initialUser.username)
    assert.strictEqual(addedBlog.user.name, initialUser.name)
    assert.strictEqual('passwordHash' in addedBlog.user, false)
  })

  test('users include their created blogs', async () => {
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      likes: 7,
    }

    const token = await tokenForInitialUser()
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(201)

    const response = await api.get('/api/users').expect(200)
    const creator = response.body.find((user) => user.username === initialUser.username)

    assert.strictEqual(creator.blogs.length, 1)
    assert.strictEqual(creator.blogs[0].title, newBlog.title)
  })

  test('a user can log in with valid credentials', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: initialUser.username, password: initialUser.password })
      .expect('Content-Type', /application\/json/)
      .expect(200)

    const decodedToken = jwt.verify(response.body.token, process.env.SECRET)

    assert.strictEqual(decodedToken.username, initialUser.username)
    assert.strictEqual(typeof decodedToken.id, 'string')
    assert.strictEqual(response.body.username, initialUser.username)
    assert.strictEqual(response.body.name, initialUser.name)
    assert.strictEqual('password' in response.body, false)
    assert.strictEqual('passwordHash' in response.body, false)
  })

  test('login fails with an incorrect username', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'unknown', password: initialUser.password })
      .expect(401)

    assert.strictEqual(response.body.error, 'invalid username or password')
  })

  test('login fails with an incorrect password', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: initialUser.username, password: 'incorrect' })
      .expect(401)

    assert.strictEqual(response.body.error, 'invalid username or password')
  })

  test('an authenticated user can create a blog', async () => {
    const token = await tokenForInitialUser()
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      likes: 7,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    const authenticatedUser = await User.findOne({ username: initialUser.username })
    const savedBlog = await Blog.findById(response.body.id)

    assert.strictEqual(savedBlog.user.toString(), authenticatedUser.id)
  })

  test('blog creation fails without a token', async () => {
    await api
      .post('/api/blogs')
      .send({
        title: 'Peopleware',
        author: 'Tom DeMarco',
        url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      })
      .expect(401)
  })

  test('blog creation fails with an invalid token', async () => {
    await api
      .post('/api/blogs')
      .set('Authorization', 'Bearer invalid-token')
      .send({
        title: 'Peopleware',
        author: 'Tom DeMarco',
        url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      })
      .expect(401)
  })

  test('another authenticated user cannot delete a blog', async () => {
    const creatorToken = await tokenForInitialUser()
    const newBlog = {
      title: 'Peopleware',
      author: 'Tom DeMarco',
      url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
    }

    const createdBlog = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${creatorToken}`)
      .send(newBlog)
      .expect(201)

    const otherUser = {
      username: 'otheruser',
      name: 'Other User',
      password: 'secret',
    }
    await api.post('/api/users').send(otherUser).expect(201)

    const loginResponse = await api
      .post('/api/login')
      .send({ username: otherUser.username, password: otherUser.password })
      .expect(200)

    await api
      .delete(`/api/blogs/${createdBlog.body.id}`)
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .expect(401)

    assert.ok(await Blog.findById(createdBlog.body.id))
  })

  test('blog deletion fails without a token', async () => {
    const token = await tokenForInitialUser()
    const createdBlog = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Peopleware',
        author: 'Tom DeMarco',
        url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      })
      .expect(201)

    await api.delete(`/api/blogs/${createdBlog.body.id}`).expect(401)
    assert.ok(await Blog.findById(createdBlog.body.id))
  })

  test('blog deletion fails with an invalid token', async () => {
    const token = await tokenForInitialUser()
    const createdBlog = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Peopleware',
        author: 'Tom DeMarco',
        url: 'https://www.oreilly.com/library/view/peopleware-productive-projects/9780133440706/',
      })
      .expect(201)

    await api
      .delete(`/api/blogs/${createdBlog.body.id}`)
      .set('Authorization', 'Bearer invalid-token')
      .expect(401)

    assert.ok(await Blog.findById(createdBlog.body.id))
  })

  test('deleting a nonexistent blog returns 404', async () => {
    const token = await tokenForInitialUser()
    const nonexistentId = new mongoose.Types.ObjectId().toString()

    await api
      .delete(`/api/blogs/${nonexistentId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await Blog.deleteMany({})
      await User.deleteMany({})
    }

    await mongoose.connection.close()
  })
}
