import styled from 'styled-components'

export const FormSection = styled.section`
  max-width: 32rem;
  margin-top: 1.5rem;
  padding: 1.5rem;
  border: 1px solid #d7dce2;
  border-radius: 0.5rem;
  background: #ffffff;
  box-shadow: 0 2px 5px rgb(15 23 42 / 8%);
`

export const Form = styled.form`
  display: grid;
  gap: 1rem;
`

export const Field = styled.label`
  display: grid;
  gap: 0.35rem;
  color: #1f2937;
  font-weight: 600;
`

export const TextInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  padding: 0.55rem 0.65rem;
  border: 1px solid #9ca3af;
  border-radius: 0.3rem;
  font: inherit;

  &:focus {
    border-color: #2563eb;
    outline: 2px solid #bfdbfe;
  }
`

export const PrimaryButton = styled.button`
  justify-self: start;
  padding: 0.55rem 1rem;
  border: 0;
  border-radius: 0.3rem;
  background: #2563eb;
  color: #ffffff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`
