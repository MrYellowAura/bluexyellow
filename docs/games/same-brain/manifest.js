export default {
  id: "same-brain",
  name: "Same Brain",
  description: "Two words become one clue. Keep going until you both write the same word.",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [3, 8],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "You both secretly write one word. Then both words appear at the same moment.",
    "Are they different? Now think of one word that connects these two, and write again.",
    "It goes on until you both write the same word. Nobody can lose.",
    "Kurdish, English or both: every spelling is welcome. If two words look nearly the same, the game asks you both.",
    "Did you mean the same thing in two languages? Press \"We mean the same thing!\"",
    "A word that you already used cannot be used again."
  ],
  settings: [
    { id: "start", label: "Start", type: "choice", default: "free", options: [{ value: "free", label: "Any word" }, { value: "surprise", label: "The same surprise word" }] },
    { id: "mood", label: "Mood", type: "choice", default: "any", options: [{ value: "any", label: "Anything" }, { value: "food", label: "Food" }, { value: "places", label: "Places" }, { value: "feelings", label: "Feelings" }, { value: "us", label: "Us" }, { value: "memories", label: "Our Memories" }] },
    { id: "language", label: "Surprise and hint words", help: "You can always write in both languages. The Kurdish words are new and still being checked.", type: "choice", default: "en", options: [{ value: "en", label: "English" }, { value: "ckb", label: "کوردی" }, { value: "mixed", label: "Mixed" }] },
    { id: "time", label: "Time for each word", type: "choice", default: 60, options: [{ value: 30, label: "30 s" }, { value: 60, label: "60 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
