import { useEffect, useState } from 'react'


function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [btcPrice, setBtcPrice] = useState(null)
  const [btcLoading, setBtcLoading] = useState(true)
  const [btcError, setBtcError] = useState(null)

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const response = await fetch('http://localhost:3000/health')
        if (response.ok) {
          setApiStatus('online')
        } else {
          setApiStatus('offline')
        }
      } catch (error) {
        setApiStatus('offline')
      }
    }

    checkApiStatus()
    const interval = setInterval(checkApiStatus, 5000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let interval
    const fetchBtcPrice = async () => {
      setBtcLoading(true)
      setBtcError(null)
      try {
        const response = await fetch('http://localhost:3000/bitcoin-price')
        if (!response.ok) throw new Error('Erro ao buscar preço do bitcoin')
        const data = await response.json()
  setBtcPrice(data.price)
      } catch (err) {
        setBtcError('Erro ao buscar preço do bitcoin')
      } finally {
        setBtcLoading(false)
      }
    }
    fetchBtcPrice()
    interval = setInterval(fetchBtcPrice, 5000)
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = () => {
    switch (apiStatus) {
      case 'online':
        return 'bg-green-500'
      case 'offline':
        return 'bg-red-500'
      case 'checking':
        return 'bg-yellow-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative">
      <div className="absolute top-8 right-8 bg-white/80 rounded-xl shadow-lg px-6 py-4 flex flex-col items-center min-w-[220px]">
        <span className="text-gray-700 font-semibold text-lg mb-1">Preço do Bitcoin</span>
        {btcLoading ? (
          <span className="text-gray-500">Carregando...</span>
        ) : btcError ? (
          <span className="text-red-500">{btcError}</span>
        ) : (
          <span className="text-2xl font-bold text-yellow-600">${btcPrice?.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        )}
      </div>
      <h1 className="text-6xl font-bold text-foreground">
        IA para Devs
      </h1>
      
      <div className="absolute bottom-8 flex items-center gap-2 px-4 py-2 bg-secondary/50 rounded-full backdrop-blur-sm">
        <div className={`w-3 h-3 rounded-full ${getStatusColor()} animate-pulse`}></div>
        <span className="text-sm text-muted-foreground font-medium">API Status</span>
      </div>
    </div>
  )
}

export default App