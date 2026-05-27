import { useState } from 'react'
import { useApp } from '../context/AppContext'

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

const CATEGORIAS = ['Moradia', 'Alimentação', 'Saúde', 'Transporte', 'Educação', 'Lazer', 'Vestuário', 'Contas fixas', 'Outros']
const TIPOS = ['Fixo', 'Variável']

function fmt(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const vazio = { descricao: '', categoria: 'Contas fixas', tipo: 'Fixo', valor: '', diaVencimento: '', mes: new Date().getMonth() + 1, ano: new Date().getFullYear(), observacoes: '' }

export default function Saidas() {
  const { data, salvarSaida, excluirSaida } = useApp()
  const [form, setForm] = useState(vazio)
  const [editando, setEditando] = useState(false)
  const [filtroMes, setFiltroMes] = useState(new Date().getMonth() + 1)
  const [filtroAno, setFiltroAno] = useState(new Date().getFullYear())

  const hoje = new Date()
  const anos = []
  for (let a = hoje.getFullYear() - 2; a <= hoje.getFullYear() + 1; a++) anos.push(a)

  const saidas = data.saidas.filter(s => s.mes === filtroMes && s.ano === filtroAno)
  const total = saidas.reduce((acc, s) => acc + s.valor, 0)

  function set(field, val) {
    setForm(prev => ({ ...prev, [field]: val }))
  }

  function salvar() {
    if (!form.descricao || !form.valor) return
    salvarSaida({ ...form, valor: parseFloat(form.valor), mes: Number(form.mes), ano: Number(form.ano) })
    setForm(vazio)
    setEditando(false)
  }

  function editar(s) {
    setForm({ ...s, valor: String(s.valor) })
    setEditando(true)
  }

  function cancelar() {
    setForm(vazio)
    setEditando(false)
  }

  const fixas = saidas.filter(s => s.tipo === 'Fixo')
  const variaveis = saidas.filter(s => s.tipo === 'Variável')

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Saídas</h1>

      <div className="bg-white rounded-xl shadow p-4 mb-6">
        <h2 className="font-semibold text-slate-700 mb-3">{editando ? 'Editar saída' : 'Nova saída'}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <input className="border rounded px-3 py-2 text-sm col-span-2 md:col-span-1" placeholder="Descrição *" value={form.descricao} onChange={e => set('descricao', e.target.value)} />
          <select className="border rounded px-3 py-2 text-sm" value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="border rounded px-3 py-2 text-sm" value={form.tipo} onChange={e => set('tipo', e.target.value)}>
            {TIPOS.map(t => <option key={t}>{t}</option>)}
          </select>
          <input type="number" className="border rounded px-3 py-2 text-sm" placeholder="Valor *" value={form.valor} onChange={e => set('valor', e.target.value)} />
          <input type="number" min="1" max="31" className="border rounded px-3 py-2 text-sm" placeholder="Dia vencimento (ex: 10)" value={form.diaVencimento} onChange={e => set('diaVencimento', e.target.value)} />
          <select className="border rounded px-3 py-2 text-sm" value={form.mes} onChange={e => set('mes', e.target.value)}>
            {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="border rounded px-3 py-2 text-sm" value={form.ano} onChange={e => set('ano', e.target.value)}>
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <input className="border rounded px-3 py-2 text-sm col-span-2 md:col-span-3" placeholder="Observações" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={salvar} className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600">Salvar</button>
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
        <span className="ml-auto text-sm font-semibold text-red-600">Total: {fmt(total)}</span>
      </div>

      {[{ label: 'Fixas', lista: fixas }, { label: 'Variáveis', lista: variaveis }].map(({ label, lista }) => (
        lista.length > 0 && (
          <div key={label} className="bg-white rounded-xl shadow overflow-hidden mb-4">
            <div className="px-4 py-2 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wide">{label}</div>
            <table className="w-full text-sm">
              <tbody>
                {lista.map(s => (
                  <tr key={s.id} className="border-t hover:bg-slate-50">
                    <td className="px-4 py-2">{s.descricao}</td>
                    <td className="px-4 py-2 text-slate-400 text-xs">{s.categoria}</td>
                    <td className="px-4 py-2 text-right text-red-500 font-medium">{fmt(s.valor)}</td>
                    <td className="px-4 py-2 text-right space-x-2">
                      <button onClick={() => editar(s)} className="text-blue-500 hover:underline text-xs">Editar</button>
                      <button onClick={() => excluirSaida(s.id)} className="text-red-500 hover:underline text-xs">Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ))}

      {saidas.length === 0 && (
        <p className="text-center text-slate-400 py-8 text-sm bg-white rounded-xl shadow">Nenhuma saída neste mês.</p>
      )}
    </div>
  )
}
