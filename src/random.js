// Cryptographically secure randomness for shuffling the deck.
// Never uses Math.random.

const TWO_32 = 2 ** 32;

function cryptoUint32() {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
}

/** Uniform integer in [0, n). Rejection sampling avoids modulo bias. */
export function randomInt(n, getUint32 = cryptoUint32) {
  if (!Number.isInteger(n) || n <= 0 || n > TWO_32) {
    throw new RangeError(`randomInt: invalid n ${n}`);
  }
  const limit = TWO_32 - (TWO_32 % n);
  let x;
  do {
    x = getUint32();
  } while (x >= limit);
  return x % n;
}

/** Fisher–Yates shuffle. Returns a new array; the input is not changed. */
export function shuffle(items, getUint32 = cryptoUint32) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, getUint32);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
