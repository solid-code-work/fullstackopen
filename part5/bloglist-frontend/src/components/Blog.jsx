import styled from 'styled-components'

const BlogDetails = styled.section`
  max-width: 42rem;
  margin-top: 1.5rem;
  padding: 1.5rem;
  border: 1px solid #d7dce2;
  border-radius: 0.5rem;
  background: #ffffff;
  box-shadow: 0 2px 5px rgb(15 23 42 / 8%);
`

const BlogUrl = styled.a`
  color: #1d4ed8;
`

const Detail = styled.div`
  margin-top: 0.65rem;
`

const ActionButton = styled.button`
  margin: 1rem 0.5rem 0 0;
  padding: 0.45rem 0.8rem;
  border: 1px solid #64748b;
  border-radius: 0.3rem;
  background: #f8fafc;
  color: #1e293b;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: #e2e8f0;
  }
`

const Blog = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return null
  }

  const creator = blog.user?.name ?? blog.user?.username
  const isCreator = blog.user?.username === user?.username

  return (
    <BlogDetails className="blog-details">
      <h2>{blog.title} {blog.author}</h2>
      <Detail><BlogUrl href={blog.url}>{blog.url}</BlogUrl></Detail>
      <Detail>likes {blog.likes}</Detail>
      {creator && <Detail>added by {creator}</Detail>}
      {user && <ActionButton type="button" onClick={() => onLike(blog)}>like</ActionButton>}
      {isCreator && <ActionButton type="button" onClick={() => onDelete(blog)}>remove</ActionButton>}
    </BlogDetails>
  )
}

export default Blog
