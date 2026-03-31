import { create } from 'zustand'

interface UIState {
  selectedMonth: number
  selectedYear: number
  sidebarOpen: boolean
  newTransactionOpen: boolean
  setMonth: (month: number, year: number) => void
  nextMonth: () => void
  prevMonth: () => void
  toggleSidebar: () => void
  openNewTransaction: () => void
  closeNewTransaction: () => void
}

const now = new Date()

export const useUIStore = create<UIState>((set, get) => ({
  selectedMonth: now.getMonth() + 1,
  selectedYear: now.getFullYear(),
  sidebarOpen: false,
  newTransactionOpen: false,

  setMonth: (month, year) => set({ selectedMonth: month, selectedYear: year }),

  nextMonth: () => {
    const { selectedMonth, selectedYear } = get()
    if (selectedMonth === 12) {
      set({ selectedMonth: 1, selectedYear: selectedYear + 1 })
    } else {
      set({ selectedMonth: selectedMonth + 1 })
    }
  },

  prevMonth: () => {
    const { selectedMonth, selectedYear } = get()
    if (selectedMonth === 1) {
      set({ selectedMonth: 12, selectedYear: selectedYear - 1 })
    } else {
      set({ selectedMonth: selectedMonth - 1 })
    }
  },

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openNewTransaction: () => set({ newTransactionOpen: true }),
  closeNewTransaction: () => set({ newTransactionOpen: false }),
}))
