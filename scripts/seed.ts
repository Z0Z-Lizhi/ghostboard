import { createDb } from "../src/lib/db";
import { seedIfEmpty } from "../src/lib/seed";

const file = process.env.GHOSTBOARD_DB || "./data/ghostboard.db";
const db = createDb(file);
console.log(
  seedIfEmpty(db)
    ? `Seeded ${file}. Demo accounts: admin / alice / bob, password demo1234`
    : `${file} already has data; nothing to do.`,
);
