export default {
  id: "more-likely",
  name: "Who's More Likely",
  description: "Me or you? Vote in secret, and see if you agree about each other.",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [3, 5],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "You both see the same statement: \"Who's more likely to apologise to a chair?\"",
    "Both secretly tap Me or You.",
    "Both votes appear together. If you agree, that person gets a tiny crown.",
    "Tap Next when you have finished laughing. Skip is always allowed. Nobody can lose."
  ],
  settings: [
    { id: "count", label: "Statements", type: "choice", default: 10, options: [5, 10, 20, { value: 0, label: "Endless" }] }
  ]
};
