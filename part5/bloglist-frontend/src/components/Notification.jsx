import styled from 'styled-components'

const Message = styled.div`
  margin: 1rem 0;
  padding: 0.75rem 1rem;
  border: 1px solid;
  border-radius: 0.4rem;
  background: ${({ $type }) => ($type === 'success' ? '#dcfce7' : '#fee2e2')};
  border-color: ${({ $type }) => ($type === 'success' ? '#4ade80' : '#f87171')};
  color: ${({ $type }) => ($type === 'success' ? '#166534' : '#991b1b')};
`

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  return (
    <Message className={`notification ${notification.type}`} $type={notification.type} role="alert">
      {notification.message}
    </Message>
  )
}

export default Notification
