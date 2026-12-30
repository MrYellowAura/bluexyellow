/** 100 themes in ten groups. The two themes of one match always come from different groups. */
export const GROUPS = {
  feelings: ["Love", "Pure happiness", "Feeling sleepy", "A little jealous", "Being brave", "Homesick", "The giggles", "First day nerves", "Total relaxation", "A big surprise"],
  places: ["School", "A secret garden", "The beach", "A treehouse", "The train station", "Grandma's living room", "A tiny island", "The night market", "A messy bedroom", "The top of a mountain"],
  animals: ["A cat with a job", "Penguin party", "The laziest dog", "Under the sea", "A bird family", "Elephant bath time", "Bugs in a hurry", "A very long snake", "The farm at night", "A bear on holiday"],
  food: ["Pizza dream", "Breakfast in bed", "A giant cake", "Fruit with faces", "Noodle soup", "Ice cream on a hot day", "A picnic", "The perfect sandwich", "Tea time", "Cooking disaster"],
  weather: ["Rainy day", "Snowball fight", "A strong wind", "Thunderstorm", "Autumn leaves", "The first warm day", "Foggy morning", "Rainbow", "Stars tonight", "Sunset"],
  fantasy: ["Baby dragon", "A castle in the clouds", "The friendly ghost", "Mermaid home", "A wizard's mistake", "Fairy traffic", "A door to another world", "The moon has a visitor", "A talking tree", "Robot garden"],
  silly: ["Shoes that argue", "A cow on a bicycle", "The world upside down", "Dancing vegetables", "Too many balloons", "Socks on strike", "A very small giant", "The sofa ate it", "Fish out for a walk", "A hat for everything"],
  adventures: ["Lost treasure", "Camping", "A trip to space", "Pirate ship", "The big race", "Jungle path", "Hot air balloon", "Deep in a cave", "Road trip", "Message in a bottle"],
  everyday: ["Monday morning", "Laundry day", "Moving house", "A long bus ride", "Haircut", "Shopping for one thing", "Watching films together", "Late again", "Plants on the window", "Sunday afternoon"],
  celebrations: ["Birthday", "A wedding", "New Year's Eve", "Costume party", "Winning a prize", "A street festival", "Dance night", "Gifts", "The best concert", "Saying goodbye"]
};
export const THEMES = Object.entries(GROUPS).flatMap(([group, names]) => names.map((name) => ({ name, group })));

/**
 * Chooses two themes from different groups that were not used yet in this lobby.
 * When most themes are used, everything can come again.
 * @param {number[]} used @param {() => number} random @returns {{themes:[number,number], used:number[]}}
 */
export function pickThemes(used, random) {
  if (used.length > THEMES.length * 0.8) used = used.slice(-10);
  const free = THEMES.map((_, i) => i).filter((i) => !used.includes(i));
  const a = free[Math.floor(random() * free.length)];
  const others = free.filter((i) => THEMES[i].group !== THEMES[a].group);
  const b = others[Math.floor(random() * others.length)];
  return { themes: [a, b], used: [...used, a, b] };
}
