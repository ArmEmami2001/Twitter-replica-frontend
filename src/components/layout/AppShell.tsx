import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { PostComposer } from '../../features/feed/PostComposer'
import { Card } from '../ui/Card'

const RightPanel = () => (
  <div className="flex flex-col gap-4">
    <Card padding="sm">
      <h2 className="text-sm font-semibold text-slate-100">Who to follow</h2>
      <p className="mt-2 text-xs text-slate-400">
        Explore profiles via the search bar to grow your network.
      </p>
    </Card>
    <Card padding="sm">
      <h2 className="text-sm font-semibold text-slate-100">Need help?</h2>
      <p className="mt-2 text-xs text-slate-400">
        Head to the README to learn more about API endpoints and capabilities.
      </p>
    </Card>
  </div>
)

export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [isComposerOpen, setIsComposerOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100">
      <TopNav />
      <div className="mx-auto flex w-full max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-64 lg:block">
          <Sidebar onCreatePost={() => setIsComposerOpen(true)} />
        </aside>
        <main className="min-h-[calc(100vh-160px)] flex-1">{children}</main>
        <aside className="hidden w-80 xl:block">
          <RightPanel />
        </aside>
      </div>
      <PostComposer open={isComposerOpen} onClose={() => setIsComposerOpen(false)} />
    </div>
  )
}

