import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { ToastContainer } from '../ui/Toast'
import { useUIStore } from '../../store/uiStore'
import { NewTransactionModal } from '../../pages/Dashboard/NewTransactionModal'

export function AppLayout() {
  const { newTransactionOpen, closeNewTransaction } = useUIStore()

  return (
    <div className="min-h-svh bg-gray-50 pt-[env(safe-area-inset-top)] pb-20 md:pb-0">
      <ToastContainer />
      <main className="mx-auto max-w-lg">
        <Outlet />
      </main>
      <BottomNav />
      <NewTransactionModal
        open={newTransactionOpen}
        onClose={closeNewTransaction}
        onSaved={closeNewTransaction}
      />
    </div>
  )
}
