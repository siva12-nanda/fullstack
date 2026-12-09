
const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'First blog',
    author: 'Siva',
    url: 'http://blog1.com',
    likes: 5
  },
  {
    title: 'Second blog',
    author: 'Nanda',
    url: 'http://blog2.com',
    likes: 3
  }
]

let token

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  await api.post('/api/users').send({
    username: 'testuser',
    name: 'Test User',
    password: 'testpassword'
  })

  const loginResponse = await api.post('/api/login').send({
    username: 'testuser',
    password: 'testpassword'
  })

  token = loginResponse.body.token

  const user = await User.findOne({ username: 'testuser' })

  for (const blog of initialBlogs) {
    const blogObject = new Blog({
      ...blog,
      user: user._id
    })

    const savedBlog = await blogObject.save()

    user.blogs = user.blogs.concat(savedBlog._id)
  }

  await user.save()
})

test('blogs are returned as json', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

test('all blogs are returned', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(response.body.length, initialBlogs.length)
})

test('unique identifier property is id', async () => {
  const response = await api.get('/api/blogs')

  assert(response.body[0].id)
})

test('blogs show their creator', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(response.body[0].user.username, 'testuser')
})

test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Async testing',
    author: 'Tester',
    url: 'http://test.com',
    likes: 7
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const response = await api.get('/api/blogs')

  assert.strictEqual(response.body.length, initialBlogs.length + 1)
})

test('a blog cannot be added without a token', async () => {
  const newBlog = {
    title: 'No token',
    author: 'Tester',
    url: 'http://notoken.com'
  }

  await api.post('/api/blogs').send(newBlog).expect(401)
})

test('if likes are missing, the default is 0', async () => {
  const newBlog = {
    title: 'No likes blog',
    author: 'Tester',
    url: 'http://nolikes.com'
  }

  const response = await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)

  assert.strictEqual(response.body.likes, 0)
})

test('blog without title is not added', async () => {
  const newBlog = {
    author: 'Tester',
    url: 'http://fail.com'
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(400)
})

test('blog without url is not added', async () => {
  const newBlog = {
    title: 'Missing URL',
    author: 'Tester'
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(400)
})

test('a blog can be deleted by its creator', async () => {
  const blogsAtStart = await api.get('/api/blogs')
  const blogToDelete = blogsAtStart.body[0]

  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .set('Authorization', `Bearer ${token}`)
    .expect(204)

  const blogsAtEnd = await api.get('/api/blogs')

  assert.strictEqual(
    blogsAtEnd.body.length,
    initialBlogs.length - 1
  )
})

test('a blog cannot be deleted without a token', async () => {
  const blogsAtStart = await api.get('/api/blogs')
  const blogToDelete = blogsAtStart.body[0]

  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .expect(401)
})

test('a blog cannot be deleted by another user', async () => {
  await api.post('/api/users').send({
    username: 'anotheruser',
    name: 'Another User',
    password: 'anotherpassword'
  })

  const loginResponse = await api.post('/api/login').send({
    username: 'anotheruser',
    password: 'anotherpassword'
  })

  const anotherToken = loginResponse.body.token

  const blogsAtStart = await api.get('/api/blogs')
  const blogToDelete = blogsAtStart.body[0]

  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .set('Authorization', `Bearer ${anotherToken}`)
    .expect(401)
})

test('blog likes can be updated', async () => {
  const blogsAtStart = await api.get('/api/blogs')
  const blogToUpdate = blogsAtStart.body[0]

  const updatedBlog = {
    ...blogToUpdate,
    likes: blogToUpdate.likes + 10
  }

  const response = await api
    .put(`/api/blogs/${blogToUpdate.id}`)
    .send(updatedBlog)
    .expect(200)

  assert.strictEqual(response.body.likes, blogToUpdate.likes + 10)
})

after(async () => {
  await mongoose.connection.close()
})
