// hash-url.js
"use strict"

const crypto = require("crypto")
/**
 * Example usage: node hash-url.js "https://example.com/some/path"
 */
;(function main() {
  try {
    const arg = process.argv[2]
    if (!arg) return process.exit(1)

    // Validate URL (throws if invalid)
    new URL(arg)

    // SHA-256 of the canonical href, then convert to base36 (0-9a-z)
    const h = crypto.createHash("sha256").update(arg).digest("hex")
    // Convert hex -> bigint -> base36 string (lowercase)
    const asBigInt = BigInt("0x" + h)
    let b36 = asBigInt.toString(36)

    // Ensure at least 6 chars (sha256 guarantees this), but pad if needed
    if (b36.length < 6) b36 = b36.padStart(6, "0")

    // Take first 6 characters (deterministic)
    const out = b36.slice(0, 6)
    // Emit only the value, no newline or other output
    process.stdout.write(out)
    process.exit(0)
  } catch {
    // On any error, emit nothing and exit nonzero
    process.exit(1)
  }
})()
