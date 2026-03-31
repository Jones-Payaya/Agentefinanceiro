import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './services/supabase'
import { useAuthStore } from './store/authStore'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import { LoginPage } from './pages/Auth/LoginPage'
import { SignupPage } from './pages/Auth/SignupPage'
import { DashboardPage } from './pages/Dashboard/DashboardPage'
import { ChatPage } from './pages/Chat/ChatPage'
import { TransactionsPage } from './pages/Transactions/TransactionsPage'
import { InstallmentsPage } from './pages/Installments/InstallmentsPage'
import { MorePage } from './pages/More/MorePage'
import { BoletosPage } from './pages/Boletos/BoletosPage'
import { AnalysisPage } from './pages/Analysis/AnalysisPage'
import { BudgetPage } from './pages/Budget/BudgetPage'

function App() {
  const { setSession, session, loading } = useAuthStore()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => subscription.unsubscribe()
  }, [setSession])

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/auth"
          element={session ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route
          path="/auth/signup"
          element={session ? <Navigate to="/" replace /> : <SignupPage />}
        />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/installments" element={<InstallmentsPage />} />
          <Route path="/boletos" element={<BoletosPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/more" element={<MorePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
