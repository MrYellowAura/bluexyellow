export default {
  id: "worst-advice",
  name: "Worst Advice",
  description: "A reader has a problem. Write the worst possible advice, and make your friend laugh.",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [5, 10],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "A reader of our magazine has a problem. Both of you write the worst possible advice, at the same time and in any language.",
    "Both answers are printed together. Then you secretly give each other 1, 2 or 3 laughs.",
    "Same Problem: you both answer the same reader.",
    "Make It Worse: you each advise a different reader. Then you change roles, and write what happened after the other one's advice.",
    "Dear Us: you each write a small, silly problem, and the other one answers it.",
    "At the end you get a magazine cover with the best advice. You can keep it as a picture."
  ],
  settings: [
    { id: "mode", label: "Mode", type: "choice", default: "same", options: [{ value: "same", label: "Same Problem" }, { value: "worse", label: "Make It Worse" }, { value: "dear", label: "Dear Us" }] },
    { id: "rounds", label: "Rounds", type: "choice", default: 5, options: [3, 5, 10] },
    { id: "time", label: "Time for writing", type: "choice", default: 90, options: [{ value: 60, label: "60 s" }, { value: 90, label: "90 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
