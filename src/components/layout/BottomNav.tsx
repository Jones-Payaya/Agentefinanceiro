import { NavLink } from 'react-router-dom'
import { useUIStore } from '../../store/uiStore'

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2z" />
    </svg>
  )
}

function TransactionsIcon({ active }: { active: boolean }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  )
}

function ChatIcon({ active }: { active: boolean }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  )
}

function ChartIcon({ active }: { active: boolean }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function MoreIcon({ active }: { active: boolean }) {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01" />
    </svg>
  )
}

const leftItems = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/transactions', label: 'Transações', Icon: TransactionsIcon },
]

const rightItems = [
  { to: '/chat', label: 'Chat', Icon: ChatIcon },
  { to: '/analysis', label: 'Análises', Icon: ChartIcon },
  { to: '/more', label: 'Mais', Icon: MoreIcon },
]

export function BottomNav() {
  const openNewTransaction = useUIStore((s) => s.openNewTransaction)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
      <div className="relative flex items-end justify-center px-2 pb-[env(safe-area-inset-bottom)]">
        {/* Background bar */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 pb-[env(safe-area-inset-bottom)]" />

        <div className="relative flex w-full max-w-md items-end justify-around">
          {/* Left items */}
          {leftItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative z-10 flex flex-col items-center gap-0.5 pb-2 pt-2 ${
                  isActive ? 'text-brand-500' : 'text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.Icon active={isActive} />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-brand-500' : 'text-gray-400'}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          {/* Center + button */}
          <div className="relative z-10 flex flex-col items-center -mt-4 pb-2">
            <button
              onClick={openNewTransaction}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg transition-transform active:scale-90"
            >
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* Right items */}
          {rightItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative z-10 flex flex-col items-center gap-0.5 pb-2 pt-2 ${
                  isActive ? 'text-brand-500' : 'text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.Icon active={isActive} />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-brand-500' : 'text-gray-400'}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
