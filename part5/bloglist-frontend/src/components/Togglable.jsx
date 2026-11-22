import { useImperativeHandle, useState } from 'react'

const Togglable = ({ buttonLabel, children, ref }) => {
  const [visible, setVisible] = useState(false)

  const close = () => {
    setVisible(false)
  }

  const toggleVisibility = () => {
    setVisible((currentVisible) => !currentVisible)
  }

  useImperativeHandle(ref, () => ({ close, toggleVisibility }))

  return (
    <section>
      <div style={{ display: visible ? 'none' : '' }}>
        <button type="button" onClick={toggleVisibility}>{buttonLabel}</button>
      </div>
      <div style={{ display: visible ? '' : 'none' }}>
        {children}
        <button type="button" onClick={close}>cancel</button>
      </div>
    </section>
  )
}

export default Togglable
