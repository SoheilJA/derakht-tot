import { eq } from "drizzle-orm";
import { contentItems } from "../../../db/schema";

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, "id"));
  await useDb(event).delete(contentItems).where(eq(contentItems.id, id));
  return { ok: true };
});
