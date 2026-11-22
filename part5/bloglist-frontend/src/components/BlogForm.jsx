import { useState } from 'react'
import {
  Field,
  Form,
  FormSection,
  PrimaryButton,
  TextInput,
} from './FormStyles'

const BlogForm = ({ onCreate }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const created = await onCreate({ title, author, url })

    if (created) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <FormSection>
      <h2>Create a new blog</h2>
      <Form onSubmit={handleSubmit}>
        <Field>
          title
          <TextInput value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field>
          author
          <TextInput value={author} onChange={(event) => setAuthor(event.target.value)} />
        </Field>
        <Field>
          url
          <TextInput value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
        <PrimaryButton type="submit">create</PrimaryButton>
      </Form>
    </FormSection>
  )
}

export default BlogForm
