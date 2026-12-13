import { media } from "../../../db/schema";

export default defineEventHandler(async (event) => {
  const parts = (await readMultipartFormData(event)) ?? [];
  const part = (name: string) => parts.find((p) => p.name === name);

  const file = part("file")?.data;
  const width = Number(part("width")?.data.toString());
  const height = Number(part("height")?.data.toString());
  const alt = part("alt")?.data.toString("utf8").trim().slice(0, 200) ?? "";

  const isWebp =
    file?.toString("ascii", 0, 4) === "RIFF" &&
    file.toString("ascii", 8, 12) === "WEBP";
  if (
    !file ||
    !isWebp ||
    file.length > 900_000 ||
    !(width > 0) ||
    !(height > 0)
  ) {
    throw createError({ statusCode: 400, message: "تصویر نامعتبر است" });
  }

  const [row] = await useDb(event)
    .insert(media)
    .values({ data: file, width, height, size: file.length, alt })
    .returning({ id: media.id });
  return row;
});
