import { useState } from 'react'
import { useApp } from '../context/AppContext'

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const DIAS_SEMANA = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Dashboard() {
  const hoje = new Date()
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [ano, setAno] = useState(hoje.getFullYear())
  const { getResumoMes, getContasMes, marcarPago, desmarcarPago } = useApp()

  const { totalEntradas, totalSaidas, totalParcelas, saldo } = getResumoMes(mes, ano)
  const contas = getContasMes(mes, ano)

  const anos = []
  for (let a = hoje.getFullYear() - 2; a <= hoje.getFullYear() + 1; a++) anos.push(a)

  const pagas = contas.filter(c => c.pago)
  const pendentes = contas.filter(c => !c.pago)
  const totalPago = pagas.reduce((acc, c) => acc + c.valor, 0)
  const totalPendente = pendentes.reduce((acc, c) => acc + c.valor, 0)

  function togglePago(conta) {
    if (conta.pago) {
      desmarcarPago(conta.tipo, conta.referenciaId, mes, ano)
    } else {
      marcarPago(conta.tipo, conta.referenciaId, mes, ano)
    }
  }

  const diaHoje = hoje.getDate()
  const contasVencendoHoje = pendentes.filter(c => c.diaVencimento === diaHoje)
  const contasVencidas = pendentes.filter(c => c.diaVencimento && c.diaVencimento < diaHoje && mes === hoje.getMonth() + 1 && ano === hoje.getFullYear())

  return (
    <div className="max-w-5xl mx-auto p-4">

      {/* Cabeçalho com data */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {DIAS_SEMANA[hoje.getDay()]}, {hoje.getDate()} de {MESES[hoje.getMonth()]} de {hoje.getFullYear()}
          </p>
        </div>
        <div className="flex gap-2">
          <select value={mes} onChange={e => setMes(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
            {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={ano} onChange={e => setAno(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card label="Entradas" valor={totalEntradas} cor="text-emerald-600" bg="bg-emerald-50" />
        <Card label="Saídas" valor={totalSaidas} cor="text-red-500" bg="bg-red-50" />
        <Card label="Parcelas" valor={totalParcelas} cor="text-orange-500" bg="bg-orange-50" />
        <Card label="Saldo" valor={saldo} cor={saldo >= 0 ? 'text-emerald-700' : 'text-red-600'} bg={saldo >= 0 ? 'bg-emerald-100' : 'bg-red-100'} />
      </div>

      {/* Alertas */}
      {contasVencendoHoje.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-4">
          <p className="font-semibold text-yellow-800 mb-1">⚠️ Vence hoje</p>
          <div className="space-y-1">
            {contasVencendoHoje.map(c => (
              <div key={c.id} className="flex justify-between text-sm text-yellow-900">
                <span>{c.descricao}</span>
                <span className="font-semibold">{fmt(c.valor)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {contasVencidas.length > 0 && (
        <div className="bg-red-50 border border-red-300 rounded-xl p-4 mb-4">
          <p className="font-semibold text-red-700 mb-1">🔴 Em atraso</p>
          <div className="space-y-1">
            {contasVencidas.map(c => (
              <div key={c.id} className="flex justify-between text-sm text-red-800">
                <span>{c.descricao} <span className="text-xs text-red-400">(dia {c.diaVencimento})</span></span>
                <span className="font-semibold">{fmt(c.valor)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lista de contas */}
      <div className="bg-white rounded-xl shadow overflow-hidden mb-6">
        <div className="px-4 py-3 border-b flex justify-between items-center">
          <h2 className="font-semibold text-slate-700">Contas do mês — {MESES[mes - 1]} {ano}</h2>
          <div className="text-xs text-slate-500">
            <span className="text-emerald-600 font-medium">{fmt(totalPago)} pago</span>
            <span className="mx-2">·</span>
            <span className="text-red-500 font-medium">{fmt(totalPendente)} pendente</span>
          </div>
        </div>

        {contas.length === 0 ? (
          <p className="text-center text-slate-400 py-8 text-sm">
            Nenhuma conta cadastrada para este mês.<br />
            <span className="text-xs">Adicione em Saídas ou Parcelas.</span>
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs">
              <tr>
                <th className="text-left px-4 py-2">Conta</th>
                <th className="text-left px-4 py-2 hidden md:table-cell">Categoria</th>
                <th className="text-center px-4 py-2">Vencimento</th>
                <th className="text-right px-4 py-2">Valor</th>
                <th className="text-center px-4 py-2">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {contas.map(c => (
                <tr key={`${c.tipo}-${c.id}`} className={`border-t transition-colors ${c.pago ? 'bg-slate-50 opacity-60' : 'hover:bg-slate-50'}`}>
                  <td className="px-4 py-3">
                    <p className={`font-medium ${c.pago ? 'line-through text-slate-400' : 'text-slate-800'}`}>{c.descricao}</p>
                    <p className="text-xs text-slate-400">{c.tipo === 'parcela' ? 'Parcela' : c.tipo === 'saida' ? c.tipo_label || 'Saída' : ''}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{c.categoria}</td>
                  <td className="px-4 py-3 text-center">
                    {c.diaVencimento
                      ? <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          c.pago ? 'bg-slate-100 text-slate-400' :
                          c.diaVencimento < diaHoje && mes === hoje.getMonth() + 1 && ano === hoje.getFullYear() ? 'bg-red-100 text-red-600' :
                          c.diaVencimento === diaHoje && mes === hoje.getMonth() + 1 && ano === hoje.getFullYear() ? 'bg-yellow-100 text-yellow-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>dia {c.diaVencimento}</span>
                      : <span className="text-slate-300 text-xs">—</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-red-500">{fmt(c.valor)}</td>
                  <td className="px-4 py-3 text-center">
                    {c.pago
                      ? <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Pago</span>
                      : <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Pendente</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => togglePago(c)}
                      className={`text-xs px-3 py-1.5 rounded font-medium transition-colors ${
                        c.pago
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                    >
                      {c.pago ? 'Desfazer' : 'Pagar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Resumo */}
      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold text-slate-700 mb-3">Resumo financeiro</h2>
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
