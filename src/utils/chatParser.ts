import { format, subDays, startOfWeek, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Category, TransactionType, ParsedTransaction } from '../types'

const AMOUNT_REGEX = /R?\$?\s*(\d+(?:[.,]\d{1,2})?)/i

const EXPENSE_TRIGGERS = ['gastei', 'paguei', 'comprei', 'custou', 'saiu', 'foi', 'cobrou', 'pago', 'gasto', 'custa', 'compra']
const INCOME_TRIGGERS = ['recebi', 'entrou', 'ganhei', 'caiu', 'depositaram', 'pagaram', 'recebido', 'salário', 'salario', 'freela']

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  food: ['almoço', 'almoco', 'jantar', 'lanche', 'mercado', 'supermercado', 'restaurante',
    'ifood', 'hamburguer', 'pizza', 'café', 'cafe', 'padaria', 'feira', 'comida',
    'açaí', 'acai', 'sushi', 'delivery', 'uber eats', 'rappi', 'carne', 'frutas'],
  transport: ['gasolina', 'uber', '99', 'ônibus', 'onibus', 'combustível', 'combustivel',
    'estacionamento', 'pedágio', 'pedagio', 'metrô', 'metro', 'táxi', 'taxi',
    'passagem', 'moto', 'carro', 'etanol', 'álcool', 'alcool'],
  health: ['farmácia', 'farmacia', 'remédio', 'remedio', 'médico', 'medico', 'consulta',
    'academia', 'smart fit', 'plano de saúde', 'plano de saude', 'exame', 'dentista',
    'hospital', 'drogaria', 'gympass'],
  leisure: ['netflix', 'spotify', 'cinema', 'show', 'bar', 'balada', 'jogo',
    'steam', 'playstation', 'amazon prime', 'disney', 'hbo', 'cerveja',
    'festa', 'ingresso', 'passeio'],
  education: ['curso', 'faculdade', 'livro', 'escola', 'udemy', 'alura', 'mensalidade',
    'apostila', 'material escolar'],
  shopping: ['roupa', 'sapato', 'amazon', 'shopee', 'mercado livre', 'magazine',
    'americanas', 'renner', 'zara', 'smartphone', 'notebook', 'celular',
    'eletrônico', 'eletronico', 'presente'],
  utilities: ['luz', 'energia', 'água', 'agua', 'internet', 'telefone', 'gás', 'gas',
    'celular', 'claro', 'vivo', 'tim', 'oi', 'neoenergia', 'cagepa',
    'conta de luz', 'conta de água', 'conta de agua', 'boleto'],
  income: ['salário', 'salario', 'freela', 'freelance', 'pagamento', 'cliente',
    'pix recebido', 'rendimento', 'dividendo', 'aluguel recebido'],
  other: [],
}

const KNOWN_SOURCES: Record<string, Category> = {
  'ifood': 'food', 'rappi': 'food', 'uber eats': 'food',
  'uber': 'transport', '99': 'transport', '99pop': 'transport',
  'netflix': 'leisure', 'spotify': 'leisure', 'amazon prime': 'leisure',
  'disney': 'leisure', 'hbo': 'leisure',
  'smart fit': 'health', 'gympass': 'health',
  'amazon': 'shopping', 'shopee': 'shopping', 'mercado livre': 'shopping',
  'magazine luiza': 'shopping', 'magalu': 'shopping', 'americanas': 'shopping',
  'renner': 'shopping', 'zara': 'shopping',
  'alura': 'education', 'udemy': 'education',
}

function detectType(tokens: string[]): TransactionType | null {
  const text = tokens.join(' ')
  for (const trigger of INCOME_TRIGGERS) {
    if (text.includes(trigger)) return 'income'
  }
  for (const trigger of EXPENSE_TRIGGERS) {
    if (text.includes(trigger)) return 'expense'
  }
  return null
}

function extractAmount(text: string): number | null {
  const match = text.match(AMOUNT_REGEX)
  if (!match) return null
  return parseFloat(match[1].replace(',', '.'))
}

function detectSource(text: string): { source: string; category: Category } | null {
  const lower = text.toLowerCase()
  for (const [source, category] of Object.entries(KNOWN_SOURCES)) {
    if (lower.includes(source)) {
      return { source, category }
    }
  }
  return null
}

function detectCategory(tokens: string[]): Category | null {
  const text = tokens.join(' ')
  const scores: Partial<Record<Category, number>> = {}

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (text.includes(kw)) {
        scores[cat as Category] = (scores[cat as Category] ?? 0) + 1
      }
    }
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  return sorted.length > 0 ? (sorted[0][0] as Category) : null
}

function parseDate(text: string): string {
  const today = new Date()
  const lower = text.toLowerCase()

  if (lower.includes('hoje')) return format(today, 'yyyy-MM-dd')
  if (lower.includes('ontem')) return format(subDays(today, 1), 'yyyy-MM-dd')
  if (lower.includes('anteontem')) return format(subDays(today, 2), 'yyyy-MM-dd')

  const dayNames: Record<string, number> = {
    'domingo': 0, 'segunda': 1, 'terça': 2, 'terca': 2,
    'quarta': 3, 'quinta': 4, 'sexta': 5, 'sábado': 6, 'sabado': 6,
  }

  for (const [name, dayIndex] of Object.entries(dayNames)) {
    if (lower.includes(name)) {
      const weekStart = startOfWeek(today, { locale: ptBR })
      let target = addDays(weekStart, dayIndex)
      if (target > today) target = subDays(target, 7)
      return format(target, 'yyyy-MM-dd')
    }
  }

  const dayMatch = lower.match(/dia\s+(\d{1,2})/)
  if (dayMatch) {
    const day = parseInt(dayMatch[1])
    const month = today.getMonth()
    const year = today.getFullYear()
    const date = new Date(year, month, day)
    if (date > today) date.setMonth(date.getMonth() - 1)
    return format(date, 'yyyy-MM-dd')
  }

  return format(today, 'yyyy-MM-dd')
}

function buildDescription(text: string, amount: number | null): string {
  let desc = text
    .replace(AMOUNT_REGEX, '')
    .replace(/R?\$\s*/gi, '')

  for (const trigger of [...EXPENSE_TRIGGERS, ...INCOME_TRIGGERS]) {
    desc = desc.replace(new RegExp(`\\b${trigger}\\b`, 'gi'), '')
  }

  const dateWords = ['hoje', 'ontem', 'anteontem', 'segunda', 'terça', 'terca',
    'quarta', 'quinta', 'sexta', 'sábado', 'sabado', 'domingo']
  for (const w of dateWords) {
    desc = desc.replace(new RegExp(`\\b${w}\\b`, 'gi'), '')
  }
  desc = desc.replace(/\bdia\s+\d{1,2}\b/gi, '')

  desc = desc
    .replace(/\b(no|na|de|do|em|com|pra|para|um|uma|uns|umas|o|a|os|as)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!desc && amount) {
    desc = 'Transação'
  }

  return desc.charAt(0).toUpperCase() + desc.slice(1)
}

export function parseMessage(text: string): ParsedTransaction | null {
  const lower = text.toLowerCase().trim()
  const tokens = lower.split(/\s+/)

  const amount = extractAmount(text)
  if (!amount) return null

  const detectedType = detectType(tokens)
  const sourceInfo = detectSource(lower)
  const keywordCategory = detectCategory(tokens)

  const type: TransactionType = detectedType
    ?? (sourceInfo ? 'expense' : 'expense')

  const category: Category =
    sourceInfo?.category
    ?? keywordCategory
    ?? (type === 'income' ? 'income' : 'other')

  const date = parseDate(lower)
  const description = buildDescription(text, amount)

  let confidence: 'high' | 'medium' | 'low'
  if (detectedType && (sourceInfo || keywordCategory)) {
    confidence = 'high'
  } else if (detectedType || keywordCategory) {
    confidence = 'medium'
  } else {
    confidence = 'low'
  }

  return {
    description,
    amount,
    type,
    category,
    source: sourceInfo?.source,
    date,
    confidence,
  }
}
