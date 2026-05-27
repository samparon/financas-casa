import { useState } from 'react'
import { useApp } from '../context/AppContext'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
const MESES_FULL = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const CATEGORIAS = ['Cartão de crédito', 'Financiamento', 'Empréstimo', 'Compra parcelada', 'Outros']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const hoje = new Date()
const vazio = {
  descricao: '',
  categoria: 'Compra parcelada',
  valorTotal: '',
  totalParcelas: '',
  dataInicio: `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-01`,
  observacoes: '',
}

function parcelaAtual(p) {
  const inicio = new Date(p.dataInicio + 'T00:00:00')
  const mesInicio = inicio.getMonth() + 1
  const anoInicio = inicio.getFullYear()
  const agora = new Date()
  const mesAtual = agora.getMonth() + 1
  const anoAtual = agora.getFullYear()
  const diff = (anoAtual - anoInicio) * 12 + (mesAtual - mesInicio) + 1
  return Math.min(Math.max(diff, 1), p.totalParcelas)
}

function parcelasRestantes(p) {
  return p.totalParcelas - parcelaAtual(p) + 1
}

export default function Parcelas() {
  const { data, salvarParcela, excluirParcela } = useApp()
  const [form, setForm] = useState(vazio)
  const [editando, setEditando] = useState(false)

  function set(field, val) {
    setForm(prev => {
      const next = { ...prev, [field]: val }
      return next
    })
  }

  function salvar() {
    if (!form.descricao || !form.valorTotal || !form.totalParcelas) return
    const valorTotal = parseFloat(form.valorTotal)
    const totalParcelas = parseInt(form.totalParcelas)
    salvarParcela({ ...form, valorTotal, totalParcelas, valorParcela: valorTotal / totalParcelas })
    setForm(vazio)
    setEditando(false)
  }

  function editar(p) {
    setForm({ ...p, valorTotal: String(p.valorTotal), totalParcelas: String(p.totalParcelas) })
    setEditando(true)
  }

  function cancelar() {
    setForm(vazio)
    setEditando(false)
  }

  const ativas = data.parcelas.filter(p => parcelasRestantes(p) > 0)
  const concluidas = data.parcelas.filter(p => parcelasRestantes(p) <= 0)

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Parcelas e Dívidas</h1>

      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <h2 className="font-semibold text-slate-700 mb-3">{editando ? 'Editar parcela' : 'Nova parcela'}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <input className="border rounded px-3 py-2 text-sm col-span-2" placeholder="Descrição *" value={form.descricao} onChange={e => set('descricao', e.target.value)} />
          <select className="border rounded px-3 py-2 text-sm" value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="number" className="border rounded px-3 py-2 text-sm" placeholder="Valor total *" value={form.valorTotal} onChange={e => set('valorTotal', e.target.value)} />
          <input type="number" className="border rounded px-3 py-2 text-sm" placeholder="Nº de parcelas *" value={form.totalParcelas} onChange={e => set('totalParcelas', e.target.value)} />
          <div>
            <label className="text-xs text-slate-500">Início das parcelas</label>
            <input type="date" className="border rounded px-3 py-2 text-sm w-full mt-0.5" value={form.dataInicio} onChange={e => set('dataInicio', e.target.value)} />
          </div>
          {form.valorTotal && form.totalParcelas && (
            <div className="col-span-2 md:col-span-3 text-sm text-slate-500">
              Valor de cada parcela: <strong className="text-orange-600">{fmt(parseFloat(form.valorTotal) / parseInt(form.totalParcelas) || 0)}</strong>
            </div>
          )}
          <input className="border rounded px-3 py-2 text-sm col-span-2 md:col-span-3" placeholder="Observações" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={salvar} className="bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600">Salvar</button>
          {editando && <button onClick={cancelar} className="border px-4 py-2 rounded text-sm hover:bg-slate-50">Cancelar</button>}
        </div>
      </div>

      <h2 className="font-semibold text-slate-700 mb-3">Em andamento ({ativas.length})</h2>
      {ativas.length === 0 && (
        <p className="text-center text-slate-400 py-6 text-sm bg-white rounded-xl shadow mb-4">Nenhuma parcela ativa.</p>
      )}
      <div className="space-y-3 mb-6">
        {ativas.map(p => {
          const atual = parcelaAtual(p)
          const restantes = parcelasRestantes(p)
          const pct = Math.round((atual / p.totalParcelas) * 100)
          return (
            <div key={p.id} className="bg-white rounded-xl shadow p-4">
              <div className="flex justify-between items-start mb-1">
                <div>
                  <p className="font-medium text-slate-800">{p.descricao}</p>
                  <p className="text-xs text-slate-400">{p.categoria}</p>
                </div>
                <div className="text-right">
                  <p className="text-orange-600 font-bold">{fmt(p.valorParcela)}/mês</p>
                  <p className="text-xs text-slate-400">Total: {fmt(p.valorTotal)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-slate-100 rounded-full h-2">
                  <div className="bg-orange-400 h-2 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap">{atual}/{p.totalParcelas} — {restantes} restante{restantes > 1 ? 's' : ''}</span>
              </div>
              <div className="flex gap-2 mt-2 justify-end">
                <button onClick={() => editar(p)} className="text-blue-500 hover:underline text-xs">Editar</button>
                <button onClick={() => excluirParcela(p.id)} className="text-red-500 hover:underline text-xs">Excluir</button>
              </div>
            </div>
          )
        })}
      </div>

      {concluidas.length > 0 && (
        <>
          <h2 className="font-semibold text-slate-400 mb-2 text-sm">Concluídas ({concluidas.length})</h2>
          <div className="space-y-2">
            {concluidas.map(p => (
              <div key={p.id} className="bg-slate-50 rounded-lg px-4 py-2 flex justify-between items-center text-sm text-slate-400">
                <span>{p.descricao}</span>
                <div className="flex items-center gap-3">
                  <span>{fmt(p.valorTotal)} quitado</span>
                  <button onClick={() => excluirParcela(p.id)} className="text-red-400 hover:underline text-xs">Excluir</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
