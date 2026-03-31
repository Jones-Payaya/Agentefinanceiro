import { useState, useRef, useEffect } from 'react'
import { useChatParser } from '../../hooks/useChatParser'
import type { ChatMessage } from '../../hooks/useChatParser'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import { fmtCurrency, fmtDate } from '../../utils/formatters'
import type { Category } from '../../types'

const QUICK_CHIPS = [
  { label: '💰 Salário', text: 'recebi salário' },
  { label: '🛒 Mercado', text: 'gastei no mercado' },
  { label: '⚡ Conta de luz', text: 'paguei conta de luz' },
  { label: '🚗 Uber', text: 'gastei no uber' },
  { label: '🍽️ Almoço', text: 'gastei no almoço' },
]

function ParsedCard({
  message,
  onConfirm,
  onCancel,
  loading,
}: {
  message: ChatMessage
  onConfirm: () => void
  onCancel: () => void
  loading: boolean
}) {
  const p = message.parsed!
  const cat = CATEGORY_CONFIG[p.category as Category]

  if (message.saved) {
    return (
      <Card padding="sm" className="border-income/30 bg-green-50">
        <p className="text-xs text-income font-medium">✅ Transação salva</p>
      </Card>
    )
  }

  if (message.saved === false && !message.parsed) {
    return null
  }

  const confidenceBadge = {
    high: { variant: 'success' as const, label: 'Alta confiança' },
    medium: { variant: 'warning' as const, label: 'Confiança média' },
    low: { variant: 'danger' as const, label: 'Baixa confiança' },
  }

  const conf = confidenceBadge[p.confidence]

  return (
    <Card padding="sm" className="border-brand-100">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">Confirme os dados:</span>
        <Badge variant={conf.variant}>{conf.label}</Badge>
      </div>

      <div className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Descrição</span>
          <span className="font-medium text-gray-800">{p.description}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Valor</span>
          <span className={`font-bold ${p.type === 'expense' ? 'text-expense' : 'text-income'}`}>
            {p.type === 'expense' ? '- ' : '+ '}{fmtCurrency(p.amount)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Tipo</span>
          <span className="text-gray-800">{p.type === 'expense' ? 'Despesa' : 'Receita'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Categoria</span>
          <span style={{ color: cat?.color }}>
            {cat?.emoji} {cat?.label ?? p.category}
          </span>
        </div>
        {p.source && (
          <div className="flex justify-between">
            <span className="text-gray-500">Fonte</span>
            <span className="text-gray-800">{p.source}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-500">Data</span>
          <span className="text-gray-800">{fmtDate(p.date)}</span>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={onConfirm} loading={loading} className="flex-1">
          Confirmar
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
      </div>
    </Card>
  )
}

export function ChatPage() {
  const { messages, loading, sendMessage, confirmTransaction, cancelTransaction } = useChatParser()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = input.trim()
    if (!text) return
    setInput('')
    sendMessage(text)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChip = (text: string) => {
    setInput(text)
  }

  return (
    <div className="flex h-[calc(100svh-64px)] flex-col">
      {/* Header */}
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <h1 className="text-lg font-bold text-gray-900">Chat</h1>
        <p className="text-xs text-neutral">Registre gastos e receitas por mensagem</p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-3">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-br-md bg-brand-500 px-4 py-2.5 text-sm text-white">
                    {msg.text}
                  </div>
                </div>
              )
            }

            if (msg.role === 'parsed') {
              return (
                <div key={msg.id} className="max-w-[85%]">
                  <ParsedCard
                    message={msg}
                    onConfirm={() => confirmTransaction(msg.id)}
                    onCancel={() => cancelTransaction(msg.id)}
                    loading={loading}
                  />
                </div>
              )
            }

            // bot
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm text-gray-700 shadow-sm whitespace-pre-line">
                  {msg.text}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick chips */}
      <div className="flex gap-2 overflow-x-auto px-4 py-2 no-scrollbar">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.label}
            onClick={() => handleChip(chip.text)}
            className="flex-shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-brand-50 hover:border-brand-200 active:bg-brand-100"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ex: gastei 45 no almoço..."
            className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
