// Usage: node scripts/admin-hash.mjs "your password"
// Prints the value to put in ADMIN_PASSWORD_HASH.
import { randomBytes, scryptSync } from "node:crypto"

const password = process.argv[2]
if (!password) {
  console.error('Usage: node scripts/admin-hash.mjs "your password"')
  process.exit(1)
}
const salt = randomBytes(16)
console.log(`scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`)
