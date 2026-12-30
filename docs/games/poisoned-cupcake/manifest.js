export default {
  id: "poisoned-cupcake",
  name: "Poisoned Cupcake",
  description: "Poison one cupcake, then smile and let your friend choose.",
  version: "1.0.0",
  players: 2,
  type: "turns",
  minutes: [3, 6],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "Each of you secretly poisons one cupcake. A tiny mark shows you your own.",
    "Rock Paper Scissors decides who starts. Then you take turns eating one cupcake.",
    "Whoever eats the other's poisoned cupcake loses the round.",
    "While your friend chooses, you may whisper one message or point at a cupcake. You may lie!",
    "Your friend sees which cupcake you are looking at. One of their faces may tell you something. Or not.",
    "Did you both poison the same one? Nobody must eat it, and the round is a draw.",
    "Tricks, once per game: Sniff tells the truth about 4 cupcakes, Swap moves two, and Dare lets your friend choose from only 3."
  ],
  settings: [
    { id: "count", label: "Cupcakes", type: "choice", default: 13, options: [{ value: 9, label: "9, quick" }, { value: 13, label: "13, a baker's dozen" }, { value: 21, label: "21, long" }] },
    { id: "rounds", label: "Rounds", help: "The starter changes every round.", type: "choice", default: 3, options: [1, 3, 5] },
    { id: "time", label: "Time for each turn", type: "choice", default: 60, options: [{ value: 30, label: "30 s" }, { value: 60, label: "60 s" }, { value: 0, label: "Unlimited" }] },
    { id: "tricks", label: "Tricks", help: "Sniff, Swap and Dare: one of each per player and game.", type: "toggle", default: false }
  ]
};
