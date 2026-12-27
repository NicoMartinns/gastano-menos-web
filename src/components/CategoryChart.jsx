import { useState } from 'react'
import { netExpense, sumAmounts } from '../utils/transactionAmounts'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine
} from 'recharts'

const formatCurrency = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function CategoryTooltip({ active, payload, color }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs">
      <p className="text-white font-medium">{payload[0].payload.name}</p>
      <p style={{ color }}>{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export default function CategoryChart({ transactions, categories }) {
  const [view, setView] = useState('EXPENSE')
  const [selectedId, setSelectedId] = useState(null)

  const mainColor = view === 'EXPENSE' ? '#ef4444' : '#10b981'

  const parents = categories.filter(c => !c.ParentID && c.Type === view)
  const getChildren = (parentId) => categories.filter(c => c.ParentID === parentId)

  const getCategoryAndChildren = (parentId) => {
    const children = getChildren(parentId)
    return [parentId, ...children.map(c => c.ID)]
  }

  const chartData = parents.map(parent => {
    const ids = getCategoryAndChildren(parent.ID)
    const matching = transactions.filter(t => t.Type === view && ids.includes(t.CategoryID))
    const total = view === 'EXPENSE' ? netExpense(matching) : sumAmounts(matching, view)
    return { name: parent.Name, total, id: parent.ID, hasTransactions: matching.length > 0 }
  }).filter(d => d.hasTransactions)

  const selected = chartData.find(category => category.id === selectedId)

  const drillData = selected
    ? (() => {
        const children = getChildren(selected.id)
        if (children.length === 0) return []
        return [
          { ID: selected.id, Name: `${selected.name} (direto)` },
          ...children,
        ].map(child => {
          const matching = transactions.filter(t => t.Type === view && t.CategoryID === child.ID)
          const total = view === 'EXPENSE' ? netExpense(matching) : sumAmounts(matching, view)
          return { name: child.Name, total, hasTransactions: matching.length > 0 }
        }).filter(d => d.hasTransactions)
      })()
    : []

  const handleBarClick = (data) => {
    if (!data) return
    setSelectedId(selectedId === data.id ? null : data.id)
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-4">

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300">Totais líquidos por categoria</h3>
        <div className="flex rounded-lg overflow-hidden border border-gray-800">
          {[['EXPENSE', 'Despesas'], ['INCOME', 'Receitas']].map(([value, label]) => (
            <button key={value} onClick={() => { setView(value); setSelectedId(null) }}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                view === value ? 'bg-violet-600 text-white' : 'bg-gray-900 text-gray-400 hover:text-white'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === 'EXPENSE' && <p className="text-xs text-gray-400">Valores negativos indicam créditos superiores aos gastos.</p>}
      {chartData.length === 0 ? (
        <div className="py-8 text-center text-gray-500 text-sm">Nenhum dado para exibir</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} style={{ outline: 'none' }}>
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => {
                    if (v >= 1000) return `R$${(v / 1000).toFixed(1)}k`
                    return `R$${v}`
                }} />
              <ReferenceLine y={0} stroke="#6b7280" />
              <Tooltip content={<CategoryTooltip color={mainColor} />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="total" radius={[6, 6, 0, 0]} cursor="pointer"
                onClick={(data) => handleBarClick(data)}
                style={{ outline: 'none' }}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.total < 0 ? '#10b981' : mainColor}
                    opacity={selected && selected.id !== entry.id ? 0.3 : 1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {!selected && (
            <p className="text-xs text-gray-600 text-center">
              Clique em uma coluna para ver o detalhamento por subcategoria
            </p>
          )}

          {selected && (
            <div className="border-t border-gray-800 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-300">
                  {selected.name} — {formatCurrency(selected.total)}
                </p>
                <button onClick={() => setSelectedId(null)}
                  className="text-xs text-gray-500 hover:text-white transition-colors">
                  Fechar ×
                </button>
              </div>

              {drillData.length === 0 ? (
                <p className="text-xs text-gray-500">Sem subcategorias com lançamentos</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={drillData}>
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <ReferenceLine y={0} stroke="#6b7280" />
                    <Bar dataKey="total">
                      {drillData.map((entry, i) => (
                        <Cell key={i} fill={entry.total < 0 ? '#10b981' : mainColor} />
                      ))}
                    </Bar>
                    <Tooltip content={<CategoryTooltip color={mainColor} />} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}