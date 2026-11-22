import { Link } from 'react-router-dom'
import styled from 'styled-components'

const BlogItems = styled.ul`
  max-width: 42rem;
  padding: 0;
  list-style: none;
`

const BlogItem = styled.li`
  margin-bottom: 0.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid #d7dce2;
  border-radius: 0.4rem;
  background: #ffffff;
`

const BlogLink = styled(Link)`
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const BlogList = ({ blogs }) => {
  return (
    <section>
      <h2>Blogs</h2>
      <BlogItems>
        {blogs.map((blog) => (
          <BlogItem className="blog" key={blog.id}>
            <BlogLink to={`/blogs/${blog.id}`}>{blog.title} {blog.author}</BlogLink>
          </BlogItem>
        ))}
      </BlogItems>
    </section>
  )
}

export default BlogList
