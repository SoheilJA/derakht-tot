import { eq, sql } from "drizzle-orm";
import { media } from "../../db/schema";

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, "id"));
  const cache = (globalThis as unknown as { caches?: { default?: Cache } })
    .caches?.default;
  const key = `${getRequestURL(event).origin}/media/${id}`;

  const cached = await cache?.match(key);
  if (cached) return sendWebResponse(event, cached);

  // hex سبک‌تر از خواندن مستقیم BLOB پردازش می‌شود
  const [row] = await useDb(event)
    .select({ hex: sql<string>`hex(${media.data})`, mime: media.mime })
    .from(media)
    .where(eq(media.id, id));
  if (!row) throw createError({ statusCode: 404 });

  const response = new Response(Buffer.from(row.hex, "hex"), {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
  if (cache) event.waitUntil(cache.put(key, response.clone()));
  return sendWebResponse(event, response);
});
