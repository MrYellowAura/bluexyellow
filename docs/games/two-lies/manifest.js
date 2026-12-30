export default {
  id: "two-lies",
  name: "Two Lies, One Us",
  description: "Write two lies and one truth. Can your friend find the true one?",
  version: "1.0.0",
  players: 2,
  type: "creative",
  minutes: [5, 10],
  result: "winner",
  card: "./assets/card.svg",
  howTo: [
    "You both write three things at the same time: two lies and one truth.",
    "Then you read each other's papers. You may ask one question about one of them. The answer may be a lie!",
    "Pin your string to the paper that you believe, choose how sure you are, and stamp it TRUE.",
    "A correct guess wins your hearts. A wrong guess gives them to the writer.",
    "Then it is story time: tell what really happened. There is no timer.",
    "No idea what to write? Take a surprise topic, or skip to another one. Honesty is between you two."
  ],
  settings: [
    { id: "rounds", label: "Rounds", type: "choice", default: 3, options: [3, 5, 7] },
    { id: "mode", label: "Write about", help: "Partner: they must find the thing that you really believe about them. Us: two of the memories never happened.", type: "choice", default: "me", options: [{ value: "me", label: "Yourself" }, { value: "you", label: "Your partner" }, { value: "us", label: "You two" }] }
  ]
};
