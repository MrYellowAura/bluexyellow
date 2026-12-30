export default {
  id: "number-hunt",
  name: "Number Hunt",
  description: "Hide a number in the garden. Dig up your friend's first!",
  version: "1.1.0",
  players: 2,
  type: "turns",
  minutes: [2, 6],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "Secretly choose a number for your friend to find.",
    "Rock Paper Scissors decides who starts. Then you take turns guessing.",
    "After a wrong guess you learn if the hidden number is higher or lower.",
    "The first to find the other's number wins."
  ],
  settings: [
    { id: "max", label: "Highest number", type: "choice", options: [100, 1000, 1000000], default: 100,
      custom: { min: 10, max: 1000000000, label: "Other" } },
    { id: "turnTime", label: "Time for each turn", type: "choice", default: 30,
      options: [{ value: 15, label: "15 s" }, { value: 30, label: "30 s" }, { value: 0, label: "Unlimited" }] },
    { id: "numberLine", label: "Number line", help: "Shows which numbers are still possible. Turn it off for a harder game.", type: "toggle", default: true },
    { id: "closeReactions", label: "Excited creatures", help: "Creatures get excited when a guess is close. This is an extra clue.", type: "toggle", default: false }
  ]
};
