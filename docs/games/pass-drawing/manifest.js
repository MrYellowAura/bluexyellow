export default {
  id: "pass-drawing",
  name: "Pass the Drawing",
  description: "Start a drawing, swap, and continue what your friend began.",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [4, 15],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "Each of you gets a different theme and an empty page.",
    "You both draw at the same time.",
    "When the time is over, you swap pages and continue your friend's drawing.",
    "The eraser removes only your own marks, but you may draw over everything.",
    "At the end you look at both drawings together. There is no winner."
  ],
  settings: [
    { id: "time", label: "Time for each round", help: "With unlimited time, the swap happens when both press Done.", type: "choice", default: 60,
      options: [{ value: 30, label: "30 s" }, { value: 60, label: "1 min" }, { value: 120, label: "2 min" }, { value: 180, label: "3 min" }, { value: 0, label: "Unlimited" }] },
    { id: "rounds", label: "Rounds", help: "3 rounds mean 2 swaps.", type: "choice", default: 3, options: [3, 4, 5] },
    { id: "mystery", label: "Mystery", help: "After a swap the theme stays hidden until the end.", type: "toggle", default: false }
  ]
};
