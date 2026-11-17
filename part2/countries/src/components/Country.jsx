import Weather from './Weather'

const Country = ({ country }) => {
  const capital = country.capital?.[0] || 'Unknown'
  const languages = Object.values(country.languages || {})

  return (
    <section>
      <h1>{country.name.common}</h1>
      <p>capital {capital}</p>
      <p>area {country.area}</p>
      <h3>languages:</h3>
      <ul>{languages.map(language => <li key={language}>{language}</li>)}</ul>
      {country.flags?.png && <img className="flag" src={country.flags.png} alt={country.flags.alt || `Flag of ${country.name.common}`} />}
      {capital !== 'Unknown' && <Weather capital={capital} />}
    </section>
  )
}

export default Country
