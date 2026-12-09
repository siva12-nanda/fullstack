


import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [user, setUser] = useState(() => {
    const loggedUser = window.localStorage.getItem('loggedBloglistUser')
    return loggedUser ? JSON.parse(loggedUser) : null
  })

  const [showBlogForm, setShowBlogForm] = useState(false)

  const [notification, setNotification] = useState('')
  const [error, setError] = useState(false)

  const showNotification = (message, isError = false) => {
    setNotification(message)
    setError(isError)

    setTimeout(() => {
      setNotification('')
    }, 5000)
  }

  useEffect(() => {
    if (user) {
      blogService.getAll()
        .then(blogs => setBlogs(blogs))
        .catch(() => showNotification('Could not load blogs', true))
    }
  }, [user])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const loggedUser = await loginService.login({
        username,
        password
      })

      window.localStorage.setItem(
        'loggedBloglistUser',
        JSON.stringify(loggedUser)
      )

      setUser(loggedUser)
      setUsername('')
      setPassword('')
      showNotification(`Welcome ${loggedUser.name}`)
    } catch (exception) {
      showNotification('Wrong username or password', true)
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBloglistUser')
    setUser(null)
    setBlogs([])
    setShowBlogForm(false)
    showNotification('Logged out successfully')
  }

  const handleCreateBlog = async (newBlog) => {
    try {
      await blogService.create(newBlog, user.token)

      const updatedBlogs = await blogService.getAll()
      setBlogs(updatedBlogs)
      setShowBlogForm(false)

      showNotification(
        `A new blog ${newBlog.title} by ${newBlog.author} added`
      )
    } catch (exception) {
      showNotification('Could not create blog', true)
    }
  }

  const handleLike = async (blog) => {
    const updatedBlog = {
      ...blog,
      likes: blog.likes + 1,
      user: typeof blog.user === 'object'
        ? blog.user.id || blog.user._id
        : blog.user
    }

    try {
      const response = await blogService.update(
        blog.id,
        updatedBlog,
        user.token
      )

      setBlogs(blogs.map(currentBlog =>
        currentBlog.id === blog.id
          ? { ...response, user: blog.user }
          : currentBlog
      ))
    } catch (exception) {
      showNotification('Could not update blog', true)
    }
  }

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )

    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id, user.token)

      setBlogs(blogs.filter(currentBlog =>
        currentBlog.id !== blog.id
      ))

      showNotification(
        `Blog ${blog.title} removed successfully`
      )
    } catch (exception) {
      showNotification('Could not remove blog', true)
    }
  }

  const sortedBlogs = [...blogs].sort(
    (a, b) => b.likes - a.likes
  )

  return (
    <div>
      <h2>blogs</h2>

      {notification && (
        <div style={{
          color: error ? 'red' : 'green',
          background: '#eeeeee',
          border: '1px solid',
          padding: 10,
          marginBottom: 10
        }}>
          {notification}
        </div>
      )}

      {!user && (
        <div>
          <h3>Log in</h3>

          <form onSubmit={handleLogin}>
            <div>
              username
              <input
                type="text"
                value={username}
                onChange={({ target }) => setUsername(target.value)}
              />
            </div>

            <div>
              password
              <input
                type="password"
                value={password}
                onChange={({ target }) => setPassword(target.value)}
              />
            </div>

            <button type="submit">login</button>
          </form>
        </div>
      )}

      {user && (
        <div>
          <p>
            {user.name} logged in
            <button onClick={handleLogout}>logout</button>
          </p>

          {!showBlogForm && (
            <button onClick={() => setShowBlogForm(true)}>
              create new blog
            </button>
          )}

          {showBlogForm && (
            <BlogForm
              createBlog={handleCreateBlog}
              hideForm={() => setShowBlogForm(false)}
            />
          )}

          <h3>Blogs</h3>

          {sortedBlogs.map(blog =>
            <Blog
              key={blog.id}
              blog={blog}
              user={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          )}
        </div>
      )}
    </div>
  )
}

export default App