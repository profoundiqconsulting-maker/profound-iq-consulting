import { getDb } from "./server/db";
import { careerPathAttempts } from "./drizzle/schema";
import { eq } from "drizzle-orm";

async function main() {
  const db = await getDb();
  if (!db) {
    console.log("No DB");
    return;
  }
  const result = await db.select().from(careerPathAttempts).limit(10);
  console.log("CareerPath attempts:", result);
}

main().catch(console.error);