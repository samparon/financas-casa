import { useApp } from '../context/AppContext'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Relatorio() {
  const { getResumoMes } = useApp()
  const ano = new Date().getFullYear()

  const meses = MESES.map((label, i) => {
    const r = getResumoMes(i + 1, ano)
    return { label, ...r }
  })

  const maxEntrada = Math.max(...meses.map(m => m.totalEntradas), 1)

  const porCategoria = {}
  const { data } = useApp()
  data.saidas.filter(s => s.ano === ano).forEach(s => {
    porCategoria[s.categoria] = (porCategoria[s.categoria] || 0) + s.valor
  })
  const cats = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])
  const maxCat = Math.max(...cats.map(c => c[1]), 1)

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Relatório {ano}</h1>

      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <h2 className="font-semibold text-slate-700 mb-4">Fluxo mensal</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-center">
            <thead>
              <tr className="text-slate-500">
                <th className="text-left px-2 py-1">Mês</th>
                <th className="px-2 py-1 text-emerald-600">Entradas</th>
                <th className="px-2 py-1 text-red-500">Saídas</th>
                <th className="px-2 py-1 text-orange-500">Parcelas</th>
                <th className="px-2 py-1">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {meses.map((m, i) => (
                <tr key={i} className="border-t hover:bg-slate-50">
                  <td className="text-left px-2 py-2 font-medium text-slate-700">{m.label}</td>
                  <td className="px-2 py-2 text-emerald-600">{fmt(m.totalEntradas)}</td>
                  <td className="px-2 py-2 text-red-500">{fmt(m.totalSaidas)}</td>
                  <td className="px-2 py-2 text-orange-500">{fmt(m.totalParcelas)}</td>
                  <td className={`px-2 py-2 font-semibold ${m.saldo >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{fmt(m.saldo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <h2 className="font-semibold text-slate-700 mb-4">Gráfico de entradas — {ano}</h2>
        <div className="flex items-end gap-2 h-40">
          {meses.map((m, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-emerald-400 rounded-t"
                style={{ height: `${Math.round((m.totalEntradas / maxEntrada) * 100)}%`, minHeight: m.totalEntradas > 0 ? '4px' : '0' }}
              />
              <span className="text-xs text-slate-500">{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {cats.length > 0 && (
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold text-slate-700 mb-4">Saídas por categoria — {ano}</h2>
          <div className="space-y-2">
            {cats.map(([cat, val]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-sm text-slate-600 w-32 shrink-0">{cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-3">
                  <div className="bg-red-400 h-3 rounded-full" style={{ width: `${Math.round((val / maxCat) * 100)}%` }} />
                </div>
                <span className="text-sm font-medium text-red-500 w-24 text-right">{fmt(val)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
