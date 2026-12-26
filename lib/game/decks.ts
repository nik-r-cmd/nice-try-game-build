import type { DeckId } from './types'

export interface Deck {
  id: DeckId
  name: string
  openers: string[]
}

export const DECKS: Record<DeckId, Deck> = {
  exes: {
    id: 'exes',
    name: 'Situationships & Exes',
    openers: [
      'You said goodnight. You were online at 3. Explain.',
      "Your ex's hoodie. Your chair. Why?",
      "You liked your ex's photo from 2019.",
      'You called your partner what name?',
      'You forgot the anniversary and posted a gym selfie.',
      '"Just a friend" has a nickname for you?',
      'You typed for three hours and sent "lol".',
      'You blocked them. Then you checked from another account.',
    ],
  },
  groupchat: {
    id: 'groupchat',
    name: 'Group Chat Crimes',
    openers: [
      'A full paragraph came in. You replied "k".',
      'You muted the group, then asked what you missed.',
      'You sent the screenshot to the person in the screenshot.',
      'Seen two days ago. Posted a story ten minutes ago.',
      'You left a voice note. Six minutes long.',
      'You said "I\'m in" for the trip and vanished.',
      'Wrong group. That message was about them.',
      'You reacted with a thumbs up to terrible news.',
    ],
  },
  ghar: {
    id: 'ghar',
    name: 'Ghar Ka Scandal',
    openers: [
      'The pickle jar is empty and your fingers are orange.',
      '"Five minutes," you told the guests, from the shower.',
      'You left the wedding before the photos.',
      'You put the empty bottle back in the fridge.',
      'The good plates. For instant noodles. Why?',
      'Your aunt called four times. You were "sleeping".',
      'The last piece of sweet was saved. Was.',
      'You said you cleaned your room. I found a sock in a mug.',
    ],
  },
  campus: {
    id: 'campus',
    name: 'Campus Cooked',
    openers: [
      'You marked proxy and the friend walked in.',
      'Your part of the project was changing the font.',
      'Camera off, mic on. We all heard the snoring.',
      'You asked for notes at 2 AM before the exam.',
      'You replied all. To the whole department.',
      '"My laptop crashed," you said, while posting reels.',
      "You said you hadn't studied and topped the class.",
      'Submission closed at midnight. You opened the file at 11:58.',
    ],
  },
  newyear: {
    id: 'newyear',
    name: 'New Year, Same Liar',
    openers: [
      'Your gym resolution died on 2 January.',
      '"Early to bed this year." It is 4 AM.',
      'You promised no more midnight noodles.',
      'Screen time: nine hours. Resolution: two.',
      'You bought a journal. Page one says "Day 1". That\'s it.',
      '"This year I\'ll reply on time." Forty unread.',
      "You said you'd read 30 books. You read one caption.",
      "You swore off your ex. Who's calling?",
    ],
  },
  nonsense: {
    id: 'nonsense',
    name: 'Absolute Nonsense',
    openers: [
      'There is a goat in your room. Talk.',
      "You're in the college lift dressed as a banana.",
      "The neighbour's parrot is now repeating your secrets.",
      'You ordered forty plates of idli. Who is coming?',
      'An auto driver says you promised him your house.',
      'The WiFi password is now an insult. Your doing?',
      'A wedding band followed you home.',
      'Pigeons have filed a complaint against you.',
    ],
  },
}
