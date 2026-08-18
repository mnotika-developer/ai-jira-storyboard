export default function StoryDragPreview({ story }) {
  const estimate =
    story?.estimate ??
    story?.points ??
    0

  return (
    <div className="w-72 rounded-xl border border-border bg-card p-3 text-foreground shadow-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted-foreground">
          {story.id}
        </span>

        <span className="text-xs text-muted-foreground">
          {estimate} pts
        </span>
      </div>

      <h3 className="mt-1.5 text-base font-medium leading-snug">
        {story.title}
      </h3>
    </div>
  )
}
