export default {
  id: "finish-my-sentence",
  name: "Finish My Sentence",
  description: "The notebook starts a sentence. You two write the endings.",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [5, 30],
  result: "team",
  card: "./assets/card.svg",
  howTo: [
    "The notebook gives the beginning of a sentence, and you write the ending. Your partner sees it only when both are ready.",
    "Side by Side: you both finish the same sentence.",
    "Read My Mind: one of you finishes it honestly, and the other writes what they think the ending is. The writer gives 0 to 3 hearts. All hearts belong to both of you.",
    "Runaway Story: one sentence becomes a story. Take turns, 8 to 12 parts.",
    "Press the heart on a page to put it in tonight's book. \"Tell me more\" opens a place to answer.",
    "You can always skip a sentence or take another one. Nobody needs a reason.",
    "Before you start you can add your own sentences. They stay in this lobby."
  ],
  settings: [
    { id: "mode", label: "Mode", type: "choice", default: "side", options: [{ value: "side", label: "Side by Side" }, { value: "mind", label: "Read My Mind" }, { value: "story", label: "Runaway Story" }] },
    { id: "count", label: "Sentences", help: "In Runaway Story you decide after each story.", type: "choice", default: 10, options: [{ value: 5, label: "5" }, { value: 10, label: "10" }, { value: 20, label: "20" }, { value: 0, label: "Endless" }] },
    { id: "pages", label: "Pages", type: "choice", default: "surprise", options: [{ value: "surprise", label: "Surprise us" }, { value: "light", label: "Light" }, { value: "deep", label: "Deep" }, { value: "silly", label: "Silly" }, { value: "choose", label: "We choose categories" }] },
    { id: "time", label: "Time to write", type: "choice", default: 0, options: [{ value: 90, label: "90 s" }, { value: 180, label: "3 min" }, { value: 0, label: "Unlimited" }] }
  ]
};
