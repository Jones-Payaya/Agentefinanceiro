import { useAuthStore } from '../../store/authStore'
import { Avatar } from '../ui/Avatar'

export function Topbar() {
  const { profile } = useAuthStore()
  const name = profile?.name ?? 'Usuário'

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'

  return (
    <header className="flex items-center justify-between px-4 py-3">
      <div>
        <p className="text-sm text-neutral">{greeting},</p>
        <h1 className="text-lg font-bold text-gray-900">{name}</h1>
      </div>
      <Avatar name={name} size="md" />
    </header>
  )
}
