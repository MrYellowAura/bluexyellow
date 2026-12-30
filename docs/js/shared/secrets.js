/** Lock, reveal and check a secret. See RULES.md, section 5. */
import { sha256 } from "./sha256.js";
import { randomId } from "./random.js";

/** JSON keeps the parts separate, so two different secrets can never give the same text. */
export function lockHash(matchId, player, label, secret, salt) {
  return sha256(JSON.stringify([matchId, player, label, secret, salt]));
}
export const newSalt = () => randomId(16);
export const isHash = (x) => typeof x === "string" && /^[a-f0-9]{64}$/.test(x);
export const isSalt = (x) => typeof x === "string" && /^[a-f0-9]{32,128}$/.test(x);
