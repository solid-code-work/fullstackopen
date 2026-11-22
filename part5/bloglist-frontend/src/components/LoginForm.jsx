import {
  Field,
  Form,
  FormSection,
  PrimaryButton,
  TextInput,
} from './FormStyles'

const LoginForm = ({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}) => {
  return (
    <FormSection>
      <h1>Log in to application</h1>
      <Form onSubmit={onSubmit}>
        <Field>
          username
          <TextInput value={username} onChange={onUsernameChange} />
        </Field>
        <Field>
          password
          <TextInput type="password" value={password} onChange={onPasswordChange} />
        </Field>
        <PrimaryButton type="submit">login</PrimaryButton>
      </Form>
    </FormSection>
  )
}

export default LoginForm
