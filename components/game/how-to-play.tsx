import { PixelButton } from './pixel'

const MODES = [
  {
    title: 'On your own: Today’s case',
    steps: [
      'Tap "Play today’s case". Everyone gets the same accusation.',
      'Speak or type one excuse before the 25 second fuse burns out.',
      'The lie detector decides. Share your result and come back tomorrow.',
    ],
  },
  {
    title: 'With friends: Party mode',
    steps: [
      'Add 2 to 8 names, pick a deck and pass one phone around.',
      'Before passing it, you can slip Bhonpu a secret about the next player.',
      'The accused gets 2 excuses. The room votes: forgiven or cooked.',
      'Each forgiven case is a point. Most points after 2 rounds wins.',
    ],
  },
]

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      aria-labelledby="how-heading"
      className="flex flex-1 flex-col gap-4 px-5 py-6"
    >
      <h2 id="how-heading" className="text-center font-display text-xl font-bold uppercase text-chilli">
        How to play
      </h2>
      <p className="text-center text-base leading-relaxed">You are in trouble. Lie, charm or joke your way out. Sound on.</p>
      {MODES.map(({ title, steps }) => (
        <section key={title} className="flex flex-col gap-2">
          <h3 className="font-display text-xs font-bold uppercase text-teal">{title}</h3>
          <ol className="pixel-box mx-1 flex flex-col gap-2 bg-muted px-3 py-3">
            {steps.map((body, i) => (
              <li key={body} className="flex gap-3 text-base leading-snug">
                <span className="font-display font-bold text-chilli">{i + 1}</span>
                <span>{body}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <PixelButton size="lg" autoFocus onClick={onClose} className="mt-auto shrink-0">
        Got it
      </PixelButton>
    </div>
  )
}
