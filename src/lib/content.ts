import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { CONTENT_DEFAULTS, type ContentKey } from "@/lib/content-registry";

/** All CMS content for this request, with defaults filled in for empty slots. */
export const getContent = cache(async (): Promise<Record<ContentKey, string>> => {
  const rows = await db.siteContent.findMany();
  const content = { ...CONTENT_DEFAULTS };
  for (const row of rows) {
    if (row.key in content) content[row.key as ContentKey] = row.value;
  }
  return content;
});

export const getPublishedFaqs = cache(() =>
  db.faq.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
);
