# Nice Try

A party game for 1 to 8 players. Bhonpu, a petty truck horn, accuses you out loud. You talk your way out, and you are **forgiven** or **cooked**.

**Play it:** https://nice-try-game-build.vercel.app (sound on)

![Home, accusation and Today's Case result](docs/screens.png)

## How a round goes
1. Pick a language, then play **Today's Case** (same accusation for everyone, one excuse, a result to share) or **Party mode** (up to 8 names and a deck).
2. Bhonpu honks and accuses you. In party mode, a friend can slip him a secret first.
3. Reply by voice or text on a 25 second fuse, which pauses while you speak. Party mode gives you two replies, Today's Case one.
4. A lie detector gives its odds. With friends, the room has the final say.

A How to play screen explains this in the game.

Ten languages: English, Hindi, Telugu, Tamil, Bengali, Marathi, Gujarati, Kannada, Punjabi and Odia. Openers and comebacks are asked for in casual, spoken style. Bhonpu is a 3D block horn made with three.js.

## Built with Sarvam
| Product | Job |
|---|---|
| Sarvam's latest TTS model | Bhonpu's voice and moods |
| Bulbul v3 | backup voice if the early access model is unavailable |
| Sarvam 105B | comebacks and accusations |
| Sarvam Prism | the lie detector |
| Dictate | speaking your excuse |
| Saaras | transcribing lines flagged as wrong |
| Sarvam Translate | openers in Indian languages |
| Token Factory | rival attacker in the [voice lab](lab/nicetry/extras.py) |
| Document AI | reads a photographed bill or label into the [voice lab](lab/nicetry/extras.py) |

Made for the Sarvam Year-End Hackathon, Beta Testers track. Every "That sounded wrong" tap is saved as a lead to verify.

**[Read the findings](FINDINGS.md)** from testing Sarvam's latest TTS model.

## Code
| Folder | What is in it |
|---|---|
| `app/api/`, `lib/` | backend: routes, Sarvam calls, game rules, database |
| `components/`, `hooks/`, `app/page.tsx` | frontend: screens, voice playback, recording |
| [`lab/`](lab/) | Python tools used to stress test the voice |

## Run it
Needs Node, pnpm and a Postgres database.

    pnpm install
    cp .env.example .env.local   # fill it in; never commit it
    pnpm dev

Database tables are created on the first match. Voices are AI-generated.
