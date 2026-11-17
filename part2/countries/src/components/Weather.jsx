import { useEffect, useState } from 'react'
import axios from 'axios'

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(null)
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY

  useEffect(() => {
    if (!apiKey || !capital) return
    axios.get('https://api.openweathermap.org/data/2.5/weather', { params: { q: capital, units: 'metric', appid: apiKey } })
      .then(response => setWeather(response.data))
      .catch(() => setError('Weather information is currently unavailable.'))
  }, [capital, apiKey])

  if (!apiKey) return <p>Weather information requires VITE_WEATHER_API_KEY. See .env.example.</p>
  if (error) return <p className="error">{error}</p>
  if (!weather) return <p>Loading weather…</p>

  const icon = weather.weather?.[0]?.icon
  return (
    <section>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      {icon && <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={weather.weather[0].description} />}
      <p>wind {weather.wind.speed} m/s</p>
    </section>
  )
}

export default Weather
