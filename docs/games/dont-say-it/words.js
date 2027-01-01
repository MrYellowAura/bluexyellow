/**
 * 744 everyday words. Together with the 256 of cards.js there are 1000.
 * "word | five related words that are forbidden | e, m or h" (easy, medium, hard). The order gives the number, so add new words only at the very end.
 */
export const WORDS = {
  animals: `Dog|bark, pet, puppy, bone, tail|e
Horse|ride, saddle, race, farm, gallop|e
Cow|milk, farm, moo, grass, beef|e
Sheep|wool, farm, white, lamb, count|e
Goat|beard, horns, milk, mountain, climb|m
Pig|pink, mud, farm, bacon, dirty|e
Chicken|egg, farm, wings, bird, rooster|e
Duck|pond, quack, bird, swim, yellow|e
Rabbit|ears, carrot, hop, bunny, Easter|e
Mouse|cheese, small, trap, computer, tail|e
Lion|king, mane, roar, jungle, Africa|e
Tiger|stripes, orange, jungle, big, roar|e
Bear|honey, brown, forest, sleep, teddy|e
Monkey|banana, tree, climb, funny, tail|e
Giraffe|neck, tall, long, Africa, spots|e
Zebra|stripes, black, white, horse, Africa|e
Kangaroo|jump, Australia, pouch, baby, pocket|e
Panda|bamboo, China, black, white, bear|e
Koala|Australia, tree, sleep, leaves, grey|m
Wolf|howl, pack, moon, dog, forest|e
Fox|red, clever, tail, forest, hunt|e
Deer|antlers, forest, hunt, brown, horns|m
Squirrel|nuts, tree, tail, park, climb|m
Shark|teeth, ocean, fin, fish, attack|e
Whale|big, ocean, blue, mammal, water|e
Crab|claws, beach, sideways, red, shell|m
Jellyfish|sting, sea, transparent, swim, float|m
Starfish|five, sea, arms, sand, beach|m
Seahorse|ocean, small, father, swim, tail|h
Turtle|slow, shell, green, old, sea|e
Snake|poison, long, bite, hiss, legs|e
Lizard|reptile, tail, green, small, wall|m
Spider|web, eight, legs, scary, bug|e
Ant|small, work, colony, insect, queen|e
Ladybird|red, spots, insect, black, luck|m
Worm|ground, apple, rain, fishing, bird|m
Scorpion|sting, tail, desert, poison, zodiac|m
Eagle|bird, fly, America, mountain, big|m
Swan|white, lake, neck, bird, elegant|m
Peacock|feathers, tail, colourful, blue, bird|m
Flamingo|pink, leg, bird, stand, water|m
Ostrich|bird, big, run, sand, head|m
Pigeon|bird, city, grey, letter, bread|m
Seagull|beach, bird, chips, steal, sea|m
Crow|black, bird, clever, loud, fly|m
Hamster|wheel, cage, pet, cheeks, small|m
Goldfish|bowl, orange, memory, pet, water|m
Donkey|stubborn, horse, ears, farm, carry|m
Dinosaur|extinct, old, big, bones, museum|e
Gorilla|ape, strong, chest, big, jungle|m
Rhino|horn, grey, big, Africa, nose|m
Hippo|water, big, mouth, grey, Africa|m
Leopard|spots, cat, fast, fur, hunt|m
Seal|ocean, clap, ball, ice, black|m
Caterpillar|butterfly, leaf, green, worm, change|m
Firefly|light, night, insect, glow, summer|h
Hummingbird|small, fast, wings, flower, nectar|h
Moth|light, butterfly, night, lamp, clothes|h
Kitten|cat, baby, small, cute, milk|e
Nest|bird, eggs, tree, home, twigs|m
Feather|bird, light, pillow, wing, tickle|m
Paw|dog, foot, cat, print, claws|m`,
  meals: `Apple|red, fruit, tree, pie, doctor|e
Orange|fruit, colour, juice, round, vitamin|e
Strawberry|red, fruit, cream, seeds, jam|e
Grapes|wine, bunch, fruit, purple, green|e
Cherry|red, small, fruit, pair, top|e
Pineapple|yellow, pizza, crown, tropical, fruit|e
Coconut|palm, milk, white, hard, tropical|e
Mango|tropical, orange, sweet, fruit, juice|m
Peach|fruit, soft, fuzzy, orange, skin|m
Pear|fruit, green, apple, shape, tree|m
Fig|fruit, tree, purple, dried, seeds|h
Dates|palm, sweet, fruit, Ramadan, brown|m
Kiwi|green, fruit, fuzzy, New Zealand, seeds|m
Carrot|orange, rabbit, vegetable, eyes, snowman|e
Potato|fries, chips, vegetable, mashed, peel|e
Tomato|red, ketchup, salad, sauce, vegetable|e
Cucumber|green, salad, pickle, vegetable, eyes|e
Mushroom|forest, umbrella, poisonous, soup, pizza|m
Corn|yellow, field, popcorn, vegetable, butter|m
Pumpkin|Halloween, orange, pie, big, carve|e
Aubergine|purple, vegetable, fry, emoji, eggplant|m
Broccoli|green, vegetable, tree, healthy, children|m
Lettuce|green, salad, leaf, burger, vegetable|m
Spinach|green, leaf, vegetable, strong, iron|m
Chilli|hot, red, spicy, burn, pepper|m
Rice|white, Asia, grain, boil, plate|e
Bread|bakery, flour, slice, butter, toast|e
Butter|bread, yellow, milk, spread, knife|e
Cheese|milk, yellow, mouse, pizza, holes|e
Milk|cow, white, drink, baby, cereal|e
Yoghurt|milk, white, sour, spoon, fruit|e
Cream|white, whipped, milk, cake, coffee|m
Jam|strawberry, bread, sweet, jar, fruit|m
Cereal|breakfast, milk, bowl, morning, box|e
Omelette|egg, breakfast, pan, fry, cheese|m
Sandwich|bread, lunch, cheese, slices, between|e
Burger|meat, bun, fries, fast food, cheese|e
French fries|potato, salt, ketchup, burger, oil|e
Hot dog|sausage, bun, mustard, ketchup, animal|e
Spaghetti|Italy, long, pasta, sauce, fork|e
Sushi|Japan, fish, rice, raw, roll|e
Steak|meat, cow, grill, rare, knife|m
Fried chicken|wings, crispy, bucket, oil, bird|m
Salad|green, healthy, vegetables, bowl, tomato|e
Dumpling|dough, steam, filling, China, meat|h
Falafel|chickpeas, fried, balls, sandwich, Arabic|m
Hummus|chickpeas, dip, bread, tahini, cream|m
Baklava|sweet, nuts, honey, layers, pistachio|m
Doughnut|hole, sugar, round, police, sweet|e
Biscuit|tea, sweet, crunchy, cookie, chocolate|e
Cake|birthday, sweet, candles, party, bake|e
Cupcake|small, sweet, icing, bake, muffin|m
Lollipop|stick, sweet, lick, candy, round|e
Chewing gum|bubble, mint, teeth, mouth, sticky|e
Candyfloss|pink, sugar, fair, cloud, stick|m
Waffle|squares, syrup, breakfast, Belgium, batter|m
Crisps|potato, bag, salty, crunchy, snack|m
Almond|nut, milk, brown, eyes, tree|m
Walnut|nut, brain, shell, tree, crack|m
Pistachio|nut, green, shell, ice cream, salty|m
Cinnamon|spice, stick, brown, roll, bark|m
Mint|green, leaf, fresh, tea, toothpaste|m
Vinegar|sour, salad, oil, smell, acid|h
Ketchup|red, tomato, fries, sauce, bottle|e
Lemonade|drink, sour, yellow, summer, sugar|e
Milkshake|drink, ice cream, straw, thick, strawberry|m
Smoothie|fruit, blend, drink, healthy, banana|m
Dessert|sweet, after, dinner, cake, last|m
Lunch|noon, eat, meal, midday, dinner|e
Barbecue|grill, meat, smoke, summer, fire|e`,
  people: `Doctor|hospital, sick, medicine, nurse, patient|e
Nurse|hospital, doctor, care, white, injection|e
Dentist|teeth, pain, drill, mouth, chair|e
Teacher|school, students, class, learn, lesson|e
Student|school, study, learn, exam, university|e
Farmer|animals, field, tractor, grow, land|e
Baker|bread, oven, flour, cake, early|e
Waiter|restaurant, food, serve, table, order|e
Butcher|meat, knife, shop, cut, cow|m
Police officer|thief, arrest, uniform, law, car|e
Thief|steal, police, rob, night, mask|e
Firefighter|water, red, hose, rescue, burn|e
Pilot|plane, fly, sky, airport, captain|e
Astronaut|space, moon, rocket, star, suit|e
Sailor|ship, sea, boat, captain, navy|m
Driver|car, wheel, road, taxi, licence|e
Mechanic|car, repair, engine, garage, tools|m
Plumber|water, pipes, toilet, leak, fix|m
Carpenter|wood, table, hammer, saw, build|m
Architect|building, draw, plan, design, house|m
Hairdresser|cut, hair, scissors, salon, style|e
Tailor|clothes, sew, needle, suit, measure|m
Singer|song, voice, music, stage, microphone|e
Dancer|music, move, ballet, stage, feet|e
Actor|film, play, famous, stage, role|e
Painter|brush, colours, art, wall, picture|e
Photographer|camera, picture, smile, wedding, flash|e
Writer|book, pen, story, author, novel|e
Poet|rhyme, verse, words, love, write|m
Journalist|news, newspaper, interview, write, report|m
Judge|court, law, hammer, guilty, decide|m
Lawyer|court, law, judge, defend, crime|m
Soldier|war, army, gun, fight, uniform|m
Spy|secret, agent, hide, watch, disguise|m
Detective|crime, clue, solve, mystery, police|m
Magician|trick, hat, rabbit, wand, cards|e
Clown|circus, red, nose, funny, makeup|e
King|crown, queen, throne, royal, castle|e
Queen|crown, king, royal, chess, bee|e
Prince|king, son, royal, young, castle|e
Princess|dress, prince, castle, crown, royal|e
Baby|cry, small, born, milk, nappy|e
Twins|two, same, brother, sister, identical|e
Grandfather|old, father, family, beard, stories|e
Grandmother|old, mother, cook, family, love|e
Mother|father, parent, woman, child, love|e
Father|mother, parent, man, child, daddy|e
Brother|sister, boy, family, sibling, parents|e
Sister|brother, girl, family, sibling, parents|e
Uncle|aunt, father, brother, family, cousin|m
Bride|white, dress, wedding, groom, marry|e
Groom|suit, bride, wedding, marry, husband|m
Husband|wife, married, man, ring, wedding|e
Wife|husband, married, woman, ring, wedding|e
Best friend|together, trust, close, always, secrets|e
Guest|visit, home, invite, party, host|m
Stranger|unknown, person, danger, meet, talk|m
Boss|work, office, chief, job, leader|e
Babysitter|children, parents, evening, watch, money|m
Tourist|travel, camera, visit, country, holiday|m
Hero|save, brave, cape, villain, strong|e
Genius|clever, brain, think, smart, idea|m
Liar|truth, false, nose, honest, trust|m
Gossip|talk, people, secret, rumour, behind|h
Millionaire|money, rich, bank, lottery, lots|m`,
  body: `Nose|smell, face, breathe, middle, sneeze|e
Eye|see, look, blue, face, blink|e
Ear|hear, listen, head, sound, music|e
Mouth|eat, talk, lips, teeth, open|e
Tongue|taste, mouth, lick, pink, language|e
Teeth|white, brush, mouth, dentist, bite|e
Hair|head, long, brush, cut, blonde|e
Beard|face, man, shave, chin, long|e
Moustache|lip, face, man, hair, shave|e
Eyebrow|hair, face, above, raise, pluck|m
Eyelash|long, mascara, hair, blink, wish|m
Chin|face, beard, below, mouth, double|m
Cheek|face, kiss, red, blush, soft|m
Forehead|face, above, kiss, hair, fever|m
Neck|head, scarf, giraffe, necklace, shoulder|m
Shoulder|arm, bag, cry, carry, neck|m
Elbow|arm, bend, middle, joint, table|m
Hand|fingers, five, hold, wave, glove|e
Finger|hand, ring, point, nail, ten|e
Thumb|finger, like, up, hand, suck|m
Fingernail|polish, cut, paint, bite, long|m
Knee|leg, bend, joint, middle, propose|m
Foot|shoe, toes, walk, leg, kick|e
Toe|foot, ten, small, nail, sock|m
Back|behind, spine, pain, front, massage|m
Stomach|food, hungry, belly, pain, full|e
Brain|think, head, smart, mind, zombie|e
Bone|skeleton, dog, white, break, hard|e
Skeleton|bones, dead, Halloween, white, scary|e
Blood|red, vampire, heart, cut, body|e
Muscle|strong, gym, arm, body, train|m
Skin|body, touch, cover, soft, colour|m
Freckles|face, spots, sun, brown, red|h
Dimples|smile, cheeks, cute, face, hole|h
Smile|happy, mouth, teeth, face, photo|e
Wink|eye, one, flirt, close, blink|m
Sneeze|nose, cold, bless, tissue, dust|e
Hiccup|drink, water, breath, scare, sound|m
Yawn|tired, sleep, mouth, bored, contagious|m
Snoring|sleep, loud, night, noise, nose|e
Fever|hot, sick, temperature, ill, thermometer|m
Headache|pain, pill, noise, stress, hurt|e
Broken leg|bone, plaster, walk, hospital, crutches|m
Plaster|cut, sticky, wound, skin, blood|h
Medicine|doctor, sick, pill, pharmacy, health|e
Injection|needle, doctor, arm, pain, vaccine|m
Tattoo|ink, skin, needle, forever, draw|m
Perfume|smell, bottle, spray, nice, gift|e
Lipstick|red, mouth, makeup, kiss, colour|e
Haircut|scissors, short, salon, new, barber|e
Massage|back, relax, hands, oil, rub|m`,
  clothes: `Shirt|button, wear, collar, sleeves, top|e
Trousers|legs, wear, jeans, belt, pockets|e
Jeans|blue, denim, trousers, pocket, wear|e
Dress|woman, wear, long, wedding, skirt|e
Skirt|short, wear, girl, legs, dress|m
Jacket|warm, wear, coat, leather, zip|e
Coat|winter, warm, long, wear, jacket|e
Jumper|wool, warm, winter, knit, sweater|m
Hoodie|head, pocket, warm, boyfriend, steal|m
Scarf|neck, warm, winter, wool, wrap|e
Gloves|hands, winter, warm, fingers, cold|e
Hat|head, wear, sun, cap, magician|e
Socks|feet, pair, shoes, lost, warm|e
Shoes|feet, wear, pair, walk, laces|e
Boots|feet, winter, rain, leather, cowboy|m
High heels|shoes, tall, woman, pain, party|m
Sandals|summer, feet, beach, open, shoes|m
Trainers|sport, run, shoes, laces, gym|m
Shoelace|tie, knot, string, bow, trip|m
Belt|trousers, waist, hold, leather, buckle|m
Button|shirt, press, round, sew, lift|m
Zip|jacket, trousers, up, close, stuck|m
Pocket|trousers, money, phone, hand, jeans|e
Tie|neck, suit, man, office, knot|m
Suit|formal, man, black, wedding, jacket|m
Pyjamas|sleep, night, bed, wear, soft|e
Swimsuit|pool, beach, water, summer, bikini|e
Uniform|school, same, police, wear, work|m
Costume|Halloween, party, dress, pretend, wear|m
Mask|face, hide, hero, cover, party|e
Glasses|eyes, see, read, wear, nose|e
Sunglasses|eyes, dark, summer, cool, beach|e
Watch|time, wrist, hand, clock, look|e
Ring|finger, wedding, gold, diamond, propose|e
Necklace|neck, gold, jewellery, chain, pearl|e
Earrings|ears, jewellery, pair, gold, hole|e
Bracelet|wrist, arm, gold, jewellery, friendship|m
Crown|king, queen, gold, head, royal|e
Diamond|ring, expensive, stone, shine, forever|e
Handbag|woman, carry, shoulder, lipstick, leather|e
Backpack|school, carry, books, shoulders, travel|e
Wallet|money, cards, pocket, leather, lose|e
Wig|hair, fake, head, bald, clown|m
Apron|kitchen, cook, tie, clean, wear|h
Laundry|clothes, wash, dirty, machine, basket|m
Size|big, small, clothes, large, measure|h`,
  house: `Bed|sleep, pillow, night, blanket, lie|e
Chair|sit, table, legs, wood, back|e
Table|eat, legs, chair, wood, dinner|e
Door|open, close, key, knock, handle|e
Window|glass, open, look, curtain, light|e
Wall|brick, room, paint, picture, side|e
Roof|top, house, rain, above, cover|e
Floor|ground, walk, carpet, clean, under|e
Carpet|floor, fly, soft, Aladdin, rug|e
Ceiling|above, room, lamp, up, top|m
Kitchen|cook, food, room, oven, fridge|e
Bathroom|shower, toilet, room, wash, mirror|e
Bedroom|sleep, room, night, pillow, private|e
Garden|flowers, grass, plants, outside, green|e
Garage|car, park, house, door, repair|e
Attic|roof, old, top, boxes, dusty|m
Basement|under, dark, house, below, scary|m
Fireplace|warm, wood, winter, chimney, burn|m
Chimney|smoke, roof, Santa, fire, brick|m
Wardrobe|clothes, hang, doors, big, closet|m
Drawer|open, socks, pull, desk, inside|m
Shelf|books, wall, put, wood, high|m
Oven|hot, bake, cake, kitchen, cook|e
Microwave|hot, fast, food, heat, kitchen|e
Kettle|water, boil, tea, hot, kitchen|e
Frying pan|egg, oil, kitchen, cook, handle|m
Knife|cut, sharp, fork, kitchen, blade|e
Spoon|soup, fork, eat, stir, tea|e
Plate|food, round, eat, dish, flat|e
Cup|tea, drink, coffee, handle, mug|e
Bottle|water, drink, glass, plastic, open|e
Jar|glass, jam, lid, open, honey|m
Blender|mix, smoothie, kitchen, fruit, loud|m
Sink|water, wash, dishes, tap, kitchen|m
Bathtub|water, bubbles, relax, wash, duck|e
Soap|wash, clean, bubbles, hands, slippery|e
Shampoo|hair, wash, shower, bottle, foam|e
Towel|dry, wet, shower, beach, bathroom|e
Toilet paper|roll, white, bathroom, wipe, soft|e
Comb|hair, teeth, tangle, brush, barber|m
Hairdryer|hot, air, wet, blow, loud|m
Scissors|cut, paper, sharp, rock, hair|e
Needle|thread, sew, sharp, injection, haystack|m
Hammer|nail, hit, tool, wood, heavy|e
Nail|hammer, finger, wall, polish, metal|m
Ladder|climb, up, steps, tall, luck|e
Screwdriver|tool, turn, fix, metal, drill|m
Rope|pull, tie, long, climb, knot|m
Glue|stick, paper, together, bottle, fix|m
Broom|sweep, witch, floor, fly, clean|e
Mop|floor, water, clean, wet, bucket|m
Bucket|water, carry, sand, mop, handle|m
Iron|clothes, hot, flat, wrinkle, steam|m
Fan|air, cool, hot, summer, blow|e
Air conditioner|cold, summer, cool, room, hot|m
Heater|warm, winter, cold, room, hot|m
Light bulb|lamp, idea, glass, bright, electric|m
Torch|light, dark, battery, hand, camping|m
Battery|power, phone, charge, empty, energy|e
Clock|time, wall, hour, tick, hands|e
Vase|flowers, water, glass, break, table|m
Picture frame|photo, wall, hang, wood, glass|m
Teddy bear|soft, child, toy, hug, sleep|e
Doll|toy, girl, dress, play, plastic|e
Balloon|air, party, pop, colourful, float|e
Gift|birthday, box, wrap, surprise, give|e
Box|cardboard, square, open, inside, gift|m
Dust|clean, dirty, sneeze, grey, old|h
Home|house, live, family, sweet, return|e`,
  towns: `City|big, buildings, people, town, streets|e
Village|small, farm, houses, people, country|e
Castle|king, old, stone, princess, tower|e
Church|pray, cross, bells, Christian, Sunday|e
Mosque|pray, Islam, minaret, Friday, Muslim|e
Park|trees, play, green, bench, walk|e
Playground|children, swing, slide, school, fun|e
Restaurant|food, waiter, menu, eat, order|e
Café|coffee, cake, drink, meet, tea|e
Bakery|bread, cake, flour, smell, morning|e
Pharmacy|medicine, pills, doctor, sick, buy|m
Bank|money, card, save, rob, account|e
Post office|letter, stamp, package, send, mail|m
Police station|officer, arrest, jail, crime, thief|m
Prison|criminal, bars, lock, escape, years|e
Court|judge, law, tennis, lawyer, crime|h
Factory|machines, workers, smoke, make, products|m
Farm|animals, cow, field, tractor, country|e
Forest|trees, green, wolf, walk, wood|e
Cave|dark, bats, stone, inside, mountain|m
River|water, flow, fish, bridge, long|e
Lake|water, swim, boat, fish, round|e
Ocean|water, blue, big, fish, waves|e
Swimming pool|water, summer, blue, dive, chlorine|e
Harbour|ships, boats, sea, anchor, fishing|m
Theatre|stage, play, actor, tickets, curtain|m
Circus|clown, tent, animals, acrobat, show|e
Stadium|football, fans, match, big, sport|m
Gym|sport, muscles, train, weights, fit|e
University|study, students, degree, professor, exam|m
Classroom|teacher, students, board, school, desk|e
Office|work, computer, desk, boss, job|e
Petrol station|car, fuel, fill, gas, pump|m
Bus stop|wait, driver, street, bench, ticket|m
Underground|train, city, tunnel, metro, below|m
Tunnel|dark, train, mountain, through, light|m
Roundabout|cars, circle, drive, road, traffic|h
Motorway|fast, cars, road, drive, highway|m
Tower|tall, high, Eiffel, building, top|e
Skyscraper|tall, building, city, high, floors|m
Graveyard|dead, stone, buried, ghost, flowers|m
North Pole|cold, ice, Santa, snow, top|m
Jungle|animals, trees, green, wild, lion|m
Oasis|desert, water, palm, camel, green|h
Theme park|ride, roller coaster, fun, queue, ticket|m
Ferris wheel|round, high, fair, ride, view|m
Jewellery shop|gold, ring, buy, diamond, expensive|h
Bookshop|read, buy, novel, shelves, paper|m
Antarctica|cold, penguins, ice, south, snow|m
Paris|France, Eiffel, love, city, French|e
Egypt|pyramids, Nile, desert, Cairo, pharaoh|m
Japan|sushi, Tokyo, Asia, samurai, island|m
Italy|pizza, Rome, pasta, boot, Europe|m
India|curry, Asia, elephant, Bollywood, spicy|m
Brazil|football, carnival, Rio, samba, Amazon|m
Heaven|hell, angel, God, sky, die|h
Kingdom|king, queen, rule, land, castle|h`,
  weather: `Sun|hot, yellow, sky, day, shine|e
Star|sky, night, shine, wish, yellow|e
Sky|blue, clouds, above, fly, sun|e
Cloud|white, sky, rain, fluffy, grey|e
Rain|wet, water, umbrella, cloud, fall|e
Storm|wind, thunder, rain, dangerous, lightning|e
Lightning|thunder, storm, flash, electric, sky|e
Wind|blow, air, kite, cold, strong|e
Tornado|wind, spin, storm, destroy, hurricane|m
Earthquake|shake, ground, building, danger, move|m
Flood|water, rain, too much, river, house|m
Ice|cold, water, frozen, cube, slippery|e
Snowflake|cold, winter, white, unique, fall|m
Snowball|throw, winter, fight, round, cold|e
Avalanche|snow, mountain, fall, danger, ski|h
Spring|season, flowers, winter, warm, March|e
Summer|hot, season, beach, sun, holiday|e
Winter|cold, snow, season, December, coat|e
Flower|garden, smell, petals, colourful, bouquet|e
Rose|red, flower, thorns, love, romantic|e
Tulip|flower, Netherlands, spring, colourful, garden|m
Daisy|flower, white, yellow, petals, loves me|m
Dandelion|blow, wish, yellow, seeds, weed|h
Cactus|desert, green, spikes, plant, water|e
Palm tree|beach, coconut, tropical, tall, island|m
Grass|green, cut, garden, cow, ground|e
Leaf|tree, green, autumn, fall, plant|e
Branch|tree, wood, bird, arm, stick|m
Root|tree, ground, plant, under, carrot|m
Seed|plant, grow, small, flower, ground|m
Thorn|rose, sharp, hurt, plant, prick|h
Stone|hard, rock, throw, grey, ground|e
Sand|beach, desert, castle, yellow, hot|e
Shell|sea, beach, snail, turtle, pearl|m
Pearl|white, oyster, sea, necklace, round|m
Wave|sea, surf, water, hand, hello|e
Fire|hot, burn, red, flame, smoke|e
Smoke|fire, cigarette, grey, chimney, burn|m
Ash|fire, grey, volcano, burn, cigarette|h
Gold|yellow, metal, expensive, ring, medal|e
Silver|second, metal, grey, medal, gold|m
Planet|Earth, space, Mars, round, orbit|e
Earth|planet, world, round, live, blue|e
Mars|red, planet, space, aliens, rocket|m
Galaxy|stars, space, Milky Way, planets, universe|m
Eclipse|sun, moon, dark, cover, glasses|h
Sunrise|morning, early, orange, up, sky|e
Sunset|evening, orange, beach, down, romantic|e
Full moon|night, round, werewolf, bright, sky|m
Night|dark, sleep, moon, day, stars|e
Morning|early, breakfast, sun, wake, coffee|e
Puddle|rain, jump, water, wet, boots|m
Mud|dirty, wet, pig, brown, rain|m
Dew|grass, morning, water, drops, wet|h
Echo|sound, mountain, repeat, voice, again|h
Wood|tree, brown, table, fire, forest|m
Bubble|soap, round, pop, air, blow|e`,
  play: `Football|ball, goal, kick, team, sport|e
Basketball|hoop, orange, tall, throw, bounce|e
Tennis|racket, ball, net, court, yellow|e
Volleyball|net, beach, hands, ball, team|m
Golf|hole, small, club, green, ball|m
Boxing|gloves, fight, ring, punch, hit|e
Bowling|ball, pins, strike, shoes, ten|m
Table tennis|small, paddle, white, bat, net|m
Swimming|water, pool, sport, sea, dive|e
Running|fast, legs, sport, race, walk|e
Marathon|run, long, race, tired, kilometres|m
Cycling|bike, wheels, ride, helmet, sport|e
Skiing|snow, winter, mountain, slope, sport|e
Ice skating|slide, winter, shoes, cold, dance|m
Surfing|waves, board, sea, internet, stand|m
Diving|water, deep, jump, oxygen, fish|m
Fishing|rod, water, catch, boat, hook|e
Hunting|animal, gun, forest, shoot, kill|m
Climbing|mountain, rope, up, high, wall|m
Yoga|stretch, mat, relax, breathe, pose|e
Karate|Japan, belt, fight, kick, black|m
Wrestling|fight, strong, ring, throw, ground|m
Archery|bow, arrow, target, Robin Hood, shoot|m
Gymnastics|flip, flexible, sport, balance, jump|h
Dancing|music, move, party, feet, body|e
Chess|king, queen, board, black, white|e
Playing cards|hearts, king, deck, poker, ace|m
Dice|six, roll, throw, dots, number|m
Puzzle|pieces, picture, together, fit, solve|e
Crossword|letters, newspaper, clues, squares, solve|m
Hide and seek|find, count, children, behind, game|e
Rock paper scissors|hand, stone, game, win, three|m
Truth or dare|question, party, game, brave, challenge|m
Tic-tac-toe|cross, circle, three, row, game|h
Backgammon|dice, board, pieces, old, tea|h
Video game|play, controller, console, computer, level|e
Kite|wind, fly, string, sky, children|e
Swing|playground, push, back, high, tree|m
Slide|playground, down, children, water, fast|m
Trampoline|jump, high, bounce, garden, fun|m
Roller coaster|fast, scream, loop, ride, fun|e
Skateboard|wheels, tricks, park, stand, ride|m
Yo-yo|string, up, down, toy, hand|m
Sandcastle|beach, build, bucket, sea, wet|m
Snowman|winter, carrot, cold, white, build|e
Goalkeeper|ball, hands, gloves, football, save|m
Referee|whistle, card, football, yellow, rules|m
Medal|gold, winner, neck, Olympics, first|m
Trophy|winner, cup, gold, prize, hold|m
Whistle|blow, sound, referee, lips, loud|m
Racket|tennis, hit, ball, strings, hold|h
Helmet|head, bike, safe, protect, motorcycle|m
Treasure hunt|map, gold, pirate, search, find|m
Magic trick|cards, rabbit, show, illusion, hat|m
Winning|lose, first, prize, game, best|e
Losing|win, last, game, sad, find|m
Cheating|test, unfair, rules, lie, game|m
Team|group, together, football, players, work|m`,
  work: `Book|read, pages, library, story, author|e
Pen|write, ink, paper, blue, pencil|e
Pencil|write, draw, wood, eraser, sharpen|e
Eraser|pencil, mistake, rub, pink, remove|m
Paper|white, write, tree, print, sheet|e
Notebook|write, pages, paper, school, lines|m
Ruler|measure, straight, line, school, long|m
Blackboard|chalk, teacher, write, classroom, green|m
Homework|school, teacher, after, exercise, study|e
Exam|test, school, study, questions, grade|e
Mathematics|numbers, calculate, school, plus, algebra|e
History|past, old, war, dates, school|m
Geography|maps, countries, capital, school, world|m
Chemistry|laboratory, science, elements, explosion, atoms|m
Language|speak, words, English, learn, country|m
Alphabet|letters, first, order, ABC, write|e
Dictionary|words, meaning, book, translate, language|m
Calculator|numbers, plus, count, buttons, school|m
Newspaper|read, news, morning, paper, daily|e
Magazine|read, fashion, pages, pictures, monthly|m
Diary|secret, write, daily, private, dear|m
Poem|rhyme, verse, short, write, words|m
Fairy tale|once upon a time, princess, story, children, magic|m
Letter|write, envelope, post, stamp, alphabet|e
Envelope|letter, paper, stamp, post, inside|m
Stamp|letter, post, small, collect, envelope|m
Calendar|days, month, date, year, wall|e
Birthday|cake, year, party, born, gift|e
Weekend|Saturday, Sunday, free, work, Friday|e
Monday|week, first, day, hate, work|e
Holiday|travel, free, beach, summer, work|e
New Year's Eve|midnight, fireworks, December, party, countdown|m
Tomorrow|today, day, next, yesterday, future|m
Yesterday|today, day, past, before, tomorrow|m
Century|hundred, years, long, time, old|h
Minute|sixty, seconds, time, hour, short|m
Money|pay, buy, bank, rich, coins|e
Coin|money, metal, round, flip, small|e
Credit card|pay, plastic, bank, money, number|m
Salary|money, month, work, job, pay|m
Tip|waiter, extra, money, restaurant, give|h
Receipt|paper, shop, buy, price, list|h
Discount|cheap, price, sale, percent, less|m
Meeting|office, talk, boring, people, work|m
Job interview|questions, nervous, company, hire, work|m
Retirement|old, work, stop, free, pension|h
Lottery|win, numbers, money, ticket, luck|m
Queue|wait, line, people, stand, long|m
Printer|paper, ink, office, computer, copy|m
Computer|screen, keyboard, mouse, internet, work|e
Keyboard|type, letters, computer, buttons, piano|e
Laptop|computer, screen, carry, keyboard, work|e
Email|send, message, computer, letter, inbox|e
Signature|name, write, contract, sign, autograph|h
Contract|sign, paper, agree, legal, job|h
Late for work|alarm, run, boss, hurry, morning|m
Lunch break|eat, noon, office, rest, hour|m`,
  travel: `Car|drive, wheels, road, fast, vehicle|e
Bus|driver, big, stop, public, school|e
Bicycle|two, wheels, pedal, ride, helmet|e
Motorcycle|two, wheels, helmet, fast, loud|e
Aeroplane|fly, sky, wings, pilot, airport|e
Helicopter|fly, blades, rescue, air, pilot|e
Rocket|space, moon, astronaut, launch, fast|e
Ship|sea, big, captain, sail, water|e
Boat|water, sail, sea, small, row|e
Submarine|underwater, yellow, sea, periscope, navy|m
Lorry|big, road, driver, heavy, truck|m
Tractor|farm, field, plough, slow, wheels|e
Ambulance|hospital, siren, emergency, sick, fast|e
Fire engine|red, water, ladder, siren, burn|e
Police car|siren, blue, chase, fast, officer|e
Tram|rails, city, electric, street, train|m
Hot-air balloon|fly, basket, sky, fire, float|m
Parachute|jump, plane, fall, sky, open|m
Scooter|two, wheels, stand, city, electric|m
Wheel|round, car, turn, roll, tyre|e
Seat belt|car, safe, buckle, crash, wear|m
Traffic light|red, green, yellow, stop, road|e
Car horn|beep, loud, angry, noise, driver|m
Brake|stop, car, foot, pedal, slow|m
Engine|car, motor, power, loud, oil|m
Flat tyre|car, wheel, air, change, hole|m
Driving licence|car, test, photo, allowed, police|m
Speeding ticket|fast, police, money, car, fine|h
Ticket|buy, cinema, train, paper, entrance|e
Flag|country, colours, wind, pole, wave|e
Compass|north, direction, needle, south, map|m
Camera|photo, picture, flash, smile, lens|e
Postcard|send, picture, holiday, stamp, write|m
Sleeping bag|camping, tent, warm, night, zip|m
Campfire|wood, tent, marshmallow, night, stories|m
Anchor|ship, heavy, sea, metal, drop|m
Sailing|boat, wind, sea, ship, water|m
Cruise|ship, holiday, sea, big, luxury|h
Flight attendant|plane, serve, uniform, safety, drinks|m
Delay|late, wait, train, airport, time|h
Honeymoon|wedding, couple, travel, romantic, married|m
Adventure|exciting, explore, danger, travel, journey|h
Crossroads|choose, street, four, direction, way|h
First class|expensive, plane, seat, luxury, rich|h
Lifejacket|boat, orange, water, float, swim|h
Binoculars|see, far, eyes, bird, close|h`,
  ideas: `Love|heart, feeling, romantic, kiss, couple|e
Heart|love, red, beat, chest, blood|e
Happy|smile, sad, feeling, laugh, good|e
Sad|cry, happy, tears, feeling, unhappy|e
Scared|ghost, afraid, fear, horror, run|e
Tired|sleep, bed, yawn, exhausted, energy|e
Hungry|eat, food, stomach, empty, meal|e
Thirsty|drink, water, dry, desert, mouth|e
Dream|sleep, night, wish, bed, wake|e
Nightmare|sleep, bad, scary, dream, wake|m
Luck|clover, chance, good, seven, win|m
Peace|war, dove, world, quiet, love|m
War|fight, soldier, peace, weapon, army|m
Freedom|prison, choose, bird, America, liberty|h
Friendship|together, trust, people, love, best|m
Lazy|sofa, work, tired, sleep, nothing|m
Clever|smart, brain, intelligent, stupid, think|m
Patience|wait, calm, time, long, angry|h
Pride|lion, rainbow, achievement, feeling, good|h
Embarrassed|red, face, shame, blush, funny|h
Hope|wish, future, believe, good, lose|h
Memory|remember, past, brain, forget, photo|m
Idea|think, light bulb, brain, new, good|m
Mistake|wrong, error, sorry, fix, correct|m
Question|answer, ask, mark, why, what|e
Joke|funny, laugh, tell, humour, comedy|e
Compliment|nice, beautiful, say, praise, good|h
Argument|fight, shout, angry, couple, disagree|m
Marriage|wedding, husband, wife, ring, together|e
Proposal|ring, knee, marry, question, yes|m
Anniversary|year, couple, celebrate, wedding, date|m
Flirting|like, wink, smile, date, cute|m
Cuddle|hug, bed, warm, close, arms|m
Kindness|help, good, nice, heart, people|m
Silence|quiet, sound, noise, loud, speak|m
Wish|star, genie, birthday, candle, want|m
Future|time, past, tomorrow, later, robot|m
Invisible|see, ghost, air, hidden, cloak|m
Forget|remember, memory, lose, think, keys|m
Déjà vu|again, before, feeling, French, same|h
Stubborn|donkey, mind, no, change, listen|h
Crying|tears, sad, baby, eyes, onion|e
Whisper|quiet, ear, secret, voice, speak|m
Shouting|loud, voice, angry, scream, quiet|m
Waiting|time, queue, patient, long, bus|m
Cooking|kitchen, food, recipe, pan, eat|e
Cleaning|dirty, house, dust, tidy, wash|e
Shopping|buy, clothes, money, bags, mall|e
Sleeping|bed, night, tired, dream, eyes|e
Singing|song, voice, music, shower, karaoke|e
Drawing|pencil, paper, picture, art, paint|e
Falling|down, gravity, drop, trip, love|m
Flying|bird, plane, sky, wings, air|e`,
  stories: `Ghost|dead, white, scary, haunted, boo|e
Witch|broom, hat, magic, black, potion|e
Wizard|magic, wand, hat, beard, robe|e
Dragon|fire, fly, wings, knight, big|e
Unicorn|horn, horse, magic, white, rainbow|e
Mermaid|sea, tail, fish, woman, half|e
Fairy|wings, magic, small, wand, tooth|e
Giant|big, tall, huge, beanstalk, person|m
Dwarf|small, Snow White, seven, beard, mine|m
Monster|scary, bed, big, ugly, closet|e
Alien|space, green, planet, UFO, Mars|e
Werewolf|moon, howl, man, full, hairy|m
Mummy|Egypt, pyramid, wrapped, bandage, mother|m
Genie|lamp, three, wishes, Aladdin, blue|m
Knight|armour, sword, horse, castle, dragon|m
Ninja|Japan, black, silent, sword, star|m
Cowboy|hat, horse, west, boots, America|m
Angel|wings, heaven, white, halo, good|e
Devil|hell, red, horns, evil, bad|m
Santa Claus|Christmas, gifts, red, beard, reindeer|e
Christmas tree|green, lights, gifts, December, star|e
Halloween|pumpkin, costume, October, scary, candy|e
Tooth fairy|money, pillow, child, lose, night|m
Cinderella|shoe, midnight, prince, ball, pumpkin|m
Treasure|gold, pirate, map, chest, find|e
Sword|knight, fight, sharp, metal, blade|e
Shield|protect, sword, knight, arm, metal|m
Magic wand|wizard, wave, stick, wish, fairy|m
Crystal ball|future, fortune, glass, see, witch|h
Time machine|past, future, travel, back, invent|m
Magic carpet|Aladdin, fly, rug, ride, Arabic|m
Curse|bad, witch, evil, magic, luck|h
Television|watch, screen, channel, remote, film|e
Telephone|call, ring, speak, number, mobile|e
Radio|music, listen, car, station, news|e
Microphone|sing, voice, stage, loud, speak|m
Loudspeaker|music, sound, noise, party, bass|h
Song|sing, music, lyrics, melody, radio|e
Violin|music, strings, bow, orchestra, wood|m
Flute|music, blow, holes, instrument, silver|m
Trumpet|blow, music, loud, brass, jazz|m
Orchestra|music, conductor, violin, instruments, classical|m
Concert|music, band, stage, tickets, live|m
Lullaby|sleep, baby, song, night, mother|h
Statue|stone, museum, stand, liberty, still|m
Painting|art, colours, wall, museum, brush|e
Fireworks|sky, loud, New Year, colourful, explosion|e
Comedy|funny, laugh, film, joke, show|m
Cliffhanger|end, episode, wait, next, series|h
Meme|funny, internet, picture, share, laugh|m
Podcast|listen, talk, episode, radio, voice|h
Video|watch, film, record, camera, play|m
Internet|online, computer, Wi-Fi, website, connection|m`
};
