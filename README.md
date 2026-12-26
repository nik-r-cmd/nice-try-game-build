# Nice Try

A one-phone party game for 1 to 8 players. Bhonpu, a petty truck horn, accuses you out loud. You talk your way out. The room decides: forgiven or cooked.

Play: https://nice-try-game-build.vercel.app

## Sarvam products
- Sarvam's latest TTS model: Bhonpu's voice, with moods
- Sarvam 105B: comebacks and friend-written accusations
- Sarvam Translate: Hindi, Telugu and Tamil openers
- Sarvam Prism: the lie detector
- Dictate and Saaras: speaking your excuse, and checking flagged lines

## Layout
    app/api/       backend routes
    lib/           Sarvam calls, game rules, database
    components/    game screens
    hooks/         voice playback and recording
    lab/           Python test lab used to stress the voice (see lab/README.md)

## Run it
    pnpm install
    cp .env.example .env.local   # fill it in; never commit it
    pnpm dev

Database tables are created on the first match.
