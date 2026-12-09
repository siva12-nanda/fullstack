
import { useState } from 'react'

const Blog = ({ blog, user, handleLike, handleDelete }) => {
  const [visible, setVisible] = useState(false)

  const blogUserId = typeof blog.user === 'object'
    ? blog.user?.id || blog.user?._id
    : blog.user

  const canRemove = user && blogUserId === user.id

  const blogUserName = typeof blog.user === 'object'
    ? blog.user?.name
    : 'Unknown'

  const toggleVisibility = () => {
    setVisible(!visible)
  }

  return (
    <div style={{
      border: '1px solid black',
      padding: 10,
      marginBottom: 5
    }}>
      <div>
        {blog.title} {blog.author}

        <button onClick={toggleVisibility}>
          {visible ? 'hide' : 'view'}
        </button>
      </div>

      {visible && (
        <div>
          <p>{blog.url}</p>

          <p>
            likes {blog.likes}
            <button onClick={() => handleLike(blog)}>
              like
            </button>
          </p>

          <p>added by {blogUserName}</p>

          {canRemove && (
            <button onClick={() => handleDelete(blog)}>
              remove
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog