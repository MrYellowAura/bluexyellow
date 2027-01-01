# Sunflowers and Dolphins: four quick games

Add these four games. Follow `AGENTS.md`, `RULES.md` and `ADD_A_GAME.md`. Build all four without stopping, in this order, and test each one before starting the next.

- **[LOCKED]** comes from the owner. Ask before changing it.
- **[DEFAULT]** fills a gap, and can be adjusted.

| Order | Game | Type | Length |
|---|---|---|---|
| 1 | **Popcorn** | Against each other | 3 to 5 min |
| 2 | **Last Letter** | Against or together | 3 to 5 min |
| 3 | **Who's More Likely** | Together | 3 to 5 min |
| 4 | **Worst Advice** | Together | 5 to 10 min |

**For all four**
- Playable with **text and touch only**, without a voice call, on phones and laptops.
- Last Letter is **English only**. In Worst Advice, players may write their answers in any language, so use `dir="auto"` there.
- Secret choices use the shared lock and reveal system. Random results use secret numbers from **both** players, so neither device can know them early.
- Timers run on each player's own device and never include internet delay. Pause when someone disconnects.
- Each game has its own art style, sounds, card and `README.md`. Create all assets yourself.
- Do not save written answers on the server.

---

# 1. Popcorn 🍿

**Style:** an old cinema at night, warm red and gold, with a bowl that becomes alarmingly full.

### Rules [LOCKED]
- Players take turns adding **1, 2 or 3** pieces to one bowl.
- Whoever makes it overflow loses the round.

### Details [DEFAULT]
- **Nobody knows when it will overflow.** If the limit were known, the game could be solved with simple maths.
- **Bigger risks earn more:** adding 1, 2 or 3 pieces gives **1, 2 or 4 points**. Without this, adding 1 would always be the safest choice, and the game would be boring.
- If the bowl overflows on your turn, you **lose all your points from this round**, and the other player keeps theirs.
- The bowl becomes dangerous at a **hidden moment**, different every round, somewhere after 4 to 16 pieces. From then on, every piece has a chance to overflow, starting at 10% and growing by 4% with each piece. The hidden moment comes from both players' secret numbers, and neither device may know it during the round. If that cannot be done safely, decide the risk piece by piece instead, and keep the same average.
- Pieces fall one at a time, and the result of each is decided only after the player has confirmed the amount.
- The first to **30 points** wins. The loser of a round starts the next one.
- The bowl becomes fuller and creaks more with every piece, but this shows only how many pieces are inside. It must not reveal whether the dangerous part has begun.
- **Once per game:** "You have some" makes the other player add 2 on their next turn.
- **Test:** simulate careful, greedy and mixed players. In a first test of these numbers, always adding 1 and always adding 3 both lost clearly to players who start bold and slow down at the right time. Keep it that way: the question should always be *when to slow down*.

---

# 2. Last Letter 🔤

**Style:** a small train, where every word is a new carriage connected by its letters.

### Rules [LOCKED]
- Each new word must start with the **last letter of the word before**.
- Each player has **10, 15 or 20 seconds** to write the next word, chosen by the host.
- **English only.**

### Details [DEFAULT]
- If time runs out, you lose one of your **3 hearts**. The other player continues with any word.
- Each word can be used once. At least 2 letters. Single words only.
- Only the letters A to Z. Capital letters do not matter.
- There is no complete dictionary, so do not pretend to check every word. The other player can press **"Is that a word?"** within 5 seconds, which pauses the timer. The writer explains it in a few words, and the other accepts or refuses it kindly. Three refusals per player in each game.
- **Joker:** once per game, use the second-last letter.
- **Together mode:** build the longest train before time runs out, and beat your record.
- Optional theme: animals, food, places or names.

**Fun:** the train moves faster as the timer runs down. At the end it travels past with every word as a carriage.

---

# 3. Who's More Likely 👉👈

**Style:** a glossy TV quiz show with two little thrones, one blue and one yellow.

### Rules [LOCKED: keep it simple, like the real game]
1. A statement appears: "Who's more likely to...?"
2. Both secretly tap **Me** or **You**.
3. Both votes are revealed together.
4. Next statement.

**Nothing else.** No court, defences, writing, voting again, points or losing.

### Details [DEFAULT]
- 10 statements by default, also 5, 20 or endless. No timer. Skip is always allowed.
- If both chose the same person, that person gets a tiny crown. If not, the game shows a short funny line, such as "Interesting..." or "One of you is lying".
- The next statement starts when either player taps **Next**, so there is time to laugh and use the quick reactions.
- Write **128 statements** in 4 groups of 32: Everyday, Silly, Romantic and Future. Avoid insults, bodies, money problems, former partners and real illness.

**Examples of the right quality**
- ...say "I'm five minutes away" while still in bed?
- ...start crying at a film about a lost dog?
- ...apologise to a chair?
- ...bring home an animal without asking?
- ...get lost with the map open?

**Results:** how often you agreed, and who got the most crowns.

---

# 4. Worst Advice 📞

**Style:** a badly printed 1970s advice magazine, with odd collages and a very confident cat as the editor.

### Rules [LOCKED]
- The game shows a problem. Both players write the **worst possible advice**, and choose the funniest.

### Details [DEFAULT]
- Both write at the same time, up to 160 characters. Time: 60 s, 90 s (default) or unlimited.
- Both answers are revealed together as printed letters.
- With two players, choosing a winner would mean voting for yourself. Instead, **each gives the other's advice 1, 2 or 3 laughs** 😂. Ratings are secret until both are finished.
- 5 rounds by default, also 3 or 10.

**Modes**

| Mode | How it works |
|---|---|
| **Same Problem** (default) | Both answer the same problem |
| **Make It Worse** | One gives advice, and the other writes what happened after following it. Then change roles |
| **Dear Us** | Each writes a small, silly problem of their own for the other to answer |

- Write **128 problems** that are ordinary, strange or dramatic, but never about real danger, illness, violence or abuse.

**Examples of the right quality**
- "My neighbour's rooster thinks I'm its mother."
- "I waved back at someone who wasn't waving at me. Do I move to another country?"
- "I told my boss I speak Italian. The Italians arrive tomorrow."
- "My houseplant looks disappointed in me."

**Results:** a magazine cover with the best advice, a laugh total, and the editor cat's terrible final opinion. Players can download it as a picture.

---

# 5. Finished when

- [ ] All four games work from beginning to end with two browser windows, on phone and laptop sizes.
- [ ] The Popcorn simulation was run, and the results are written in its `README.md`.
- [ ] Automatic tests count 128 statements and 128 problems, all different.
- [ ] Last Letter accepts only words that start with the correct letter and were not used before.
- [ ] No secret choice or random result reaches a device early.
- [ ] Refresh, reconnect, timers running out and Skip all work.
- [ ] Every older game and the lobby still work.
- [ ] `GAMES.md` and `PROJECT_LOG.md` are updated, and the work is committed.

**Report:** what was built, what was tested, what was not, and any numbers that were changed for balance.
