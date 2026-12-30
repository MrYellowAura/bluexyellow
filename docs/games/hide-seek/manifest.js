/** Options with a small picture from assets/maps/ (written by tools/hide-seek-card.js). */
const pictures = (group, list) => Object.entries(list).map(([value, [name, stars]]) => ({ value, label: `${name} ${"★".repeat(stars)}`, group, picture: `./assets/maps/${value}.webp` }));
export default {
  id: "hide-seek",
  name: "Hide & Seek Mess",
  description: "Hide in one object of a very busy picture. Find your friend first!",
  version: "1.1.0",
  players: 2,
  type: "turns",
  minutes: [3, 10],
  result: "winner",
  card: "./assets/card.webp",
  howTo: [
    "You both see the same busy picture. Secretly choose one object to hide in.",
    "Rock Paper Scissors decides who starts. Then you take turns looking.",
    "On your turn, tap an object and then confirm. Zoom and drag to look closely.",
    "A wrong look gives a clue, if the host has chosen clues.",
    "The first to find the other's hiding place wins."
  ],
  settings: [
    { id: "map", label: "Picture", help: "More stars mean more objects that look alike.", type: "choice", default: "garden", options: [
      ...pictures("Scenes", { garden: ["Garden Picnic", 1], beach: ["Beach Day", 1], bakery: ["Cosy Bakery", 2], camp: ["Camping under the Stars", 2], farm: ["Farm Morning", 3], fair: ["Fun Fair", 3], winter: ["Winter Market", 4], home: ["Rainy Day at Home", 4], forest: ["Fairy Forest", 5], cats: ["Cat Café", 5] }),
      ...pictures("Bonus: black and white", { "garden-pencil": ["Garden Picnic in Pencil", 1], "bakery-pencil": ["Cosy Bakery in Pencil", 2], "farm-pencil": ["Farm Morning in Pencil", 3], "winter-pencil": ["Winter Market in Pencil", 4], "cats-pencil": ["Cat Café in Pencil", 5] }),
      ...pictures("Messy piles", { toys: ["Toy Box Explosion", 1], picnic: ["Picnic Disaster", 1], sea: ["Underwater Junk", 2], kitchen: ["Grandma's Kitchen", 2], market: ["Pixel Market", 3], wizard: ["Wizard's Desk", 3], city: ["Neon Night City", 4], socks: ["Only Socks", 4], ink: ["Ink Chaos", 5], white: ["White on White", 5] })] },
    { id: "clues", label: "Clues", help: "Hot and cold tells how near you are. Secret hints tell a fact after every third wrong look.", type: "choice", default: "heat",
      options: [{ value: "heat", label: "Hot and cold" }, { value: "hints", label: "Secret hints" }, { value: "none", label: "No clues" }] },
    { id: "turnTime", label: "Time for each turn", type: "choice", default: 40,
      options: [{ value: 20, label: "20 s" }, { value: 40, label: "40 s" }, { value: 0, label: "Unlimited" }] }
  ]
};
