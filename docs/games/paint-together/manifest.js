export default {
  id: "paint-together",
  name: "Paint Together",
  description: "Paint one picture together, live and step by step.",
  version: "1.1.0",
  players: 2,
  type: "creative",
  minutes: [10, 30],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "The host picks a painting. You both paint on the same page, live. In a painting for two, each of you paints one half of the story.",
    "In each step, the glowing area shows what you could paint. It fades where you paint, and it is only a guide.",
    "You may draw anywhere, with any tool and any colour.",
    "When both of you press Continue, the next step begins.",
    "At the end you choose a title and look at your painting together. There is no score."
  ],
  settings: [
    { id: "level", label: "Paintings", help: "For two: each of you paints your own part. Easy has 3 or 4 steps, medium 4 or 5, hard 5 or 6.", type: "choice", default: "duo",
      options: [{ value: "duo", label: "For two" }, { value: "easy", label: "Easy" }, { value: "medium", label: "Medium" }, { value: "hard", label: "Hard" }] }
  ]
};
