

import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import { describe, test, expect, vi, afterEach } from 'vitest'

import Blog from './Blog'

afterEach(() => {
  cleanup()
})

const blog = {
  id: '123',
  title: 'React Testing',
  author: 'Siva',
  url: 'https://example.com',
  likes: 7,
  user: {
    id: 'user123',
    name: 'Siva'
  }
}

describe('Blog component', () => {
  test('renders title and author, but not URL or likes by default', () => {
    const { container } = render(
      <Blog
        blog={blog}
        user={{ id: 'user123', name: 'Siva' }}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByText(/React Testing/)).toBeInTheDocument()
    expect(screen.getByText(/Siva/)).toBeInTheDocument()

    expect(container).not.toHaveTextContent('https://example.com')
    expect(container).not.toHaveTextContent('likes 7')
  })

  test('shows URL, likes and user when view button is clicked', async () => {
    const user = userEvent.setup()

    render(
      <Blog
        blog={blog}
        user={{ id: 'user123', name: 'Siva' }}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    await user.click(screen.getByText('view'))

    expect(screen.getByText('https://example.com')).toBeInTheDocument()
    expect(screen.getByText(/likes 7/)).toBeInTheDocument()
    expect(screen.getByText('added by Siva')).toBeInTheDocument()
  })

  test('calls the like event handler twice when like button is clicked twice', async () => {
    const user = userEvent.setup()
    const handleLike = vi.fn()

    render(
      <Blog
        blog={blog}
        user={{ id: 'user123', name: 'Siva' }}
        handleLike={handleLike}
        handleDelete={vi.fn()}
      />
    )

    await user.click(screen.getByText('view'))

    const likeButton = screen.getByText('like')

    await user.click(likeButton)
    await user.click(likeButton)

    expect(handleLike).toHaveBeenCalledTimes(2)
  })
})
