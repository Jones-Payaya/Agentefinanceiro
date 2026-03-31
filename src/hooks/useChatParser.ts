import { useState, useCallback } from 'react'
import { parseMessage } from '../utils/chatParser'
import { createTransaction } from '../services/transactions'
import { toast } from '../components/ui/Toast'
import type { ParsedTransaction } from '../types'

export type ChatMessageRole = 'bot' | 'user' | 'parsed'

export interface ChatMessage {
  id: number
  role: ChatMessageRole
  text: string
  parsed?: ParsedTransaction
  saved?: boolean
}

let nextId = 1

export function useChatParser() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nextId++,
      role: 'bot',
      text: 'Olá! O que você gastou hoje? 💬\nEx: "gastei 45 no almoço" ou "recebi 800 de freela"',
    },
  ])
  const [loading, setLoading] = useState(false)

  const sendMessage = useCallback((text: string) => {
    const userMsg: ChatMessage = { id: nextId++, role: 'user', text }
    setMessages((prev) => [...prev, userMsg])

    const parsed = parseMessage(text)

    if (parsed) {
      const parsedMsg: ChatMessage = {
        id: nextId++,
        role: 'parsed',
        text: 'Entendi! Confirme os dados:',
        parsed,
      }
      setMessages((prev) => [...prev, parsedMsg])
    } else {
      const errorMsg: ChatMessage = {
        id: nextId++,
        role: 'bot',
        text: 'Não consegui entender. Tente algo como:\n"gastei 30 no uber" ou "recebi 1500 de salário"',
      }
      setMessages((prev) => [...prev, errorMsg])
    }
  }, [])

  const confirmTransaction = useCallback(async (messageId: number) => {
    const msg = messages.find((m) => m.id === messageId)
    if (!msg?.parsed) return

    setLoading(true)
    try {
      await createTransaction({
        description: msg.parsed.description,
        amount: msg.parsed.amount,
        type: msg.parsed.type,
        category: msg.parsed.category,
        source: msg.parsed.source,
        date: msg.parsed.date,
        created_via: 'chat',
      })

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, saved: true } : m
        )
      )

      const successMsg: ChatMessage = {
        id: nextId++,
        role: 'bot',
        text: '✅ Salvo! O que mais você registrou?',
      }
      setMessages((prev) => [...prev, successMsg])
      toast('Transação registrada!', 'success')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao salvar', 'error')
    } finally {
      setLoading(false)
    }
  }, [messages])

  const cancelTransaction = useCallback((messageId: number) => {
    const cancelMsg: ChatMessage = {
      id: nextId++,
      role: 'bot',
      text: 'Ok, descartado. Me diga outro gasto ou recebimento.',
    }
    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === messageId ? { ...m, saved: false, parsed: undefined } : m
      ),
      cancelMsg,
    ])
  }, [])

  return {
    messages,
    loading,
    sendMessage,
    confirmTransaction,
    cancelTransaction,
  }
}
