/* Make a password hash so you can add a user to users.csv by hand.
 *
 *   node data/make-password.js u_sardor mySecret123
 *
 * Prints the value to paste into the `password_hash` column.
 * We never store the password itself — only this hash. See docs/guides/data-guide.md.
 */
const crypto = require('crypto');

const [userId, password] = process.argv.slice(2);

if (!userId || !password) {
  console.log('Usage: node data/make-password.js <user_id> <password>');
  console.log('Example: node data/make-password.js u_sardor mySecret123');
  process.exit(1);
}

const hash = crypto.createHash('sha256').update(`${userId}:${password}`).digest('hex');

console.log('');
console.log(`  user_id        ${userId}`);
console.log(`  password       ${password}   <- do NOT put this in the CSV`);
console.log(`  password_hash  ${hash}`);
console.log('');
console.log('Paste the password_hash value into the password_hash column of data/users.csv.');
