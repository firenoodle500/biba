import { sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { db } = locals
  const terms = await db.query.terms.findMany({
    limit: 30,
    columns: { createdAt: false, updatedAt: false },
    with: {
      meanings: {
        columns: { createdAt: false, updatedAt: false, wordId: false },
      },
    },
    orderBy: sql`RANDOM()`,
  });

  return { terms };
};