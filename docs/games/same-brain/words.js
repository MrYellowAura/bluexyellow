/** Start words: 200 in each language, 40 for each mood. The Kurdish list is also in KURDISH_REVIEW.md for the owner to check. */
const list = (text) => text.trim().split(/\s*,\s*/);
export const MOODS = { food: "Food", places: "Places", feelings: "Feelings", us: "Us", memories: "Our Memories" };
export const WORDS = {
  food: {
    en: list(`Bread, Tea, Coffee, Milk, Yoghurt, Cheese, Honey, Rice, Soup, Pizza, Noodles, Chocolate, Cake, Ice cream, Strawberry, Watermelon, Lemon, Apple, Banana, Pomegranate, Olive, Garlic, Onion, Potato, Tomato, Pepper, Salt, Sugar, Butter, Egg, Fish, Chicken, Popcorn, Pancake, Cookie, Jam, Cinnamon, Mint, Walnut, Barbecue`),
    ckb: list(`نان, چا, قاوە, شیر, ماست, پەنیر, هەنگوین, برنج, یاپراخ, کەباب, دۆڵمە, کوبە, ترێ, هەنار, سێو, پرتەقاڵ, مۆز, شووتی, هەنجیر, زەیتوون, خەیار, تەماتە, پیاز, سیر, پەتاتە, بیبەر, خوێ, شەکر, شۆکولاتە, کێک, بەستەنی, دۆ, ماسی, مریشک, هێلکە, شۆربا, گوێز, لیمۆ, فستق, بادەم`)
  },
  places: {
    en: list(`Beach, Mountain, Forest, River, Lake, Island, Desert, City, Village, Garden, Park, Bridge, Castle, Museum, Library, School, Airport, Station, Hotel, Market, Bakery, Café, Restaurant, Cinema, Stadium, Hospital, Kitchen, Bedroom, Balcony, Rooftop, Street, Tunnel, Cave, Waterfall, Harbour, Farm, Lighthouse, Playground, Theatre, Elevator`),
    ckb: list(`ماڵ, شار, گوند, چیا, دەریا, ڕووبار, باخ, دارستان, بازاڕ, قوتابخانە, زانکۆ, کتێبخانە, چێشتخانە, چایخانە, فڕۆکەخانە, نەخۆشخانە, شەقام, پرد, کۆڵان, قەڵا, مۆزەخانە, سینەما, یاریگا, پارک, کەنار, دوورگە, بیابان, ئەشکەوت, تاڤگە, دۆڵ, ژوور, مەتبەخ, بالکۆن, سەربان, حەوشە, باخچە, نانەواخانە, دووکان, وێستگە, دەریاچە`)
  },
  feelings: {
    en: list(`Love, Joy, Fear, Hope, Calm, Anger, Shy, Surprise, Lonely, Trust, Brave, Bored, Proud, Regret, Jealous, Curious, Nervous, Relief, Grateful, Freedom, Peace, Silence, Tired, Excited, Worry, Kindness, Heartbreak, Patience, Laughter, Tears, Dream, Comfort, Awkward, Stubborn, Homesick, Butterflies, Goosebumps, Wonder, Courage, Mischief`),
    ckb: list(`خۆشەویستی, خۆشی, خەم, ترس, هیوا, ئارامی, تووڕەیی, شەرم, سەرسوڕمان, غەریبی, تەنیایی, متمانە, ئازایەتی, بێزاری, دڵخۆشی, پێکەنین, گریان, خەون, سۆز, ڕێز, شانازی, پەشیمانی, ئیرەیی, دڵنیایی, گومان, حەز, تامەزرۆیی, سوپاس, بەخشین, ئازادی, ئاشتی, بێدەنگی, هەڵچوون, ماندوویی, جۆش, نیگەرانی, میهرەبانی, دڵشکان, چاوەڕوانی, بەختەوەری`)
  },
  us: {
    en: list(`Heart, Hand, Kiss, Hug, Letter, Photo, Song, Dance, Message, Flower, Gift, Promise, Secret, Journey, Future, Sleep, Night, Moon, Star, Sun, Rain, Snow, Candle, Window, Door, Key, Sofa, Film, Game, Phone, Name, Voice, Eyes, Smile, Sunflower, Dolphin, Ring, Morning, Evening, Weekend`),
    ckb: list(`دڵ, دەست, ماچ, باوەش, نامە, وێنە, گۆرانی, سەما, پەیام, گوڵ, دیاری, بەڵێن, نهێنی, سەفەر, داهاتوو, خەو, شەو, مانگ, ئەستێرە, خۆر, باران, بەفر, مۆم, پەنجەرە, دەرگا, کلیل, قەنەفە, فیلم, یاری, تەلەفۆن, ناو, دەنگ, چاو, بزە, گوڵەبەڕۆژە, دۆلفین, ئەڵقە, بەیانی, ئێوارە, هەینی`)
  },
  memories: {
    en: list(`Childhood, Teacher, Friend, Grandmother, Grandfather, Birthday, Holiday, Wedding, Picnic, Bonfire, Toy, Ball, Bicycle, Cartoon, Story, Book, Backpack, Shoes, Summer, Winter, Spring, Autumn, First day, Car, Train, Plane, Road, Bird, Cat, Dog, Swing, Kite, Camera, Diary, Costume, Concert, Haircut, Umbrella, Postcard, Pillow`),
    ckb: list(`منداڵی, قوتابی, مامۆستا, هاوڕێ, داپیرە, باپیر, دایک, باوک, خوشک, برا, نەورۆز, جەژن, زەماوەند, هەڵپەڕکێ, سەیران, ئاگر, بووکەڵە, تۆپ, پاسکیل, کارتۆن, چیرۆک, کتێب, جانتا, پێڵاو, کراس, هاوین, زستان, بەهار, پایز, پشوو, یەکەم ڕۆژ, لەدایکبوون, ئۆتۆمبێل, شەمەندەفەر, فڕۆکە, ڕێگا, گەشت, باڵندە, پشیلە, سەگ`)
  }
};
/** All words for a mood ("any" for every mood) and a language ("en", "ckb" or "mixed"). */
export function wordsFor(mood, language) {
  const groups = mood === "any" ? Object.values(WORDS) : [WORDS[mood]];
  return groups.flatMap((g) => (language === "mixed" ? [...g.en, ...g.ckb] : g[language]));
}
