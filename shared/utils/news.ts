import { z } from "zod";

export const newsSchema = z.object({
  title: z.string().trim().min(3, "عنوان کوتاه است").max(150),
  slug: z.string().trim().max(150).default(""),
  summary: z.string().trim().min(10, "خلاصه کوتاه است").max(400),
  contentHtml: z.string().min(1, "متن خبر را بنویسید").max(90_000),
  category: z.string().trim().min(1, "دسته را بنویسید").max(50),
  author: z.string().trim().min(1, "نویسنده را بنویسید").max(60),
  coverId: z.number().int().positive().nullish(),
  isPublished: z.boolean(),
  publishedAt: z.coerce.date().nullable(),
});
