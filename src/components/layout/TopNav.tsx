import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, LogOut, MessageCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '../ui/Button'
import { Avatar } from '../ui/Avatar'
import { Input } from '../ui/Input'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../store/auth'
import { searchUsers } from '../../features/profile/api'
import type { AuthUser } from '../../types/api'

export const TopNav = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)
  const { user, logout, setUser } = useAuthStore()

  const { data: searchResults } = useQuery({
    queryKey: ['users', 'search', searchTerm],
    queryFn: () => searchUsers(searchTerm),
    enabled: searchTerm.trim().length >= 2,
  })

  const handleLogout = () => {
    logout()
    setUser(null)
    navigate('/login')
  }

  const handleSelectUser = (profile: AuthUser) => {
    setShowSearchResults(false)
    setSearchTerm('')
    navigate(`/profile/${profile.username}`)
  }

  return (
    <header className="sticky inset-x-0 top-0 z-40 border-b border-slate-800 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 py-3">
        <div
          className="flex cursor-pointer items-center gap-3"
          onClick={() => navigate('/')}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              navigate('/')
            }
          }}
          role="button"
          tabIndex={0}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/20 text-brand">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-brand">ChirpSphere</p>
            <p className="text-xs text-slate-400">Connect. Share. Chat.</p>
          </div>
        </div>

        <div className="relative hidden w-full max-w-md flex-1 md:block">
          <Input
            value={searchTerm}
            onFocus={() => setShowSearchResults(true)}
            onBlur={() => {
              setTimeout(() => setShowSearchResults(false), 150)
            }}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search people"
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />

          {showSearchResults && searchTerm.trim().length >= 2 && (
            <div className="absolute inset-x-0 top-[110%] max-h-72 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/95 p-2 shadow-card">
              {searchResults?.length ? (
                searchResults.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-slate-800/60"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectUser(profile)}
                  >
                    <Avatar
                      size="sm"
                      name={`${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim() || profile.username}
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{profile.username}</p>
                      <p className="text-xs text-slate-400">
                        {profile.first_name || profile.last_name
                          ? `${profile.first_name} ${profile.last_name}`
                          : 'View profile'}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="px-3 py-4 text-sm text-slate-400">No users found</p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div
              className="hidden cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 md:flex"
              onClick={() => navigate(`/profile/${user.username}`)}
              role="button"
              tabIndex={0}
            >
              <Avatar
                size="sm"
                name={`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.username}
              />
              <div>
                <p className="text-sm font-semibold text-slate-100">{user.username}</p>
                <p className="text-xs text-slate-400">View profile</p>
              </div>
            </div>
          )}
          <Button variant="ghost" className="hidden border border-slate-800 hover:bg-slate-800/70 md:inline-flex" onClick={handleLogout}>
            <LogOut size={16} />
            Log out
          </Button>
          <button
            type="button"
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 text-slate-200 hover:bg-slate-800/70 md:hidden',
            )}
            onClick={handleLogout}
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}

