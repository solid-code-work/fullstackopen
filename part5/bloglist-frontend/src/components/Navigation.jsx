import { Link } from 'react-router-dom'
import styled from 'styled-components'

const NavigationBar = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: #1e3a5f;
  color: #ffffff;
`

const NavigationLink = styled(Link)`
  padding: 0.35rem 0.55rem;
  border-radius: 0.25rem;
  color: inherit;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    background: rgb(255 255 255 / 18%);
  }
`

const LogoutButton = styled.button`
  padding: 0.35rem 0.55rem;
  border: 1px solid #bfdbfe;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: rgb(255 255 255 / 18%);
  }
`

const Navigation = ({ user, onLogout }) => {
  return (
    <NavigationBar>
      <NavigationLink to="/">blogs</NavigationLink>
      {user ? (
        <>
          <NavigationLink to="/create">create new blog</NavigationLink>
          <span>{user.name} logged in</span>
          <LogoutButton type="button" onClick={onLogout}>logout</LogoutButton>
        </>
      ) : (
        <NavigationLink to="/login">login</NavigationLink>
      )}
    </NavigationBar>
  )
}

export default Navigation
