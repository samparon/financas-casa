import { useState } from 'react'
import { useApp } from '../context/AppContext'

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Dashboard() {
  const hoje = new Date()
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [ano, setAno] = useState(hoje.getFullYear())
  const { getResumoMes } = useApp()

  const { totalEntradas, totalSaidas, totalParcelas, saldo, parcelasMes } = getResumoMes(mes, ano)

  const anos = []
  for (let a = hoje.getFullYear() - 2; a <= hoje.getFullYear() + 1; a++) anos.push(a)

  const parcelasVencendoHoje = parcelasMes.filter(p => {
    const d = new Date(p.dataInicio + 'T00:00:00')
    return d.getDate() === hoje.getDate()
  })

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <select value={mes} onChange={e => setMes(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
          {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select value={ano} onChange={e => setAno(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
          {anos.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card label="Entradas" valor={totalEntradas} cor="text-emerald-600" bg="bg-emerald-50" />
        <Card label="Saídas Fixas/Variáveis" valor={totalSaidas} cor="text-red-500" bg="bg-red-50" />
        <Card label="Parcelas" valor={totalParcelas} cor="text-orange-500" bg="bg-orange-50" />
        <Card
          label="Saldo"
          valor={saldo}
          cor={saldo >= 0 ? 'text-emerald-700' : 'text-red-600'}
          bg={saldo >= 0 ? 'bg-emerald-100' : 'bg-red-100'}
        />
      </div>

      {parcelasVencendoHoje.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-6">
          <h2 className="font-semibold text-yellow-800 mb-2">⚠️ Parcelas com vencimento hoje</h2>
          <ul className="space-y-1">
            {parcelasVencendoHoje.map(p => (
              <li key={p.id} className="text-sm text-yellow-900 flex justify-between">
                <span>{p.descricao}</span>
                <span className="font-semibold">{fmt(p.valorParcela)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold text-slate-700 mb-3">Resumo — {MESES[mes - 1]} {ano}</h2>
        <div className="space-y-2 text-sm">
          <Row label="Total de entradas" valor={totalEntradas} cor="text-emerald-600" />
          <Row label="Total de saídas" valor={totalSaidas} cor="text-red-500" />
          <Row label="Total de parcelas" valor={totalParcelas} cor="text-orange-500" />
          <div className="border-t pt-2 mt-2">
            <Row label="Saldo do mês" valor={saldo} cor={saldo >= 0 ? 'text-emerald-700 font-bold' : 'text-red-600 font-bold'} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Card({ label, valor, cor, bg }) {
  return (
    <div className={`${bg} rounded-xl p-4 shadow-sm`}>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${cor}`}>{fmt(valor)}</p>
    </div>
  )
}

function Row({ label, valor, cor }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600">{label}</span>
      <span className={cor}>{fmt(valor)}</span>
    </div>
  )
}
