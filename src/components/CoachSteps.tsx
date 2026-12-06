import type { CoachStep } from '../types';

/** The coach's "do this → here is what it could look like" steps, shown as a numbered list. */
export function CoachSteps({ steps }: { steps: CoachStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={`${step.action}-${index}`} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/15 font-mono text-micro font-semibold text-gold-deep"
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-caption font-semibold leading-snug text-text">{step.action}</p>
            {(step.before || step.after) && (
              <dl className="mt-1.5 space-y-1 rounded-lg border border-line bg-surface/70 px-3 py-2 font-serif text-caption leading-relaxed">
                {step.before && (
                  <div className="flex gap-2">
                    <dt className="w-14 shrink-0 font-sans text-micro font-semibold uppercase tracking-wider text-text-faint">Yours</dt>
                    <dd className="text-text-muted">&ldquo;{step.before}&rdquo;</dd>
                  </div>
                )}
                {step.after && (
                  <div className="flex gap-2">
                    <dt className="w-14 shrink-0 font-sans text-micro font-semibold uppercase tracking-wider text-moss">Try</dt>
                    <dd className="text-text">&ldquo;{step.after}&rdquo;</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
