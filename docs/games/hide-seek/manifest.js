const star = (n) => "★".repeat(n);
export default {
  id: "hide-seek",
  name: "Hide & Seek Mess",
  description: "Hide in one object of a very messy picture. Find your friend first!",
  version: "1.0.0",
  players: 2,
  type: "turns",
  minutes: [3, 10],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "You both see the same messy picture. Secretly choose one object to hide in.",
    "Rock Paper Scissors decides who starts. Then you take turns looking.",
    "On your turn, tap an object and then confirm. Zoom and drag to look closely.",
    "A wrong look gives a clue, if the host has chosen clues.",
    "The first to find the other's hiding place wins."
  ],
  settings: [
    { id: "map", label: "Picture", help: "More stars mean more objects that look alike.", type: "choice", default: "toys", options: [
      { value: "toys", label: "Toy Box Explosion " + star(1) }, { value: "picnic", label: "Picnic Disaster " + star(1) },
      { value: "sea", label: "Underwater Junk " + star(2) }, { value: "kitchen", label: "Grandma's Kitchen " + star(2) },
      { value: "market", label: "Pixel Market " + star(3) }, { value: "wizard", label: "Wizard's Desk " + star(3) },
      { value: "city", label: "Neon Night City " + star(4) }, { value: "socks", label: "Only Socks " + star(4) },
      { value: "ink", label: "Ink Chaos " + star(5) }, { value: "white", label: "White on White " + star(5) }] },
    { id: "clues", label: "Clues", help: "Hot and cold tells how near you are. Secret hints tell a fact after every third wrong look.", type: "choice", default: "heat",
      options: [{ value: "heat", label: "Hot and cold" }, { value: "hints", label: "Secret hints" }, { value: "none", label: "No clues" }] },
    { id: "turnTime", label: "Time for each turn", type: "choice", default: 40,
      options: [{ value: 20, label: "20 s" }, { value: 40, label: "40 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
