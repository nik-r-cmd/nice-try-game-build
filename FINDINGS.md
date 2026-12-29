# Findings: Sarvam's latest TTS model

Beta Testers track, 25 to 29 December 2026. Tested mainly in Indian English.

**How these were checked:** test lines were turned into audio, listened to, and compared with a speech-to-text transcript of the same audio. "Heard" below is what my notes record. Results are from early access and may change.

## Fix first: medicine text
| Typed | Heard | Expected |
|---|---|---|
| Inj. Monocef 1 g IV BD. | "one G" | one gram |
| Tab. Thyronorm 12.5 mcg OD empty stomach. | "mcg" read as separate letters, differently between takes | micrograms |
| Syp. Ascoril 5 ml TDS for 3 days. | "Syp" as "sip", "seep" or "sayp" | syrup |
| Give 1 cap TID. | "U I D" | T I D, or three times a day |
| The pt. needs an ECG and CBC stat. | "C B S C" | C B C |
| Inject 10 IU s/c. | "by c" for s/c | under the skin |

## Abbreviations and units
| Typed | Heard | Expected |
|---|---|---|
| Funding of ₹2.5 Cr and ₹40 L. | "two point five crore" (right), "forty rupees L" | forty lakh |
| Add 2 tbsp and 1 tsp of ghee. | both units garbled | tablespoons, teaspoon |
| I'm doing B.Tech CSE (DS), CGPA 9.1. | "C M E" for CSE | C S E |
| The HOD moved the DBMS and OS labs. | "C B M S" | D B M S |
| Sem 4 results are on the JNTUH site. | "J N T E M H" | J N T U H |
| GHMC closed the ORR exit. | "O E R" | O R R |
| PNR status: WL 12, RAC 3. | "P H N R", "R E C" | P N R, R A C |
| Send it by NEFT or IMPS to A/c No. 0042. | "A B Y C" for A/c (zeros were kept) | account |
| Read vol. IV, ch. XI, p. 9. | "volume I V", chapter number garbled | volume four, chapter eleven |
| Update to v2.0.13 via Wi-Fi. | the points not said cleanly | two point zero point thirteen |

**Workaround:** expand abbreviations before sending text ("twice a day", "micrograms", "syrup").

## Mood
- **Whisper and shout** were clearly different and easy to hear.
- **Happy** did not sound happy to me.
- **Sad** sounded more like a question: "I have opened the door?"
- **Fear** had a sigh at the start and a lowered voice; it needs more testing.
- **Angry** sounded more like irritation or exasperation.
- **Without a mood tag**, lines with emotional words mostly stayed neutral.

## Voices
The voices I compared had a very similar delivery, like podcast, news or TV speech.

## Also noticed: Sarvam Translate
The default mode produced formal, textbook-style Telugu. For casual use we moved to code-mixed mode.

## What I would fix first
1. Dose units and medical abbreviations, because a misread can mislead.
2. Common Indian abbreviations (lakh, CSE, ORR, PNR).
3. Happy and sad that a listener can tell apart without context.
