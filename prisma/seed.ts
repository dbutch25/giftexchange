/**
 * Seeds starter FAQs for the home page. Safe to run more than once.
 * Run with: npx prisma db seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const faqs = [
  {
    question: "Can the organizer see who drew who?",
    answer: "No. Each person only ever sees their own match. The organizer can see who has opened theirs, but not who they got.",
  },
  {
    question: "What if someone can't draw their partner?",
    answer: "Add a rule under \"Who can't draw who\". The draw works around it, and warns you if the rules make a draw impossible.",
  },
  {
    question: "Do people need an account?",
    answer: "Everyone signs in with a link sent to their email — no password to remember.",
  },
  {
    question: "Can we redo the draw?",
    answer: "Yes, as long as nobody has opened their match yet.",
  },
];

async function main() {
  if ((await db.faq.count()) > 0) {
    console.log("FAQs already exist — skipping.");
    return;
  }
  await db.faq.createMany({ data: faqs.map((f, i) => ({ ...f, position: i })) });
  console.log(`Seeded ${faqs.length} FAQs.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
