/** The terrible final opinion of the editor cat, from few laughs to many. */
export const OPINIONS = [
  ["I have read worse. I was hoping for much worse.", "This was almost helpful. Please be ashamed.", "Two writers, and not one goose. I am disappointed."],
  ["I followed all of it before breakfast. I now live on a boat.", "Print it. Nobody checks anything here anyway.", "My lawyer is a pigeon, and even he is worried."],
  ["Brilliant. Nobody should ever do any of this.", "I laughed so hard that I pushed a vase off the table. Twice.", "Finally, two people who are as wrong as I am. You are hired."]
];
/** @param {number} part all laughs, divided by the most that was possible */
export const opinion = (part, seed) => { const list = OPINIONS[part < 0.5 ? 0 : part < 0.8 ? 1 : 2]; return list[seed % list.length]; };
