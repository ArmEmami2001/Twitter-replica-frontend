import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, MessageCircle, Pencil, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { useAuthStore } from '../../store/auth'
import type { Post } from '../../types/api'
import { dayjs } from '../../lib/dayjs'
import { likePost, unlikePost, deletePost, updatePost } from './api'

interface PostCardProps {
  post: Post
}

export const PostCard = ({ post }: PostCardProps) => {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [isEditing, setIsEditing] = useState(false)
  const [content, setContent] = useState(post.content)

  const isOwnPost = user?.id === post.author.id

  const likeMutation = useMutation({
    mutationFn: () => (post.is_liked ? unlikePost(post.id) : likePost(post.id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: () => updatePost(post.id, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      setIsEditing(false)
    },
  })

  const authorDisplay = useMemo(() => {
    const fullName = `${post.author.first_name ?? ''} ${post.author.last_name ?? ''}`.trim()
    return fullName.length > 0 ? fullName : post.author.username
  }, [post.author.first_name, post.author.last_name, post.author.username])

  return (
    <Card className="group">
      <div className="flex gap-4">
        <Avatar name={authorDisplay} />
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-slate-100">{authorDisplay}</span>
                <span className="text-slate-500">@{post.author.username}</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-500">{dayjs(post.created_at).fromNow()}</span>
              </div>
            </div>
            {isOwnPost && !isEditing && (
              <div className="flex gap-2 opacity-0 transition group-hover:opacity-100">
                <button
                  type='button'
                  className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                  onClick={() => setIsEditing(true)}
                  aria-label="Edit post"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type='button'
                  className="rounded-lg border border-rose-600/40 p-2 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  onClick={() => deleteMutation.mutate()}
                  aria-label="Delete post"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
          <div className="mt-3 text-sm leading-relaxed text-slate-100">
            {isEditing ? (
              <div className="flex flex-col gap-3">
                <Textarea
                  value={content}
                  onChange={(event) => {
                    if (event.target.value.length <= 280) {
                      setContent(event.target.value)
                    }
                  }}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => {
                    setIsEditing(false)
                    setContent(post.content)
                  }}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => updateMutation.mutate()}
                    loading={updateMutation.isPending}
                    disabled={content.trim().length === 0 || content === post.content}
                  >
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <p>{post.content}</p>
            )}
          </div>
          {!isEditing && (
            <div className="mt-4 flex items-center gap-6 text-sm text-slate-400">
              <button
                type="button"
                className={`flex items-center gap-2 rounded-xl px-3 py-1 transition ${
                  post.is_liked ? 'bg-rose-500/20 text-rose-400' : 'hover:bg-slate-800/60'
                }`}
                onClick={() => likeMutation.mutate()}
              >
                <Heart
                  size={16}
                  className={post.is_liked ? 'fill-current text-rose-400' : undefined}
                />
                {post.likes_count}
              </button>
              <div className="flex items-center gap-2 rounded-xl px-3 py-1 text-slate-500">
                <MessageCircle size={16} />
                0
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

