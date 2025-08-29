import { useEffect, useState, useRef } from 'react'

const API_URL = 'http://localhost:3000/bitcoin-info';

function formatNumber(num, digits = 2) {
  if (typeof num !== 'number') return '-';
  return num.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const intervalRef = useRef();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Erro ao buscar dados');
      const json = await res.json();
      setData(json);
      setLastUpdate(new Date());
    } catch (err) {
      setError('Erro ao buscar dados');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, 10000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const getVariationColor = (value) => {
    if (typeof value !== 'number') return '';
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const matrix = data ? [
    {
      label: 'Preço Atual',
      value: `$${formatNumber(Number(data.price))}`,
      color: 'text-foreground',
    },
    {
      label: 'Variação 24h %',
      value: `${formatNumber(Number(data['24h_price_change_percent']))}%`,
      color: getVariationColor(Number(data['24h_price_change_percent'])),
    },
    {
      label: 'Variação 24h USD',
      value: `$${formatNumber(Number(data['24h_price_change']))}`,
      color: getVariationColor(Number(data['24h_price_change'])),
    },
    {
      label: 'Máxima 24h',
      value: `$${formatNumber(Number(data['24h_high']))}`,
      color: 'text-foreground',
    },
    {
      label: 'Mínima 24h',
      value: `$${formatNumber(Number(data['24h_low']))}`,
      color: 'text-foreground',
    },
    {
      label: 'Volume 24h',
      value: formatNumber(Number(data['24h_volume']), 6),
      color: 'text-foreground',
    },
  ] : [];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-8">Painel Bitcoin</h1>

      <div className="w-full max-w-2xl flex flex-col items-center">
        <div className="w-full grid grid-cols-3 grid-rows-2 gap-6 bg-secondary/30 rounded-xl p-6 shadow-lg">
          {loading ? (
            <div className="col-span-3 row-span-2 flex items-center justify-center text-lg text-muted-foreground">Carregando...</div>
          ) : error ? (
            <div className="col-span-3 row-span-2 flex items-center justify-center text-lg text-red-500">{error}</div>
          ) : (
            matrix.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center justify-center">
                <span className="text-xs text-muted-foreground mb-1">{item.label}</span>
                <span className={`text-2xl md:text-3xl font-bold ${item.color}`}>{item.value}</span>
              </div>
            ))
          )}
        </div>

        <button
          className="mt-6 px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition"
          onClick={fetchData}
          disabled={loading}
        >
          Atualizar
        </button>

        <div className="mt-2 text-xs text-gray-400">
          {lastUpdate && !loading && !error && (
            <>Última atualização: {lastUpdate.toLocaleString('pt-BR')}</>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;