import { createContext, useContext, useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const AppContext = createContext()

const STORAGE_KEY = 'financas_casa'

const defaultData = {
  entradas: [],
  saidas: [],
  parcelas: [],
  recorrentes: [],
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : defaultData
  } catch {
    return defaultData
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  function salvarEntrada(entrada) {
    setData(prev => {
      if (entrada.id) {
        return { ...prev, entradas: prev.entradas.map(e => e.id === entrada.id ? entrada : e) }
      }
      return { ...prev, entradas: [...prev.entradas, { ...entrada, id: uuidv4() }] }
    })
  }

  function excluirEntrada(id) {
    setData(prev => ({ ...prev, entradas: prev.entradas.filter(e => e.id !== id) }))
  }

  function salvarSaida(saida) {
    setData(prev => {
      if (saida.id) {
        return { ...prev, saidas: prev.saidas.map(s => s.id === saida.id ? saida : s) }
      }
      return { ...prev, saidas: [...prev.saidas, { ...saida, id: uuidv4() }] }
    })
  }

  function excluirSaida(id) {
    setData(prev => ({ ...prev, saidas: prev.saidas.filter(s => s.id !== id) }))
  }

  function salvarParcela(parcela) {
    setData(prev => {
      if (parcela.id) {
        return { ...prev, parcelas: prev.parcelas.map(p => p.id === parcela.id ? parcela : p) }
      }
      return { ...prev, parcelas: [...prev.parcelas, { ...parcela, id: uuidv4() }] }
    })
  }

  function excluirParcela(id) {
    setData(prev => ({ ...prev, parcelas: prev.parcelas.filter(p => p.id !== id) }))
  }

  function salvarRecorrente(rec) {
    setData(prev => {
      if (rec.id) {
        return { ...prev, recorrentes: prev.recorrentes.map(r => r.id === rec.id ? rec : r) }
      }
      return { ...prev, recorrentes: [...(prev.recorrentes || []), { ...rec, id: uuidv4() }] }
    })
  }

  function excluirRecorrente(id) {
    setData(prev => ({ ...prev, recorrentes: prev.recorrentes.filter(r => r.id !== id) }))
  }

  function getResumoMes(mes, ano) {
    const entradasAvulsas = data.entradas.filter(e => e.mes === mes && e.ano === ano)
    const entradasRecorrentes = (data.recorrentes || []).map(r => ({ ...r, recorrente: true }))
    const entradas = [...entradasAvulsas, ...entradasRecorrentes]
    const saidas = data.saidas.filter(s => s.mes === mes && s.ano === ano)
    const parcelasMes = data.parcelas.filter(p => {
      const inicio = new Date(p.dataInicio + 'T00:00:00')
      const mesInicio = inicio.getMonth() + 1
      const anoInicio = inicio.getFullYear()
      const mesAtual = ano * 12 + mes
      const mesIni = anoInicio * 12 + mesInicio
      const mesFim = mesIni + p.totalParcelas - 1
      return mesAtual >= mesIni && mesAtual <= mesFim
    })

    const totalEntradas = entradas.reduce((acc, e) => acc + (e.valor || 0), 0)
    const totalSaidas = saidas.reduce((acc, s) => acc + s.valor, 0)
    const totalParcelas = parcelasMes.reduce((acc, p) => acc + p.valorParcela, 0)
    const saldo = totalEntradas - totalSaidas - totalParcelas

    return { entradas, entradasAvulsas, entradasRecorrentes, saidas, parcelasMes, totalEntradas, totalSaidas, totalParcelas, saldo }
  }

  return (
    <AppContext.Provider value={{
      data,
      salvarEntrada, excluirEntrada,
      salvarSaida, excluirSaida,
      salvarParcela, excluirParcela,
      salvarRecorrente, excluirRecorrente,
      getResumoMes,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
