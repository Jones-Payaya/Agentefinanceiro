import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/ui/Card'
import { Avatar } from '../../components/ui/Avatar'

const menuItems = [
  { to: '/installments', emoji: '🧾', label: 'Parcelas', desc: 'Compras parceladas' },
  { to: '/boletos', emoji: '📄', label: 'Boletos', desc: 'Contas e boletos' },
  { to: '/budget', emoji: '🎯', label: 'Orçamentos', desc: 'Limites por categoria' },
]

export function MorePage() {
  const navigate = useNavigate()
  const { profile, signOut } = useAuthStore()
  const name = profile?.name ?? 'Usuário'

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-4">
      {/* Profile card */}
      <Card className="flex items-center gap-3">
        <Avatar name={name} size="lg" />
        <div>
          <p className="text-base font-bold text-gray-900">{name}</p>
          <p className="text-xs text-neutral">Plano {profile?.plan === 'pro' ? 'Pro' : 'Gratuito'}</p>
        </div>
      </Card>

      {/* Menu items */}
      <div className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <Card
            key={item.to}
            padding="sm"
            className="flex cursor-pointer items-center gap-3 active:bg-gray-50"
            onClick={() => navigate(item.to)}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-xl">
              {item.emoji}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{item.label}</p>
              <p className="text-[11px] text-neutral">{item.desc}</p>
            </div>
            <svg className="h-4 w-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Card>
        ))}
      </div>

      {/* Sign out */}
      <button
        onClick={signOut}
        className="mt-4 w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-expense transition hover:bg-red-50"
      >
        Sair da conta
      </button>
    </div>
  )
}
