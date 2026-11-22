import { expect, test } from '@playwright/test'

const user = {
  username: 'playwright-user',
  name: 'Playwright User',
  password: 'secret',
}

const loginWith = async (page, credentials = user) => {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(credentials.username)
  await page.getByLabel('password').fill(credentials.password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createUser = async (request, userToCreate = user) => {
  const response = await request.post('/api/users', { data: userToCreate })
  expect(response.status()).toBe(201)
}

const tokenFor = async (request, credentials = user) => {
  const response = await request.post('/api/login', { data: credentials })
  expect(response.status()).toBe(200)
  return (await response.json()).token
}

const createBlog = async (request, token, blog) => {
  const response = await request.post('/api/blogs', {
    data: blog,
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    const resetResponse = await request.post('/api/testing/reset')
    expect(resetResponse.status()).toBe(204)
    await createUser(request)
    await page.goto('/')
  })

  test('blogs are shown at the root route', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Blogs' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page)

      await expect(page.getByText('Playwright User logged in')).toBeVisible()
    })

    test('fails with incorrect credentials', async ({ page }) => {
      await loginWith(page, { ...user, password: 'incorrect' })

      await expect(page.getByRole('alert')).toHaveText('Wrong username or password')
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page)
    })

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('link', { name: 'create new blog' }).click()
      await page.getByLabel('title').fill('A blog created by Playwright')
      await page.getByLabel('author').fill('Playwright Author')
      await page.getByLabel('url').fill('https://example.com/playwright')
      await page.getByRole('button', { name: 'create' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'A blog created by Playwright' }),
      ).toBeVisible()
    })

    test('a blog can be liked', async ({ page, request }) => {
      const token = await tokenFor(request)
      const blog = await createBlog(request, token, {
        title: 'Likable blog',
        author: 'Playwright Author',
        url: 'https://example.com/like',
        likes: 0,
      })
      await page.goto(`/blogs/${blog.id}`)
      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('the creator can delete a blog', async ({ page, request }) => {
      const token = await tokenFor(request)
      const blog = await createBlog(request, token, {
        title: 'Removable blog',
        author: 'Playwright Author',
        url: 'https://example.com/remove',
      })
      await page.goto(`/blogs/${blog.id}`)
      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page.locator('.blog').filter({ hasText: 'Removable blog' })).toHaveCount(0)
    })

    test('only the creator sees the delete button', async ({ page, request }) => {
      const owner = {
        username: 'blog-owner',
        name: 'Blog Owner',
        password: 'secret',
      }
      await createUser(request, owner)
      const ownerToken = await tokenFor(request, owner)
      const blog = await createBlog(request, ownerToken, {
        title: 'Another user blog',
        author: 'Blog Owner',
        url: 'https://example.com/owner',
      })
      await page.goto(`/blogs/${blog.id}`)

      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
    })

    test('blogs are ordered by likes with the most liked first', async ({ page, request }) => {
      const token = await tokenFor(request)
      await createBlog(request, token, {
        title: 'Few likes',
        author: 'Playwright Author',
        url: 'https://example.com/few',
        likes: 1,
      })
      await createBlog(request, token, {
        title: 'Most likes',
        author: 'Playwright Author',
        url: 'https://example.com/most',
        likes: 10,
      })
      await createBlog(request, token, {
        title: 'Some likes',
        author: 'Playwright Author',
        url: 'https://example.com/some',
        likes: 5,
      })
      await page.reload()

      const blogs = page.locator('.blog')
      await expect(blogs).toHaveCount(3)
      await expect(blogs.nth(0)).toContainText('Most likes')
      await expect(blogs.nth(1)).toContainText('Some likes')
      await expect(blogs.nth(2)).toContainText('Few likes')
    })
  })
})
