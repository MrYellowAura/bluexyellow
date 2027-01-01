import { WORDS } from "./words.js";

/** The first 256 cards: 32 in each of 8 categories. The other 744 are in words.js, so together there are 1000. "word | five forbidden words | e, m or h" (easy, medium, hard). The order gives the number, so never add a card here: add it at the very end of words.js. */
export const CATEGORIES = { food: "Food and Tea", home: "Home Life", nature: "Animals and Nature", places: "Places and Travel", love: "Feelings and Love", screen: "Films, Music and Internet", kurdish: "Kurdish Life", absurd: "Absurd Things",
  animals: "More Animals", meals: "More Food", people: "People and Jobs", body: "Body", clothes: "Clothes", house: "Around the House", towns: "Towns and Countries", weather: "Sky and Earth", play: "Sport and Play", work: "School and Work", travel: "On the Way", ideas: "Feelings and Ideas", stories: "Stories and Sound" };
const TEXT = {
  food: `Pizza|cheese, Italy, slice, round, delivery|e
Tea|drink, hot, cup, sugar, leaves|e
Coffee|morning, bean, awake, black, caffeine|e
Ice cream|cold, cone, sweet, summer, melt|e
Banana|yellow, monkey, fruit, peel, curved|e
Chocolate|sweet, brown, cocoa, bar, candy|e
Honey|bee, sweet, yellow, sticky, jar|e
Onion|cry, layers, vegetable, cut, smell|e
Egg|chicken, breakfast, shell, yolk, fry|e
Watermelon|red, summer, seeds, green, fruit|e
Popcorn|cinema, film, corn, salty, snack|e
Pancake|breakfast, flat, syrup, flip, batter|e
Garlic|vampire, smell, clove, white, breath|m
Salt|pepper, sea, white, food, shake|e
Teapot|pour, hot, kettle, cup, handle|m
Breakfast|morning, eat, first, meal, egg|e
Leftovers|yesterday, fridge, food, again, remaining|m
Spicy|hot, chilli, mouth, burn, pepper|m
Noodles|long, soup, pasta, Asia, slurp|m
Pomegranate|red, seeds, fruit, juice, autumn|m
Birthday cake|candles, party, year, sweet, blow|e
Soup|spoon, bowl, hot, liquid, sick|e
Picnic|blanket, park, basket, outside, food|m
Chef|cook, kitchen, restaurant, hat, food|e
Fork|spoon, eat, knife, plate, metal|m
Midnight snack|night, fridge, hungry, eat, late|m
Lemon|yellow, sour, juice, fruit, tea|e
Toast|bread, butter, breakfast, brown, machine|m
Recipe|cook, instructions, ingredients, book, grandma|m
Sugar|sweet, white, tea, cake, spoon|e
Food coma|sleepy, eat, full, tired, lunch|h
Burnt rice|pot, black, forget, cook, bottom|h`,
  home: `Blanket|bed, warm, sleep, cover, cold|e
Pillow|head, bed, soft, sleep, feathers|e
Mirror|look, glass, reflection, face, wall|e
Remote control|television, button, channel, battery, sofa|e
Washing machine|clothes, clean, water, spin, laundry|e
Lost sock|foot, pair, shoe, laundry, missing|m
Alarm clock|wake, morning, ring, time, snooze|e
Fridge|cold, food, kitchen, milk, open|e
Shower|water, wash, bathroom, soap, sing|e
Toothbrush|teeth, mouth, bathroom, clean, morning|e
Key|door, lock, open, lose, metal|e
Doorbell|ring, visitor, press, house, sound|m
Vacuum cleaner|dust, floor, noise, carpet, suck|e
Candle|fire, wax, light, romantic, melt|e
Sofa|sit, living room, soft, television, cushion|e
Umbrella|rain, wet, open, hold, weather|e
Dishes|wash, plate, sink, dirty, kitchen|e
Curtain|window, close, light, cloth, hang|m
Lamp|light, bright, table, switch, dark|e
Neighbour|next, house, live, noise, street|m
Stairs|up, down, steps, climb, floor|e
Charger|phone, battery, cable, plug, electricity|m
Junk drawer|kitchen, things, mess, open, random|h
Ironing|clothes, hot, flat, shirt, board|m
Rubbish bin|throw, garbage, smell, trash, bag|m
Slippers|feet, shoes, warm, house, soft|m
Fly in the room|insect, buzz, annoying, window, wings|m
Moving house|boxes, new, pack, furniture, change|m
Balcony|outside, flat, stand, view, railing|m
Wet towel|bathroom, dry, bed, shower, floor|h
Broken lift|stairs, up, building, button, floor|h
Spider in the bath|legs, web, scared, insect, water|h`,
  nature: `Dolphin|sea, swim, clever, jump, blue|e
Sunflower|yellow, tall, seeds, sun, field|e
Cat|meow, pet, whiskers, dog, mouse|e
Elephant|big, trunk, grey, ears, Africa|e
Penguin|bird, ice, black, white, swim|e
Rainbow|colours, rain, sky, sun, seven|e
Snow|white, cold, winter, ball, fall|e
Butterfly|wings, caterpillar, fly, colourful, insect|e
Owl|night, bird, wise, eyes, turn|e
Thunder|lightning, storm, loud, rain, sky|e
Volcano|lava, mountain, hot, erupt, explode|e
Octopus|eight, arms, sea, ink, legs|e
Snail|slow, shell, house, slime, garden|e
Bee|honey, sting, yellow, buzz, flower|e
Moon|night, sky, round, stars, space|e
Desert|sand, hot, camel, dry, water|e
Camel|desert, hump, water, ride, sand|e
Crocodile|teeth, green, river, bite, tears|e
Shadow|dark, follow, light, sun, ground|m
Tree|leaves, green, wood, branch, tall|e
Parrot|bird, talk, repeat, colourful, pirate|e
Frog|green, jump, prince, kiss, pond|e
Hedgehog|spikes, small, ball, animal, needles|m
Waterfall|river, high, wet, down, cliff|m
Autumn|leaves, fall, season, orange, winter|m
Mosquito|bite, blood, summer, itch, buzz|e
Shooting star|wish, sky, night, fast, space|m
Bat|night, vampire, cave, wings, upside|e
Fog|see, white, cloud, morning, weather|m
Sloth|slow, sleep, tree, lazy, hang|m
Purring|cat, happy, sound, stroke, vibrate|h
Chameleon|colour, change, lizard, hide, tongue|m`,
  places: `Beach|sand, sea, sun, swim, summer|e
Airport|plane, fly, passport, suitcase, wait|e
Suitcase|travel, pack, clothes, wheels, holiday|e
Passport|travel, border, photo, country, stamp|e
Hotel|sleep, room, holiday, stay, bed|e
Library|books, quiet, read, borrow, study|e
Mountain|high, climb, top, snow, rock|e
Island|water, sea, alone, palm, land|e
Museum|old, art, history, paintings, visit|e
Traffic jam|cars, wait, road, slow, stuck|e
Train|rails, station, travel, ticket, fast|e
Taxi|car, driver, yellow, pay, ride|e
Hospital|doctor, sick, nurse, bed, ill|e
School|teacher, learn, children, class, homework|e
Bridge|river, cross, over, water, connect|e
Lighthouse|sea, ship, tower, coast, night|m
Tent|camping, sleep, outside, nature, mountain|e
Map|world, direction, find, paper, lost|m
Window seat|plane, view, look, sit, clouds|m
Lost luggage|airport, suitcase, bag, missing, plane|m
Zoo|animals, cage, lion, visit, monkey|e
Cinema|film, popcorn, dark, screen, ticket|e
Supermarket|shop, buy, food, trolley, queue|e
Elevator|up, down, floor, button, building|e
Border|country, line, cross, guard, passport|m
Souvenir|holiday, buy, remember, gift, shop|m
Jet lag|sleep, time, fly, tired, zone|m
Road trip|car, drive, music, friends, long|m
Pyramid|Egypt, triangle, old, desert, mummy|e
Lost in a city|map, street, find, way, ask|m
Goodbye at the station|train, cry, wave, leave, platform|h
Turbulence|plane, shake, air, scared, seatbelt|h`,
  love: `Jealous|envy, green, want, girl, boy|m
Homesick|miss, far, family, sad, house|m
Kiss|lips, love, mouth, cheek, romantic|e
Hug|arms, hold, squeeze, close, warm|e
Goodbye|leave, hello, wave, bye, end|e
First date|meet, nervous, restaurant, love, dinner|e
Butterflies in the stomach|love, nervous, feeling, crush, belly|m
Secret|tell, hide, know, quiet, whisper|m
Promise|keep, word, swear, break, finger|m
Wedding|marry, ring, dress, bride, party|e
Crush|like, love, secret, someone, shy|m
Trust|believe, lie, friend, honest, faith|m
Surprise|unexpected, party, birthday, shock, gift|m
Tears|cry, sad, eyes, water, face|e
Laughing|funny, happy, joke, smile, loud|e
Anger|red, shout, mad, fight, face|e
Shy|quiet, blush, speak, people, red|m
Lonely|alone, nobody, sad, friends, single|e
Apology|sorry, mistake, forgive, fight, say|m
Brave|fear, hero, strong, lion, danger|m
Heartbeat|chest, fast, blood, doctor, sound|m
Love letter|write, paper, romantic, send, envelope|e
Long distance|far, relationship, miss, kilometres, phone|e
Pet name|call, baby, sweet, cute, honey|m
Bored|nothing, interesting, time, school, tired|m
Nervous|exam, shake, worry, sweat, calm|m
Making up after a fight|sorry, argue, forgive, kiss, peace|m
Awkward silence|quiet, talk, uncomfortable, nobody, say|m
Goosebumps|skin, cold, hair, arm, scared|m
Holding hands|fingers, walk, touch, couple, together|e
Nostalgia|past, memory, old, childhood, remember|h
Inside joke|laugh, understand, funny, friends, nobody|h`,
  screen: `Voice message|listen, phone, record, speak, send|e
Selfie|photo, phone, face, camera, stick|e
Emoji|face, message, smile, yellow, phone|e
Password|secret, login, forget, computer, letters|e
Spoiler|film, end, tell, series, ruin|m
Horror film|scary, blood, scream, night, monster|e
Karaoke|sing, microphone, song, lyrics, bar|e
Headphones|music, ears, listen, sound, wear|e
Superhero|cape, fly, save, strong, mask|e
Zombie|dead, brain, walk, slow, bite|e
Vampire|blood, teeth, night, bite, garlic|e
Robot|machine, metal, human, computer, future|e
Pirate|ship, treasure, sea, parrot, eye|e
Cartoon|children, animated, drawing, television, funny|e
Guitar|strings, music, play, rock, instrument|e
Piano|keys, black, white, play, music|e
Drums|hit, sticks, loud, rhythm, band|e
Typing…|write, message, dots, wait, keyboard|h
Left on read|message, answer, seen, ignore, blue|m
Low battery|phone, charge, red, percent, die|e
Wi-Fi|internet, password, signal, connect, router|e
Screenshot|picture, phone, save, image, capture|m
Video call|camera, see, face, phone, talk|e
Autocorrect|phone, word, wrong, change, typing|m
Binge-watching|series, episodes, night, television, all|m
Password reset|forget, email, new, change, login|m
Love song|music, romantic, sing, heart, slow|m
Villain|bad, hero, evil, film, fight|m
Subtitles|read, film, language, translate, bottom|m
Plot twist|story, unexpected, surprise, film, end|h
Wrong chat|message, send, person, mistake, embarrassing|m
Buffering|load, wait, internet, slow, circle|h`,
  kurdish: `Nawroz|fire, spring, March, New Year, Kurdish|e
Yaprax|rice, leaf, rolled, food, grape|e
Halparke|dance, hands, wedding, line, circle|e
Kurdish wedding|dance, bride, gold, guests, music|e
Jli Kurdi|clothes, dress, traditional, wear, colourful|e
Samovar|tea, boil, water, metal, hot|m
Tea glass|small, sugar, drink, saucer, hot|e
Bonfire|flames, jump, wood, night, warm|m
Bazaar|shop, buy, market, crowded, old|e
Citadel|Hawler, castle, old, hill, city|m
Mountains of Kurdistan|high, friends, climb, snow, rocks|m
Daf|drum, round, hit, music, sufi|m
Kebab|meat, grill, skewer, bread, onion|e
Naan|bread, oven, flat, bake, eat|e
Mastaw|yoghurt, drink, salt, cold, summer|m
Picnic by the river|water, food, spring, family, grass|m
Grandmother's stories|old, tell, listen, night, childhood|m
Too many guests|visit, tea, house, family, full|m
"Eat more!"|food, plate, full, mother, again|m
Fighting over the bill|pay, restaurant, money, insist, wallet|m
Long goodbye at the door|leave, guests, hour, talk, shoes|m
Sunflower seeds|crack, salt, shell, snack, spit|e
Pumpkin seeds|snack, salt, orange, crack, Halloween|m
Turban|head, wrap, men, cloth, wear|m
Gold bracelets|arm, bride, jewellery, yellow, expensive|m
Kolera bread|diamond, bakery, pointed, crust, warm|h
Generator|electricity, power, noise, street, cut|m
Power cut|electricity, dark, light, candle, generator|e
Cousin|uncle, aunt, family, relative, wedding|e
Aunt's questions|family, marry, when, ask, annoying|h
Summer on the roof|sleep, stars, hot, night, top|h
Snow in Sharbazher|white, cold, winter, village, mountain|h`,
  absurd: `A penguin at a wedding|bird, suit, ice, bride, black|m
A dolphin with a job|sea, work, office, swim, boss|m
A sunflower that hates the sun|yellow, light, hot, flower, shade|m
A cat that runs the office|boss, meow, work, computer, fur|m
A vampire at the dentist|teeth, blood, mouth, bite, chair|e
A ghost with a cold|sneeze, dead, white, boo, tissue|m
A shy volcano|lava, mountain, erupt, blush, hot|m
A snail in a race|slow, fast, shell, run, win|e
A chair with feelings|sit, sad, legs, emotions, wood|h
A cloud on holiday|sky, rain, beach, white, travel|m
A pigeon with a passport|bird, travel, fly, border, document|m
A talking fridge|cold, food, speak, kitchen, door|e
A robot in love|machine, heart, metal, romantic, feel|e
A dinosaur in a lift|extinct, big, button, floor, building|m
Shoes that complain|feet, walk, smell, talk, laces|m
An invisible sandwich|see, bread, eat, cheese, nothing|m
A moon made of cheese|space, night, yellow, mouse, round|e
A sock detective|foot, crime, missing, pair, clue|h
A king without a chair|crown, throne, stand, queen, royal|m
A fish afraid of water|swim, sea, wet, scared, drown|e
A pillow fight in space|bed, stars, feathers, float, astronaut|m
A cow on a bicycle|milk, ride, wheels, moo, pedal|e
A teapot orchestra|music, tea, play, whistle, concert|h
A lazy superhero|save, cape, sleep, strong, tired|m
A crocodile with braces|teeth, dentist, smile, metal, bite|m
A wizard who lost his glasses|magic, see, wand, eyes, blind|m
A snowman in July|summer, melt, cold, carrot, hot|e
A banana phone|yellow, call, fruit, peel, ring|e
A haunted toaster|bread, ghost, breakfast, scary, kitchen|m
A bear at the hairdresser|cut, fur, scissors, honey, salon|m
An argument between two spoons|fork, soup, fight, eat, kitchen|h
The last slice of happiness|cake, piece, happy, joy, eat|h`
};
/** @type {{id:number, category:string, word:string, no:string[], level:"e"|"m"|"h"}[]} */
export const CARDS = [...Object.entries(TEXT), ...Object.entries(WORDS)].flatMap(([category, text]) => text.trim().split("\n").map((line) => { const [word, no, level] = line.split("|"); return { category, word, no: no.split(", "), level }; })).map((c, i) => ({ id: i + 1, ...c }));
