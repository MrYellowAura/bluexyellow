export default {
  id: "popcorn",
  name: "Popcorn",
  description: "Add one, two or three pieces. Just do not be the one who makes the bowl overflow!",
  version: "1.0.0",
  players: 2,
  type: "turns",
  minutes: [3, 5],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "Take turns. Add 1, 2 or 3 pieces of popcorn to the same bowl.",
    "1 piece gives 1 point, 2 pieces give 2 points, and 3 pieces give 4 points.",
    "The first pieces are safe. Later, every piece can make the bowl overflow, and nobody knows when.",
    "If it overflows on your turn, you lose all your points from this round. Your friend's points become safe.",
    "The first with 30 safe points wins. The loser of a round starts the next one.",
    "Once in a game: \"You have some!\" Your friend must then add exactly 2 on the next turn."
  ],
  settings: [
    { id: "time", label: "Time for each turn", help: "When the time is over, one piece falls in by itself.", type: "choice", default: 30, options: [{ value: 15, label: "15 s" }, { value: 30, label: "30 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
