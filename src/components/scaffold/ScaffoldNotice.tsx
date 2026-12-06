/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/scaffold/ScaffoldNotice.tsx
 *
 * Description:
 * This component marks pages that are still being built by a teammate. Its
 * inputs are the track name (A or B), a short feature title, and the list of
 * remaining tasks for that page. Processing renders a dashed checklist box only
 * while the app runs in development mode and renders nothing in a production
 * build, so an unfinished page can never show developer notes to real families.
 * The output is a visible, in-context to-do list that helps the Track A and
 * Track B owners see exactly what is left; delete each notice once its page is
 * finished.
 */
export function ScaffoldNotice({ track, title, tasks }: { track: "A" | "B"; title: string; tasks: string[] }) {
  if (process.env.NODE_ENV === "production") return null;

  return (
    <aside className="my-6 rounded-2xl border-2 border-dashed border-slate bg-white p-5 text-sm" aria-label={`Track ${track} to-do`}>
      <p className="font-bold text-ink">
        Track {track} · {title} (development only)
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
        {tasks.map((task) => (
          <li key={task}>{task}</li>
        ))}
      </ol>
    </aside>
  );
}
