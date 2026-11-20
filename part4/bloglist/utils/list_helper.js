const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((total, blog) => total + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  return blogs.reduce((favorite, blog) => {
    return !favorite || blog.likes > favorite.likes ? blog : favorite
  }, undefined)
}

const mostBlogs = (blogs) => {
  const blogCounts = new Map()

  for (const blog of blogs) {
    blogCounts.set(blog.author, (blogCounts.get(blog.author) || 0) + 1)
  }

  let mostProlificAuthor

  for (const [author, count] of blogCounts) {
    if (!mostProlificAuthor || count > mostProlificAuthor.blogs) {
      mostProlificAuthor = { author, blogs: count }
    }
  }

  return mostProlificAuthor
}

const mostLikes = (blogs) => {
  const likeTotals = new Map()

  for (const blog of blogs) {
    likeTotals.set(blog.author, (likeTotals.get(blog.author) || 0) + blog.likes)
  }

  let mostLikedAuthor

  for (const [author, likes] of likeTotals) {
    if (!mostLikedAuthor || likes > mostLikedAuthor.likes) {
      mostLikedAuthor = { author, likes }
    }
  }

  return mostLikedAuthor
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
