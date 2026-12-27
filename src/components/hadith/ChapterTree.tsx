import { useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import type { HadithTreeNode } from '@/data/hadith'
import { toArabicDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'

function containsNode(node: HadithTreeNode, id: string | null): boolean {
  if (!id) return false
  if (node.id === id) return true
  return node.children.some((child) => containsNode(child, id))
}

function Node({
  node,
  depth,
  active,
  onSelect,
}: {
  node: HadithTreeNode
  depth: number
  active: string | null
  onSelect: (id: string) => void
}) {
  const hasChildren = node.children.length > 0
  const holdsActive = containsNode(node, active)
  const [open, setOpen] = useState(holdsActive)

  useEffect(() => {
    if (holdsActive) setOpen(true)
  }, [holdsActive])

  return (
    <li>
      <div className="flex items-center gap-0.5">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? `طيّ ${node.title}` : `فتح ${node.title}`}
            className="focus-quiet inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
          >
            {open ? <ChevronDown className="size-3.5" aria-hidden /> : <ChevronLeft className="size-3.5" aria-hidden />}
          </button>
        ) : (
          <span className="size-8 shrink-0" aria-hidden />
        )}
        <button
          type="button"
          onClick={() => onSelect(node.id)}
          aria-current={active === node.id ? 'true' : undefined}
          className={cn(
            'focus-quiet flex min-h-10 flex-1 items-center justify-between gap-2 rounded-md px-2 text-start text-[13px]',
            active === node.id
              ? 'bg-primary-soft/60 text-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
          )}
          style={{ paddingInlineStart: depth ? `${Math.min(depth, 4) * 6}px` : undefined }}
        >
          <span className="truncate">{node.title}</span>
          <span className="shrink-0 tabular-nums text-[11px] opacity-70">{toArabicDigits(node.count)}</span>
        </button>
      </div>
      {hasChildren && open ? (
        <ul className="mt-0.5 flex flex-col gap-0.5 border-s border-border/50 ps-1">
          {node.children.map((child) => (
            <Node key={child.id} node={child} depth={depth + 1} active={active} onSelect={onSelect} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

/** شجرة أبواب الأحاديث كما وردت في المصدر: ٧ أقسام ← أبواب فرعية حتى ٤ مستويات. */
export function ChapterTree({
  roots,
  active,
  onSelect,
}: {
  roots: HadithTreeNode[]
  active: string | null
  onSelect: (id: string) => void
}) {
  return (
    <ul className="flex max-h-[58vh] flex-col gap-0.5 overflow-y-auto pe-1">
      {roots.map((node) => (
        <Node key={node.id} node={node} depth={0} active={active} onSelect={onSelect} />
      ))}
    </ul>
  )
}
