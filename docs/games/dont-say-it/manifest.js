export default {
  id: "dont-say-it",
  name: "Don't Say It",
  description: "Describe a secret word without its 5 related words. Your partner guesses. The parrot is listening.",
  version: "2.0.0",
  players: 2,
  type: "turns",
  minutes: [5, 15],
  result: (settings) => (settings.mode === "against" ? "winner" : "team"),
  card: "./assets/card.svg",
  howTo: [
    "First play Rock Paper Scissors. The winner chooses: describe first, or guess first.",
    "The describer gets a list of words and secretly chooses one. Every word has 5 related words.",
    "The describer writes short clues, but never the word itself or its 5 related words. If one is in a clue, the parrot screams, the clue is not sent, and 3 seconds are lost.",
    "The other player reads the clues and writes guesses, as many as they like. The right word ends the round and gives 1 point.",
    "Describer: press Hot, Cold, Almost! or Other direction on a guess to help. If the meaning is right, press Count it.",
    "One word is one round. After every round you change roles.",
    "Also not allowed: spelling the word, saying how many letters it has, or translating it. Did it happen? The guesser presses Cheeky!, and you both decide after the round.",
    "Is it too hard? Both of you can press Give up. It costs nothing."
  ],
  settings: [
    { id: "words", label: "Words to choose from", type: "choice", default: 3, options: [3, 5, 7] },
    { id: "rounds", label: "Rounds", help: "One word in each round. You change roles every time.", type: "choice", default: 6, options: [4, 6, 8, 10] },
    { id: "time", label: "Time for each word", type: "choice", default: 120, options: [{ value: 60, label: "1 min" }, { value: 120, label: "2 min" }, { value: 180, label: "3 min" }, { value: 0, label: "Unlimited" }] },
    { id: "mode", label: "Play", type: "choice", default: "together", options: [{ value: "together", label: "Together" }, { value: "against", label: "Against each other" }] },
    { id: "emojis", label: "Emojis in clues", help: "Up to 2 in each clue.", type: "toggle", default: true }
  ]
};
