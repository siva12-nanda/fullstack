
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import { describe, test, expect, vi } from 'vitest'
import BlogForm from './BlogForm'

describe('BlogForm component', () => {
  test('calls the callback with the correct details when a new blog is created', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn()
    const hideForm = vi.fn()

    render(
      <BlogForm
        createBlog={createBlog}
        hideForm={hideForm}
      />
    )

    const inputs = screen.getAllByRole('textbox')

    await user.type(inputs[0], 'Testing React')
    await user.type(inputs[1], 'Siva')
    await user.type(inputs[2], 'https://example.com')

    await user.click(screen.getByText('create'))

    expect(createBlog).toHaveBeenCalledTimes(1)

    expect(createBlog).toHaveBeenCalledWith({
      title: 'Testing React',
      author: 'Siva',
      url: 'https://example.com'
    })
  })
})
