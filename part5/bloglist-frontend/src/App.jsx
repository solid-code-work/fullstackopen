import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useMatch, useNavigate } from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Navigation from './components/Navigation'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const storageKey = 'loggedBloglistUser'

const getStoredUser = () => {
  const loggedUserJSON = window.localStorage.getItem(storageKey)

  if (!loggedUserJSON) {
    return null
  }

  try {
    return JSON.parse(loggedUserJSON)
  } catch {
    window.localStorage.removeItem(storageKey)
    return null
  }
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(getStoredUser)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notification, setNotification] = useState(null)
  const notificationTimeout = useRef(null)
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')
  const selectedBlog = match
    ? blogs.find((blog) => blog.id === match.params.id)
    : null

  const showNotification = (message, type) => {
    setNotification({ message, type })
    window.clearTimeout(notificationTimeout.current)
    notificationTimeout.current = window.setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const initialBlogs = await blogService.getAll()
        setBlogs(initialBlogs)
      } catch {
        showNotification('Could not load blogs', 'error')
      }
    }

    fetchBlogs()
  }, [])

  useEffect(() => {
    blogService.setToken(user?.token ?? null)
  }, [user])

  useEffect(() => {
    return () => window.clearTimeout(notificationTimeout.current)
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const loggedUser = await loginService.login({ username, password })
      window.localStorage.setItem(storageKey, JSON.stringify(loggedUser))
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      setUsername('')
      setPassword('')
      showNotification(`Welcome ${loggedUser.name}`, 'success')
      navigate('/')
    } catch {
      showNotification('Wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(storageKey)
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const refreshBlogs = async () => {
    const refreshedBlogs = await blogService.getAll()
    setBlogs(refreshedBlogs)
  }

  const handleCreateBlog = async (newBlog) => {
    try {
      const createdBlog = await blogService.create(newBlog)
      try {
        await refreshBlogs()
      } catch {
        setBlogs((currentBlogs) => currentBlogs.concat(createdBlog))
      }
      showNotification(`Added blog '${createdBlog.title}'`, 'success')
      navigate('/')
      return true
    } catch {
      showNotification('Could not add blog', 'error')
      return false
    }
  }

  const handleLike = async (blog) => {
    const updatedBlog = {
      ...blog,
      user: blog.user?.id ?? blog.user,
      likes: blog.likes + 1,
    }

    try {
      await blogService.update(blog.id, updatedBlog)
      await refreshBlogs()
    } catch {
      showNotification(`Could not like '${blog.title}'`, 'error')
    }
  }

  const handleDelete = async (blog) => {
    if (!window.confirm(`Remove blog '${blog.title}' by ${blog.author}?`)) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs((currentBlogs) => currentBlogs.filter((currentBlog) => currentBlog.id !== blog.id))
      showNotification(`Removed blog '${blog.title}'`, 'success')
      navigate('/')
    } catch {
      showNotification(`Could not remove '${blog.title}'`, 'error')
    }
  }

  return (
    <main>
      <Notification notification={notification} />
      <Navigation user={user} onLogout={handleLogout} />
      <Routes>
        <Route
          path="/"
          element={(
            <BlogList
              blogs={[...blogs].sort((firstBlog, secondBlog) => secondBlog.likes - firstBlog.likes)}
            />
          )}
        />
        <Route
          path="/login"
          element={user ? <Navigate replace to="/" /> : (
            <LoginForm
              username={username}
              password={password}
              onUsernameChange={(event) => setUsername(event.target.value)}
              onPasswordChange={(event) => setPassword(event.target.value)}
              onSubmit={handleLogin}
            />
          )}
        />
        <Route
          path="/create"
          element={user ? <BlogForm onCreate={handleCreateBlog} /> : <Navigate replace to="/login" />}
        />
        <Route
          path="/blogs/:id"
          element={(
            <Blog
              blog={selectedBlog}
              user={user}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          )}
        />
      </Routes>
    </main>
  )
}

export default App
