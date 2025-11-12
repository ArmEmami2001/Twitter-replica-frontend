import { NavLink } from 'react-router-dom'
import { Home, UserCircle, Users, MessageCircle, Plus } from 'lucide-react'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../store/auth'

const navItems = [
  {
    to: '/',
    label: 'Home',
    icon: Home,
  },
  {
    to: '/explore',
    label: 'Explore',
    icon: Users,
    disabled: true,
  },
  {
    to: '/chat',
    label: 'Messages',
    icon: MessageCircle,
  },
]

export const Sidebar = ({
  onCreatePost,
}: {
  onCreatePost: () => void
}) => {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="flex h-full flex-col gap-6">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon, disabled }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-800/60',
                isActive ? 'bg-brand/20 text-brand' : 'text-slate-300',
                disabled && 'pointer-events-none opacity-50',
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        {user && (
          <NavLink
            to={`/profile/${user.username}`}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-800/60',
                isActive ? 'bg-brand/20 text-brand' : 'text-slate-300',
              )
            }
          >
            <UserCircle size={18} />
            Profile
          </NavLink>
        )}
      </nav>

      <Button className="w-full" onClick={onCreatePost}>
        <Plus size={18} />
        Create Post
      </Button>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-400 shadow-card">
        <p className="font-semibold text-slate-100">Tip</p>
        <p className="mt-2 text-xs leading-relaxed">
          Follow people to see their updates on your home feed and engage with the community.
        </p>
      </div>
    </div>
  )
}

