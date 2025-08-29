import { useEffect, useMemo, useState } from 'react'

function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await fetch('http://localhost:3000/bitcoin-info')
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Erro ao buscar dados')
      }
      const json = await res.json()
      setData(json)
      setLastUpdated(new Date())
    } catch (e) {
      setError(e?.message || 'Erro inesperado')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const id = setInterval(fetchData, 10000)
    return () => clearInterval(id)
  }, [])

  const isPositive = useMemo(() => {
    if (!data) return null
    const pct = Number(data['24h_price_change_percent'])
    if (Number.isNaN(pct)) return null
    return pct >= 0
  }, [data])

  const formatUSD = (v) => {
    const num = Number(v)
    if (Number.isNaN(num)) return '-'
    return num.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
  }

  const formatPct = (v) => {
    const num = Number(v)
    if (Number.isNaN(num)) return '-'
    return `${num.toFixed(3)}%`
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6">Painel Bitcoin</h1>

        <div className="mb-2">
          <button
            onClick={fetchData}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>
        {lastUpdated && (
          <div className="mb-4 text-sm text-gray-500">Última atualização: {lastUpdated.toLocaleString()}</div>
        )}

        {error && (
          <div className="mb-4 text-sm text-red-500">{error}</div>
        )}

        {/* Grid 2x3 */}
  <div className="grid grid-cols-2 gap-4">
          {/* Row 1 */}
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Preço atual</div>
            <div className="text-2xl font-semibold">{data ? formatUSD(data.price) : '—'}</div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Variação 24h %</div>
            <div className={`text-2xl font-semibold ${isPositive == null ? '' : isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {data ? formatPct(data['24h_price_change_percent']) : '—'}
            </div>
          </div>

          {/* Row 2 */}
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Variação 24h USD</div>
            <div className={`text-2xl font-semibold ${isPositive == null ? '' : isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {data ? formatUSD(data['24h_price_change']) : '—'}
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Máxima 24h</div>
            <div className="text-2xl font-semibold">{data ? formatUSD(data['24h_high']) : '—'}</div>
          </div>

          {/* Row 3 */}
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Mínima 24h</div>
            <div className="text-2xl font-semibold">{data ? formatUSD(data['24h_low']) : '—'}</div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground">Volume 24h</div>
            <div className="text-2xl font-semibold">{data ? Number(data['24h_volume']).toLocaleString('en-US') : '—'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App