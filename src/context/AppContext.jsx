import { createContext, useContext, useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const AppContext = createContext()

const STORAGE_KEY = 'financas_casa'

const defaultData = {
  entradas: [],
  saidas: [],
  parcelas: [],
  recorrentes: [],
  pagos: [], // { id, tipo: 'saida'|'parcela', referenciaId, mes, ano }
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : defaultData
    return { ...defaultData, ...parsed }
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

  function marcarPago(tipo, referenciaId, mes, ano) {
    setData(prev => {
      const jaExiste = prev.pagos.find(p => p.tipo === tipo && p.referenciaId === referenciaId && p.mes === mes && p.ano === ano)
      if (jaExiste) return prev
      return { ...prev, pagos: [...prev.pagos, { id: uuidv4(), tipo, referenciaId, mes, ano }] }
    })
  }

  function desmarcarPago(tipo, referenciaId, mes, ano) {
    setData(prev => ({
      ...prev,
      pagos: prev.pagos.filter(p => !(p.tipo === tipo && p.referenciaId === referenciaId && p.mes === mes && p.ano === ano))
    }))
  }

  function isPago(tipo, referenciaId, mes, ano) {
    return data.pagos.some(p => p.tipo === tipo && p.referenciaId === referenciaId && p.mes === mes && p.ano === ano)
  }

  function getContasMes(mes, ano) {
    const mesAtualNum = ano * 12 + mes
    const saidas = data.saidas.filter(s => {
      const saidaInicioNum = s.ano * 12 + s.mes
      if (s.tipo === 'Fixo') return saidaInicioNum <= mesAtualNum
      return s.mes === mes && s.ano === ano
    })
    const parcelasMes = data.parcelas.filter(p => {
      const inicio = new Date(p.dataInicio + 'T00:00:00')
      const mesInicio = inicio.getMonth() + 1
      const anoInicio = inicio.getFullYear()
      const mesAtual = ano * 12 + mes
      const mesIni = anoInicio * 12 + mesInicio
      const mesFim = mesIni + p.totalParcelas - 1
      return mesAtual >= mesIni && mesAtual <= mesFim
    })

    const contas = [
      ...saidas.map(s => ({
        ...s,
        tipo: 'saida',
        referenciaId: s.id,
        valor: s.valor,
        pago: isPago('saida', s.id, mes, ano),
      })),
      ...parcelasMes.map(p => ({
        ...p,
        tipo: 'parcela',
        referenciaId: p.id,
        valor: p.valorParcela,
        diaVencimento: new Date(p.dataInicio + 'T00:00:00').getDate(),
        pago: isPago('parcela', p.id, mes, ano),
      })),
    ]

    contas.sort((a, b) => (a.diaVencimento || 0) - (b.diaVencimento || 0))
    return contas
  }

  function getResumoMes(mes, ano) {
    const entradasAvulsas = data.entradas.filter(e => e.mes === mes && e.ano === ano)
    const entradasRecorrentes = (data.recorrentes || []).map(r => ({ ...r, recorrente: true }))
    const entradas = [...entradasAvulsas, ...entradasRecorrentes]
    const mesAtualNum = ano * 12 + mes
    const saidas = data.saidas.filter(s => {
      const saidaInicioNum = s.ano * 12 + s.mes
      if (s.tipo === 'Fixo') return saidaInicioNum <= mesAtualNum
      return s.mes === mes && s.ano === ano
    })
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
      marcarPago, desmarcarPago, isPago,
      getContasMes, getResumoMes,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
