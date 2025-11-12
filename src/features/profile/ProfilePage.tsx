import { useMemo } from 'react'
import { useMutation, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { Users, UserPlus, UserMinus, CalendarDays } from 'lucide-react'
import { AppShell } from '../../components/layout/AppShell'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { dayjs } from '../../lib/dayjs'
import { useAuthStore } from '../../store/auth'
import { fetchProfile, followUser, unfollowUser } from './api'
import { PostCard } from '../feed/PostCard'
import { fetchUserPosts } from '../feed/api'

export const ProfilePage = () => {
  const params = useParams<{ username?: string }>()
  const queryClient = useQueryClient()
  const authUser = useAuthStore((state) => state.user)

  const username = params.username ?? 'me'
  const normalizedUsername = username === authUser?.username ? 'me' : username

  const {
    data: profile,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['profile', normalizedUsername],
    queryFn: () => fetchProfile(normalizedUsername),
    staleTime: 60_000,
  })

  const isOwnProfile = profile?.id === authUser?.id

  const {
    data: postsData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['posts', profile?.id],
    queryFn: ({ pageParam = 1 }) => fetchUserPosts(profile?.id ?? 0, pageParam),
    enabled: Boolean(profile?.id),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
  })

  const followMutation = useMutation({
    mutationFn: () => {
      if (!profile) return Promise.resolve()
      if (profile.is_following) {
        return unfollowUser(profile.id)
      }
      return followUser(profile.id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', normalizedUsername] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const posts =
    postsData?.pages.flatMap((page) => page.results) ?? []

  const memberSince = useMemo(() => {
    if (!profile?.date_joined) return ''
    return dayjs(profile.date_joined).format('MMMM YYYY')
  }, [profile?.date_joined])

  return (
    <AppShell>
      {isLoading && (
        <Card>
          <p className="text-sm text-slate-400">Loading profile...</p>
        </Card>
      )}
      {isError && (
        <Card>
          <p className="text-sm text-rose-400">
            {error instanceof Error ? error.message : 'Unable to load profile'}
          </p>
        </Card>
      )}
      {profile && (
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <Avatar
                  size="lg"
                  name={`${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim() || profile.username}
                />
                <div>
                  <h1 className="text-xl font-semibold text-slate-100">
                    {profile.first_name || profile.last_name
                      ? `${profile.first_name} ${profile.last_name}`
                      : profile.username}
                  </h1>
                  <p className="text-sm text-slate-400">@{profile.username}</p>
                  {memberSince && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Joined {memberSince}
                    </p>
                  )}
                </div>
              </div>
              {!isOwnProfile && (
                <Button
                  variant={profile.is_following ? 'secondary' : 'primary'}
                  onClick={() => followMutation.mutate()}
                  loading={followMutation.isPending}
                >
                  {profile.is_following ? (
                    <>
                      <UserMinus size={16} />
                      Unfollow
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      Follow
                    </>
                  )}
                </Button>
              )}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center text-sm text-slate-300">
              <div>
                <p className="text-base font-semibold text-slate-100">{profile.posts_count ?? 0}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">Posts</p>
              </div>
              <div>
                <p className="text-base font-semibold text-slate-100">{profile.followers_count ?? 0}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">Followers</p>
              </div>
              <div>
                <p className="text-base font-semibold text-slate-100">{profile.following_count ?? 0}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">Following</p>
              </div>
            </div>
          </Card>

          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Users size={16} />
            Posts by {profile.username}
          </div>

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
              </Button>
            </div>
          )}

          {!posts.length && (
            <Card>
              <p className="text-sm text-slate-400">
                {isOwnProfile
                  ? 'You have not posted yet. Share your first thought!'
                  : 'This user has not posted anything yet.'}
              </p>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  )
}

