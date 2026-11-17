import { useEffect, useState } from 'react'
import axios from 'axios'
import Country from './components/Country'

const countriesUrl = 'https://studies.cs.helsinki.fi/restcountries/api/all'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    axios.get(countriesUrl).then(response => setCountries(response.data)).catch(() => setError('Country information could not be loaded.'))
  }, [])

  const normalizedQuery = query.trim().toLowerCase()
  const matches = normalizedQuery
    ? countries.filter(country => country.name.common.toLowerCase().includes(normalizedQuery))
    : []
  const countryToShow = selectedCountry || (matches.length === 1 ? matches[0] : null)

  const handleQueryChange = event => {
    setQuery(event.target.value)
    setSelectedCountry(null)
  }

  return (
    <div>
      <div>find countries <input value={query} onChange={handleQueryChange} /></div>
      {error && <p className="error">{error}</p>}
      {!error && normalizedQuery && !countryToShow && matches.length > 10 && <p>Too many matches, specify another filter</p>}
      {!error && normalizedQuery && !countryToShow && matches.length > 1 && matches.length <= 10 && (
        <div>{matches.map(country => <p key={country.cca3}>{country.name.common}<button onClick={() => setSelectedCountry(country)}>show</button></p>)}</div>
      )}
      {!error && normalizedQuery && matches.length === 0 && <p>No countries found.</p>}
      {countryToShow && <Country country={countryToShow} />}
    </div>
  )
}

export default App
