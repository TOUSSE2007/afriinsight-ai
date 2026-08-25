// Seed demo accounts for AfriInsight AI
import crypto from "node:crypto";
import pg from "pg";
import "dotenv/config";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 32).toString("hex")}`;
}

const url = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const client = new pg.Client(url);
await client.connect();

const people = [
  ["Marie Officer", "officer@afriland.cm", "+237600000000", "officer"],
  ["Jean Customer", "customer@gmail.com", "+237611111111", "customer"],
];

for (const [fullName, email, phone, role] of people) {
  await client.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`,
    [fullName, email, phone, hashPassword("password123"), role]
  );
}

await client.end();
console.log("Seeded demo accounts (password123):");
people.forEach(([, email, , role]) => console.log(` - ${role}: ${email}`));
