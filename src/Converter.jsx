
import { useState } from 'react';

function Converter() {
    const OPENCAGE_API_KEY = import.meta.env.VITE_REACT_API_OPENCAGE_API_KEY;
    const OPENWEATHER_API_KEY = import.meta.env.VITE_REACT_API_OPENWEATHER_API_KEY;

    const [coordenadas, setCoordenadas] = useState(null);
    const [cidade, setCidade] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [cidadePesquisada, setCidadePesquisada] = useState('');
    const [dadosDoTempo, setDadosDoTempo] = useState(null);

    const handleBusca = async () => {
        if (cidade.trim() === "") {
            alert("Por favor, digite o nome de uma cidade.");
            return;
        }
        setLoading(true);
        setError(null);
        setCoordenadas(null);
        setCidadePesquisada(cidade);
        setDadosDoTempo(null);

    try {
      
      const geoApiUrl = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(cidade)}&key=${OPENCAGE_API_KEY}&language=pt-br`;
      
      const geoResponse = await fetch(geoApiUrl);
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("Cidade não encontrada. Verifique o nome e tente novamente.");
      }

      const { lat, lng } = geoData.results[0].geometry;

      
      const weatherApiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=pt_br`;

      const weatherResponse = await fetch(weatherApiUrl);
      const weatherData = await weatherResponse.json();

      if (weatherResponse.status !== 200) {
        throw new Error(weatherData.message || "Não foi possível buscar os dados do tempo.");
      }
      

      setDadosDoTempo(weatherData);

    } catch (err) {
      setError(err.message);
      console.error("Ocorreu um erro: ", err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleBusca();
    }
  };
    return (
        <div className="converter">
            <h1>Consulte o Clima da sua Cidade</h1>

            <div>
                <input
                    type="text"
                    placeholder="Digite o nome da cidade"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={loading}
                />

                <button className="converterButton" onClick={handleBusca}>
                    Buscar
                </button>
            </div>

      {/* --- ÁREA DE RESULTADOS --- */}
      <div>
        {loading && <p>Buscando...</p>}
        
        {error && <p style={{ color: 'red' }}><strong>Erro:</strong> {error}</p>}
        
        {/* Renderiza o card do tempo apenas se 'dadosDoTempo' tiver informações */}
        {dadosDoTempo && !loading && (
          <div className='dadosTempo'>
            <h2>{dadosDoTempo.name}, {dadosDoTempo.sys.country}</h2>
            <div className='image'>
              <img 
                src={`http://openweathermap.org/img/wn/${dadosDoTempo.weather[0].icon}@2x.png`} 
                alt={dadosDoTempo.weather[0].description}
              />
              <p>
                {Math.round(dadosDoTempo.main.temp)}°C
              </p>
            </div>
            <p className='description'>
              {dadosDoTempo.weather[0].description}
            </p>
            <div className='description2'>
              <p><strong>Sensação:</strong> {Math.round(dadosDoTempo.main.feels_like)}°C</p>
              <p><strong>Umidade:</strong> {dadosDoTempo.main.humidity}%</p>
              <p><strong>Vento:</strong> {dadosDoTempo.wind.speed} m/s</p>
            </div>
          </div>
        )}
      </div>
    </div>
    );
}

export default Converter;