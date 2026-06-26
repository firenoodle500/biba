import { schema } from "$lib/server/db";
import { error, json } from "@sveltejs/kit";
import { and, asc, desc, gt, like, lt, sql } from "drizzle-orm";
import type { RequestEvent, RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }: RequestEvent) => {
  const word = url.searchParams.get("word") ?? ''
  const cursor = url.searchParams.get("cursor") ?? ''

  const cursorId = cursor !== '' ? parseInt(cursor, 10) : undefined
  if (cursorId && isNaN(cursorId)) return error(400, "Invalid cursor must be valid number");

  const { db } = locals
  const limit = 30;

  const terms = await db.query.terms.findMany({
    limit,
    columns: { createdAt: false, updatedAt: false },
    with: {
      meanings: {
        columns: { createdAt: false, updatedAt: false, wordId: false },
      },
    },
    where: word !== '' ? and(
      like(schema.terms.word, `${word}%`),
      sql`CASE WHEN ${schema.terms.word} = ${word} THEN 1 ELSE 2 END`,
      cursorId ? gt(schema.terms.id, cursorId) : undefined,
    ) : undefined,
    orderBy: word !== '' ? [asc(schema.terms.id), asc(schema.terms.word)] : sql`RANDOM()`,
  });

  return json({
    terms,
    hasNextPage: terms.length === limit,
  });
};