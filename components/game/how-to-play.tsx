import { PixelButton } from './pixel'

const STEPS = [
  ['Bhonpu accuses you', 'Tap "Accuse me" and listen. Sound on.'],
  ['Talk your way out', 'Tap "Speak" or type, then hit the red button. You get 2 tries, 25 seconds each.'],
  ['Get judged', 'A lie detector gives its odds. With friends, the room decides: forgiven or cooked.'],
  ['Win', 'Each forgiven case is a point. Most points after 2 rounds wins.'],
]

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-heading"
      className="absolute inset-0 z-30 flex flex-col gap-4 overflow-y-auto bg-cream px-5 py-6"
    >
      <h2 id="how-heading" className="text-center font-display text-xl font-bold uppercase text-chilli">
        How to play
      </h2>
      <p className="text-center text-base leading-relaxed">You are in trouble. Lie, charm or joke your way out. Today’s case is one shot; party mode is for friends.</p>
      <ol className="flex flex-col gap-3">
        {STEPS.map(([title, body], i) => (
          <li key={title} className="pixel-box flex gap-3 bg-muted px-3 py-2">
            <span className="font-display text-lg font-bold text-teal">{i + 1}</span>
            <span className="flex flex-col">
              <span className="font-display text-xs font-bold uppercase">{title}</span>
              <span className="text-base leading-snug">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <PixelButton size="lg" autoFocus onClick={onClose} className="mt-auto">
        Got it
      </PixelButton>
    </div>
  )
}
