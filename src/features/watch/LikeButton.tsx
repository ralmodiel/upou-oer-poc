import { useEffect, useState } from 'react'
import { ThumbUpIcon } from '../../components/icons'
import Button from '../../components/ui/Button'
import {
  getRating,
  hasYtToken,
  rate,
  useYtConnected,
  ytLikeEnabled,
  type Rating,
} from '../../lib/ytLike'
import type { Video } from '../../types'
import './watch.css'

/**
 * Like on YouTube, opt-in (see lib/ytLike.ts). Not signed in, the press signs in first and then
 * likes (a video already liked is shown liked, never unliked by the sign-in press). Once a token is
 * held, the current rating is read on arrival. Renders nothing when the feature is off.
 */
export default function LikeButton({ video }: { video: Video }) {
  // Keyed: each video has its own state, and a late answer never lands on the next video.
  return ytLikeEnabled ? <Like key={video.youtubeId} id={video.youtubeId} /> : null
}

// What a failed press says. Closing or refusing Google's window is an answer, not a failure.
const FAILURES: Record<string, string> = {
  popup_closed: '',
  access_denied: '',
  popup_failed_to_open: 'The sign-in window was blocked. Press Like again.',
}

function Like({ id }: { id: string }) {
  const [rating, setRating] = useState<Rating | null>(null)
  const [failure, setFailure] = useState('')
  const [pending, setPending] = useState(false)
  const connected = useYtConnected()
  // Disconnected in the Privacy panel: what the account likes is no longer ours to show.
  if (!connected && rating) setRating(null)

  useEffect(() => {
    if (!hasYtToken()) return
    let live = true
    getRating(id).then(
      (r) => live && setRating((now) => now ?? r), // a press since then knows better
      () => undefined, // the button still works; a press reports any failure
    )
    return () => {
      live = false
    }
  }, [id])

  const press = async () => {
    setPending(true)
    setFailure('')
    try {
      if (rating === 'like') {
        await rate(id, 'none')
        setRating('none')
      } else {
        const signedIn = hasYtToken()
        const current = signedIn ? 'none' : await getRating(id)
        if (current !== 'like') await rate(id, 'like')
        setRating('like')
      }
    } catch (e) {
      setFailure(FAILURES[(e as Error).message] ?? 'Couldn’t reach YouTube')
    } finally {
      setPending(false)
    }
  }

  const liked = rating === 'like'
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        aria-pressed={liked}
        aria-busy={pending || undefined}
        aria-label={liked ? 'Liked on YouTube (press to remove)' : 'Like on YouTube'}
        aria-disabled={pending || undefined}
        onClick={() => {
          if (!pending) void press()
        }}
        icon={<ThumbUpIcon />}
        className="watch-save aria-disabled:cursor-wait aria-disabled:opacity-60"
      >
        {liked ? 'Liked' : 'Like'}
      </Button>
      {/* Last in the row: beside its button it pushed Share down a line on a phone. */}
      <span role="status" className="order-last text-sm font-medium text-ink-2">
        {failure}
      </span>
    </>
  )
}
