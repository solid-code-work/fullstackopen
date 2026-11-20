const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

test('dummy returns one', () => {
  const blogs = []

  const result = listHelper.dummy(blogs)
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  const listWithOneBlog = [
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      likes: 5,
      __v: 0,
    },
  ]

  const listWithManyBlogs = [
    {
      _id: '5a422a851b54a676234d17f7',
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
      likes: 12,
      __v: 0,
    },
    {
      _id: '5a422aa71b54a676234d17f8',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      likes: 5,
      __v: 0,
    },
    {
      _id: '5a422b3a1b54a676234d17f9',
      title: 'First class tests',
      author: 'Robert C. Martin',
      url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html',
      likes: 10,
      __v: 0,
    },
  ]

  test('when list has only one blog, equals the likes of that', () => {
    assert.strictEqual(listHelper.totalLikes(listWithOneBlog), 5)
  })

  test('when list has many blogs, equals the sum of their likes', () => {
    assert.strictEqual(listHelper.totalLikes(listWithManyBlogs), 27)
  })

  test('when list is empty, equals zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })
})

describe('favorite blog', () => {
  const oneBlog = {
    _id: '5a422aa71b54a676234d17f8',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
    __v: 0,
  }

  const mostLikedBlog = {
    _id: '5a422b3a1b54a676234d17f9',
    title: 'First class tests',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html',
    likes: 10,
    __v: 0,
  }

  test('when list has one blog, returns that blog', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog([oneBlog]), oneBlog)
  })

  test('when list has many blogs, returns the blog with most likes', () => {
    const blogs = [
      oneBlog,
      {
        _id: '5a422a851b54a676234d17f7',
        title: 'Canonical string reduction',
        author: 'Edsger W. Dijkstra',
        url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
        likes: 12,
        __v: 0,
      },
      mostLikedBlog,
    ]

    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[1])
  })

  test('when multiple blogs tie, returns one of the favorites', () => {
    const tiedFavorite = {
      _id: '5a422c3a1b54a676234d17fa',
      title: 'Refactoring',
      author: 'Martin Fowler',
      url: 'https://martinfowler.com/books/refactoring.html',
      likes: 10,
      __v: 0,
    }

    assert.deepStrictEqual(
      listHelper.favoriteBlog([oneBlog, mostLikedBlog, tiedFavorite]),
      mostLikedBlog,
    )
  })

  test('when list is empty, returns undefined', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), undefined)
  })
})

describe('most blogs', () => {
  const blog = (title, author) => ({
    _id: title,
    title,
    author,
    url: `https://example.com/${title}`,
    likes: 1,
    __v: 0,
  })

  test('when one author has multiple blog posts, returns that author and count', () => {
    const blogs = [
      blog('Clean Code', 'Robert C. Martin'),
      blog('Clean Architecture', 'Robert C. Martin'),
      blog('Agile Software Development', 'Robert C. Martin'),
    ]

    assert.deepStrictEqual(listHelper.mostBlogs(blogs), {
      author: 'Robert C. Martin',
      blogs: 3,
    })
  })

  test('when authors have different post counts, returns the highest count', () => {
    const blogs = [
      blog('Clean Code', 'Robert C. Martin'),
      blog('Clean Architecture', 'Robert C. Martin'),
      blog('Refactoring', 'Martin Fowler'),
    ]

    assert.deepStrictEqual(listHelper.mostBlogs(blogs), {
      author: 'Robert C. Martin',
      blogs: 2,
    })
  })

  test('when authors tie, returns one of the authors with the highest count', () => {
    const blogs = [
      blog('Clean Code', 'Robert C. Martin'),
      blog('Refactoring', 'Martin Fowler'),
      blog('Clean Architecture', 'Robert C. Martin'),
      blog('Patterns of Enterprise Application Architecture', 'Martin Fowler'),
    ]

    assert.deepStrictEqual(listHelper.mostBlogs(blogs), {
      author: 'Robert C. Martin',
      blogs: 2,
    })
  })

  test('when list is empty, returns undefined', () => {
    assert.strictEqual(listHelper.mostBlogs([]), undefined)
  })
})

describe('most likes', () => {
  const blog = (title, author, likes) => ({
    _id: title,
    title,
    author,
    url: `https://example.com/${title}`,
    likes,
    __v: 0,
  })

  test('when one author has one blog, returns that author and likes', () => {
    const blogs = [blog('Go To Statement Considered Harmful', 'Edsger W. Dijkstra', 5)]

    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Edsger W. Dijkstra',
      likes: 5,
    })
  })

  test('when one author has multiple blogs, combines their likes', () => {
    const blogs = [
      blog('Go To Statement Considered Harmful', 'Edsger W. Dijkstra', 5),
      blog('Canonical string reduction', 'Edsger W. Dijkstra', 12),
    ]

    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })

  test('when authors have different totals, returns the highest combined likes', () => {
    const blogs = [
      blog('Go To Statement Considered Harmful', 'Edsger W. Dijkstra', 5),
      blog('Canonical string reduction', 'Edsger W. Dijkstra', 12),
      blog('Clean Code', 'Robert C. Martin', 15),
    ]

    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })

  test('when authors tie, returns one with the highest combined likes', () => {
    const blogs = [
      blog('Go To Statement Considered Harmful', 'Edsger W. Dijkstra', 5),
      blog('Canonical string reduction', 'Edsger W. Dijkstra', 12),
      blog('Clean Code', 'Robert C. Martin', 17),
    ]

    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })

  test('when list is empty, returns undefined', () => {
    assert.strictEqual(listHelper.mostLikes([]), undefined)
  })
})
