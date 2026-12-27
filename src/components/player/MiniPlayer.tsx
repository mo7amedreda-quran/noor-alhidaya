import { Link } from 'react-router-dom'
import { Loader2, Pause, Play, X } from 'lucide-react'
import { pause, resume, stop, usePlayer } from '@/lib/player'
import { localizeDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'

/**
 * مشغّل صغير ثابت أسفل الشاشة: يفضل ظاهر على كل الصفحات طول ما فيه مصدر،
 * فالصوت ما بيختفيش مع التنقّل.
 */
export function MiniPlayer() {
  const player = usePlayer()
  const track = player.track
  if (!track) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      role="region"
      aria-label="المشغّل الصوتي"
    >
      <div className="mx-auto flex max-w-[1160px] items-center gap-3 px-4 py-2.5 sm:px-8">
        <button
          type="button"
          onClick={() => (player.playing ? pause() : resume())}
          aria-label={player.playing ? 'إيقاف مؤقت' : 'تشغيل'}
          className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          {player.buffering && !player.playing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : player.playing ? (
            <Pause className="size-4" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] text-foreground">
            {localizeDigits(track.title)}
            {track.ayah ? <span className="text-muted-foreground"> · الآية</span> : null}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {player.error
              ? player.error
              : player.sleepRemaining > 0
                ? `يتوقف بعد ${Math.floor(player.sleepRemaining / 60)}:${(player.sleepRemaining % 60)
                    .toString()
                    .padStart(2, '0')}`
                : localizeDigits(track.subtitle ?? (track.kind === 'radio' ? 'بث مباشر' : 'تلاوة'))}
          </p>
        </div>

        <Link
          to={track.href}
          className={cn(
            'focus-quiet hidden shrink-0 rounded-full border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground sm:inline-flex',
          )}
        >
          افتح
        </Link>

        <button
          type="button"
          onClick={stop}
          aria-label="إغلاق المشغّل"
          className="focus-quiet inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
