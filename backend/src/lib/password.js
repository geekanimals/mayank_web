import crypto from "node:crypto";

/*
  Password hashing with Node's built-in scrypt (no extra package).
  Stored as: scrypt$N$r$p$salt$hash  (salt and hash in base64)
*/
const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

const scrypt = (password, salt, n, r, p) =>
  new Promise((resolve, reject) =>
    crypto.scrypt(password, salt, KEYLEN, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key)))
  );

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(String(password), salt, N, R, P);
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, "base64");
  const key = await scrypt(String(password), Buffer.from(salt, "base64"), Number(n), Number(r), Number(p));
  return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}

/* A hash to compare against when the email has no password, so timing doesn't reveal it */
let dummy = "";
export async function dummyVerify(password) {
  if (!dummy) dummy = await hashPassword(crypto.randomBytes(12).toString("hex"));
  await verifyPassword(password, dummy);
  return false;
}

/* Returns an error message, or "" when the password is acceptable */
export function passwordProblem(password, email = "") {
  const p = String(password || "");
  if (p.length < 8) return "Use at least 8 characters.";
  if (p.length > 200) return "That password is too long.";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "Use at least one letter and one number.";
  if (email && p.toLowerCase().includes(String(email).split("@")[0].toLowerCase()) && String(email).split("@")[0].length >= 4) {
    return "Don't use your email name in the password.";
  }
  if (["password1", "12345678a", "qwerty123", "abc12345"].includes(p.toLowerCase())) return "That password is too easy to guess.";
  return "";
}
