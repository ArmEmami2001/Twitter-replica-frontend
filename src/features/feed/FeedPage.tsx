import { useInfiniteQuery } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuthStore } from '../../store/auth'
import { fetchFeed } from './api'
import { PostCard } from './PostCard'

export const FeedPage = () => {
  const user = useAuthStore((state) => state.user)

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam = 1 }) => fetchFeed(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
  })

  const posts =
    data?.pages.flatMap((page) => page.results) ?? []

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <Card className="border-brand/10 bg-brand/10">
          <h1 className="text-lg font-semibold text-brand">
            Welcome back{user ? `, ${user.first_name || user.username}` : ''}!
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Share your thoughts, follow people you admire, and join the conversation.
          </p>
        </Card>

        {isLoading && (
          <Card>
            <p className="text-sm text-slate-400">
              Loading your feed...
            </p>
          </Card>
        )}

        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}

        {hasNextPage && (
          <div className="flex justify-center">
            <Button
              variant="secondary"
              onClick={() => fetchNextPage()}
              loading={isFetchingNextPage}
            >
              Load more
              <ChevronDown size={16} />
            </Button>
          </div>
        )}

        {!isLoading && posts.length === 0 && (
          <Card>
            <h2 className="text-md font-semibold text-slate-100">
              Your timeline is quiet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Follow people or create your first post to start seeing updates here.
            </p>
          </Card>
        )}
      </div>
    </AppShell>
  )
}

