export default {
  id: "last-letter",
  name: "Last Letter",
  description: "Every word starts with the last letter of the word before. Keep the train growing!",
  version: "1.0.0",
  players: 2,
  type: "turns",
  minutes: [3, 5],
  result: (settings) => (settings.mode === "together" ? "team" : "winner"),
  card: "./assets/card.svg",
  howTo: [
    "Write an English word that starts with the last letter of the word before. TRAIN, then NIGHT, then TIGER …",
    "Only the letters A to Z, one word, at least 2 letters. Every word can be used once.",
    "Against each other: when your time is over you lose one of your 3 hearts, and your friend continues with any word.",
    "Together: build the longest train in 3 minutes, and beat your record.",
    "The game does not know every word. Press \"Is that a word?\" within 5 seconds, and your friend explains it. You may refuse three words in a game.",
    "Joker, once in a game: start with the second-last letter instead."
  ],
  settings: [
    { id: "mode", label: "How do you play?", type: "choice", default: "against", options: [{ value: "against", label: "Against each other" }, { value: "together", label: "Together" }] },
    { id: "time", label: "Time for each word", type: "choice", default: 15, options: [{ value: 10, label: "10 s" }, { value: 15, label: "15 s" }, { value: 20, label: "20 s" }] },
    { id: "theme", label: "Theme", help: "The game cannot check the theme. You two can.", type: "choice", default: "any", options: [{ value: "any", label: "Any word" }, { value: "animals", label: "Animals" }, { value: "food", label: "Food" }, { value: "places", label: "Places" }, { value: "names", label: "Names" }] }
  ]
};
