export default {
  id: "secret-sentence",
  name: "Secret Sentence",
  description: "Write a secret for your friend. Uncover theirs, letter by letter.",
  version: "1.2.0",
  players: 2,
  type: "turns",
  minutes: [4, 12],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "Secretly write a word or a sentence for your friend to find.",
    "You see an empty tile for every letter of your friend's text.",
    "Rock Paper Scissors decides who starts. Then you take turns choosing one letter.",
    "Every place where the letter appears turns over. A used letter cannot be used again.",
    "Do you know it already? Press Solve it. A wrong answer ends your turn.",
    "The first to find the other's text wins."
  ],
  settings: [
    { id: "mode", label: "What do you hide?", type: "choice", default: "sentence", options: [{ value: "word", label: "One Word" }, { value: "sentence", label: "Sentence" }] },
    { id: "limit", label: "Longest sentence", help: "Letters. Spaces and signs are free. One Word always has 3 to 20 letters.", type: "choice", default: 18, options: [9, 18, 27, 36] }
  ]
};
