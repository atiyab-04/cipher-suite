(function () {
  const mod = (n, m) => ((n % m) + m) % m;
  function gcd(x, y) { return y === 0 ? x : gcd(y, x % y); }
  function modInverse(a) {
    for (let i = 1; i < 26; i++) if (mod(a * i, 26) === 1) return i;
    return null;
  }

  function affine(text, a, b, decrypt) {
    const inv = modInverse(a);
    let out = "";
    for (const ch of text) {
      const up = ch >= "A" && ch <= "Z", lo = ch >= "a" && ch <= "z";
      if (!up && !lo) { out += ch; continue; }
      const base = up ? 65 : 97, x = ch.charCodeAt(0) - base;
      const y = decrypt ? mod(inv * (x - b), 26) : mod(a * x + b, 26);
      out += String.fromCharCode(y + base);
    }
    return out;
  }

  registerCipher({
    id: "affine",
    name: "Affine cipher",
    fields: [
      { id: "a", label: "Key a", type: "number", hint: "coprime with 26" },
      { id: "b", label: "Key b", type: "number", hint: "0 to 25" }
    ],
    validate(key) {
      if (!Number.isInteger(key.a) || !Number.isInteger(key.b)) return "a and b must be whole numbers.";
      if (key.b < 0 || key.b > 25) return "b must be between 0 and 25.";
      if (gcd(key.a, 26) !== 1) return "a must be coprime with 26 (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25).";
      return null;
    },
    encrypt: (text, key) => affine(text, key.a, key.b, false),
    decrypt: (text, key) => affine(text, key.a, key.b, true),

    // optional: show the alphabet mapping table on the page
    showTable: true,

    // optional: text for the "About this cipher" section
    info: {
      about: "The Affine cipher is a monoalphabetic substitution cipher. Each letter is turned into a number x (A = 0 ... Z = 25), put through E(x) = (a·x + b) mod 26, and turned back into a letter.",
      encrypt: "Choose a (coprime with 26) and b (0 to 25). For each letter compute (a·x + b) mod 26. Example: with a = 5 and b = 8, H (7) becomes 5·7 + 8 = 43, and 43 mod 26 = 17, which is R.",
      decrypt: "Find the inverse a⁻¹ where (a · a⁻¹) mod 26 = 1, then compute a⁻¹ · (y − b) mod 26 for each letter. For a = 5 the inverse is 21.",
      security: "Only 312 keys exist (12 values of a times 26 values of b), and letter frequencies are preserved, so brute force and frequency analysis break it quickly."
    }
  });
})();