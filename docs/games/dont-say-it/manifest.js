export default {
  id: "dont-say-it",
  name: "Don't Say It",
  description: "Describe a secret word, but never use the forbidden ones. The parrot is listening.",
  version: "1.0.0",
  players: 2,
  type: "turns",
  minutes: [5, 10],
  result: (settings) => (settings.mode === "against" ? "winner" : "team"),
  card: "./assets/card.svg",
  howTo: [
    "One of you gets a card with a secret word and 5 forbidden words, and types short clues. The other types guesses, as many as they like.",
    "If a clue contains the secret or a forbidden word, the parrot screams, the clue is not sent, and 3 seconds are lost.",
    "Press Hot, Cold, Almost! or Other direction on a guess to help. If the meaning is right, press Count it.",
    "A guessed card is 1 point. You may skip two cards for free in each turn. After that a skip costs 1 point.",
    "Also not allowed: spelling the word, saying how many letters it has, or translating it. Did it happen? The guesser presses Cheeky!, and you both decide after the turn.",
    "Then you change roles. With unlimited time, a turn has 5 cards.",
    "Make Our Cards before you start: a shared joke, a place, a nickname. They are the most fun."
  ],
  settings: [
    { id: "mode", label: "Play", type: "choice", default: "together", options: [{ value: "together", label: "Together" }, { value: "against", label: "Against each other" }] },
    { id: "time", label: "Time for each turn", type: "choice", default: 120, options: [{ value: 120, label: "2 min" }, { value: 180, label: "3 min" }, { value: 0, label: "Unlimited" }] },
    { id: "turns", label: "Turns", type: "choice", default: 4, options: [2, 4, 6] },
    { id: "emojis", label: "Emojis in clues", help: "Up to 2 in each clue.", type: "toggle", default: true }
  ]
};
