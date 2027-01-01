export default {
  id: "weight-game",
  name: "Weight Game",
  description: "Find something that weighs just right in a little clay house.",
  version: "1.0.0",
  players: 2,
  type: "live",
  minutes: [5, 15],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "The game shows a weight, such as 740 g. Find something in the house that weighs about the same.",
    "Walk through the rooms. Drawers, cupboards and boxes open when you touch them.",
    "Touch a thing to see its name, then press Choose. You may change your mind until you confirm.",
    "You both choose in secret. Then the big brass scale shows the real weights.",
    "The closest one gets 1 point. An equal distance, or the same thing, gives both 1 point.",
    "Within 2% of the weight? Perfect eye! That is 1 more point.",
    "Nothing can be used twice in a match. When the time is over, your chosen thing counts.",
    "Weights change a little every match, just like real apples. How full a kettle or a jar is, you can always see.",
    "In Combo you may put up to 3 things on the scale, and their total counts."
  ],
  settings: [
    { id: "rounds", label: "Rounds", type: "choice", default: 5, options: [3, 5, 10] },
    { id: "time", label: "Time for each round", type: "choice", default: 90, options: [{ value: 45, label: "45 s" }, { value: 90, label: "90 s" }, { value: 0, label: "Unlimited" }] },
    { id: "rooms", label: "Rooms", help: "64 things in every room.", type: "choice", default: "all", options: [{ value: "all", label: "The whole house" }, { value: "kitchen", label: "Only the kitchen" }, { value: "bedroom", label: "Only the bedroom" }, { value: "garage", label: "Only the garage" }] },
    { id: "mode", label: "Mode", help: "Combo: up to 3 things together.", type: "choice", default: "one", options: [{ value: "one", label: "One Object" }, { value: "combo", label: "Combo" }] }
  ]
};
