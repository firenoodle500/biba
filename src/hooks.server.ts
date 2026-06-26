import { createDB } from "$lib/server/db";
import { error, type Handle } from "@sveltejs/kit";

export const handle: Handle = async ({ event, resolve }) => {
  if (!event.platform?.env?.DB) {
    return error(500, 'Database binding "DB" is missing.');
  }

  event.locals.db = createDB(event.platform.env.DB)
  return resolve(event);
};