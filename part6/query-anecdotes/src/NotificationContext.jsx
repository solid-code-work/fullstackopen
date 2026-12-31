import { createContext, useContext, useEffect, useRef, useState } from 'react'

const NotificationContext = createContext()

export const NotificationContextProvider = ({ children }) => {
  const [notification, setNotification] = useState(null)
  const timeoutId = useRef()

  const notify = (message) => {
    clearTimeout(timeoutId.current)
    setNotification(message)
    timeoutId.current = setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => () => clearTimeout(timeoutId.current), [])

  return (
    <NotificationContext.Provider value={{ notification, notify }}>
      {children}
    </NotificationContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNotify = () => {
  const context = useContext(NotificationContext)

  if (!context) {
    throw new Error('useNotify must be used within NotificationContextProvider')
  }

  return context
}
