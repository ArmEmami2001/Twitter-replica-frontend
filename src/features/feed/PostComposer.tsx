import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { Textarea } from '../../components/ui/Textarea'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { useAuthStore } from '../../store/auth'
import { createPost } from './api'

interface PostComposerProps {
  open: boolean
  onClose: () => void
}

export const PostComposer = ({ open, onClose }: PostComposerProps) => {
  const [content, setContent] = useState('')
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  const mutation = useMutation({
    mutationFn: () => createPost({ content }),
    onSuccess: () => {
      setContent('')
      onClose()
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })

  useEffect(() => {
    if (!open) {
      setContent('')
    }
  }, [open])

  if (!open) {
    return null
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur transition">
      <div className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-card">
        <div className="mb-4 flex items-start gap-3">
          {user && (
            <Avatar
              size="md"
              name={`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.username}
            />
          )}
          <div className="flex-1">
            <Textarea
              value={content}
              onChange={(event) => {
                if (event.target.value.length <= 280) {
                  setContent(event.target.value)
                }
              }}
              placeholder="What's happening?"
            />
            <div className="mt-1 flex justify-end text-xs text-slate-500">
              {content.length}/280
            </div>
          </div>
          <button
            type="button"
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => mutation.mutate()}
            disabled={content.trim().length === 0}
            loading={mutation.isPending}
          >
            Share
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

