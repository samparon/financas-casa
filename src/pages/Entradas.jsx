import { useState } from 'react'
import { useApp } from '../context/AppContext'

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const CATEGORIAS = ['Salário', 'Freelance', 'Chácaras', 'Aluguel recebido', 'Investimento', 'Outros']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const vazio = { descricao: '', categoria: 'Salário', valor: '', mes: new Date().getMonth() + 1, ano: new Date().getFullYear(), observacoes: '' }
const vazioRec = { descricao: '', categoria: 'Chácaras', valor: '' }

export default function Entradas() {
  const { data, salvarEntrada, excluirEntrada, salvarRecorrente, excluirRecorrente } = useApp()
  const [form, setForm] = useState(vazio)
  const [editando, setEditando] = useState(false)
  const [filtroMes, setFiltroMes] = useState(new Date().getMonth() + 1)
  const [filtroAno, setFiltroAno] = useState(new Date().getFullYear())
  const [formRec, setFormRec] = useState(vazioRec)
  const [editandoRec, setEditandoRec] = useState(false)

  const hoje = new Date()
  const anos = []
  for (let a = hoje.getFullYear() - 2; a <= hoje.getFullYear() + 1; a++) anos.push(a)

  const entradas = data.entradas.filter(e => e.mes === filtroMes && e.ano === filtroAno)
  const recorrentes = data.recorrentes || []
  const total = entradas.reduce((acc, e) => acc + e.valor, 0) + recorrentes.reduce((acc, r) => acc + r.valor, 0)

  function set(field, val) { setForm(prev => ({ ...prev, [field]: val })) }
  function setRec(field, val) { setFormRec(prev => ({ ...prev, [field]: val })) }

  function salvar() {
    if (!form.descricao || !form.valor) return
    salvarEntrada({ ...form, valor: parseFloat(form.valor), mes: Number(form.mes), ano: Number(form.ano) })
    setForm(vazio)
    setEditando(false)
  }

  function salvarRec() {
    if (!formRec.descricao || !formRec.valor) return
    salvarRecorrente({ ...formRec, valor: parseFloat(formRec.valor) })
    setFormRec(vazioRec)
    setEditandoRec(false)
  }

  function editar(e) {
    setForm({ ...e, valor: String(e.valor) })
    setEditando(true)
  }

  function editarRec(r) {
    setFormRec({ ...r, valor: String(r.valor) })
    setEditandoRec(true)
  }

  function cancelar() { setForm(vazio); setEditando(false) }
  function cancelarRec() { setFormRec(vazioRec); setEditandoRec(false) }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Entradas</h1>

      {/* Recorrentes */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
        <h2 className="font-semibold text-emerald-800 mb-1">Entradas recorrentes (todo mês)</h2>
        <p className="text-xs text-emerald-600 mb-3">Cadastre uma vez e aparece automaticamente em todos os meses — ideal para salário e receita das chácaras.</p>

        {recorrentes.length > 0 && (
          <div className="mb-3 space-y-1">
            {recorrentes.map(r => (
              <div key={r.id} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 text-sm">
                <div>
                  <span className="font-medium text-slate-800">{r.descricao}</span>
                  <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 rounded px-1">{r.categoria}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-emerald-700">{fmt(r.valor)}/mês</span>
                  <button onClick={() => editarRec(r)} className="text-blue-500 hover:underline text-xs">Editar</button>
                  <button onClick={() => excluirRecorrente(r.id)} className="text-red-500 hover:underline text-xs">Excluir</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <input
            className="border rounded px-3 py-2 text-sm"
            placeholder="Descrição (ex: Chácaras)"
            value={formRec.descricao}
            onChange={e => setRec('descricao', e.target.value)}
          />
          <select className="border rounded px-3 py-2 text-sm" value={formRec.categoria} onChange={e => setRec('categoria', e.target.value)}>
            {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
          </select>
          <input
            type="number"
            className="border rounded px-3 py-2 text-sm"
            placeholder="Valor mensal"
            value={formRec.valor}
            onChange={e => setRec('valor', e.target.value)}
          />
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={salvarRec} className="bg-emerald-600 text-white px-4 py-2 rounded text-sm hover:bg-emerald-700">
            {editandoRec ? 'Atualizar' : 'Adicionar recorrente'}
          </button>
          {editandoRec && <button onClick={cancelarRec} className="border px-4 py-2 rounded text-sm hover:bg-slate-50">Cancelar</button>}
        </div>
      </div>

      {/* Avulsas */}
      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <h2 className="font-semibold text-slate-700 mb-3">{editando ? 'Editar entrada' : 'Nova entrada avulsa'}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <input className="border rounded px-3 py-2 text-sm col-span-2 md:col-span-1" placeholder="Descrição *" value={form.descricao} onChange={e => set('descricao', e.target.value)} />
          <select className="border rounded px-3 py-2 text-sm" value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="number" className="border rounded px-3 py-2 text-sm" placeholder="Valor *" value={form.valor} onChange={e => set('valor', e.target.value)} />
          <select className="border rounded px-3 py-2 text-sm" value={form.mes} onChange={e => set('mes', e.target.value)}>
            {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="border rounded px-3 py-2 text-sm" value={form.ano} onChange={e => set('ano', e.target.value)}>
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <input className="border rounded px-3 py-2 text-sm col-span-2 md:col-span-3" placeholder="Observações" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={salvar} className="bg-emerald-600 text-white px-4 py-2 rounded text-sm hover:bg-emerald-700">Salvar</button>
          {editando && <button onClick={cancelar} className="border px-4 py-2 rounded text-sm hover:bg-slate-50">Cancelar</button>}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <select value={filtroMes} onChange={e => setFiltroMes(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
          {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select value={filtroAno} onChange={e => setFiltroAno(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
          {anos.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <span className="ml-auto text-sm font-semibold text-emerald-700">Total do mês: {fmt(total)}</span>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {recorrentes.length === 0 && entradas.length === 0 ? (
          <p className="text-center text-slate-400 py-8 text-sm">Nenhuma entrada neste mês.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2">Descrição</th>
                <th className="text-left px-4 py-2">Categoria</th>
                <th className="text-right px-4 py-2">Valor</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {recorrentes.map(r => (
                <tr key={r.id} className="border-t bg-emerald-50/40">
                  <td className="px-4 py-2">
                    {r.descricao}
                    <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 rounded px-1">recorrente</span>
                  </td>
                  <td className="px-4 py-2 text-slate-500">{r.categoria}</td>
                  <td className="px-4 py-2 text-right text-emerald-600 font-medium">{fmt(r.valor)}</td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => editarRec(r)} className="text-blue-500 hover:underline text-xs mr-2">Editar</button>
                  </td>
                </tr>
              ))}
              {entradas.map(e => (
                <tr key={e.id} className="border-t hover:bg-slate-50">
                  <td className="px-4 py-2">{e.descricao}</td>
                  <td className="px-4 py-2 text-slate-500">{e.categoria}</td>
                  <td className="px-4 py-2 text-right text-emerald-600 font-medium">{fmt(e.valor)}</td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <button onClick={() => editar(e)} className="text-blue-500 hover:underline text-xs">Editar</button>
                    <button onClick={() => excluirEntrada(e.id)} className="text-red-500 hover:underline text-xs">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
