import { z } from "zod";

export const contentSections = {
  stat: { label: "آمار", fields: ["value", "suffix"] },
  fact: { label: "دانستنی‌ها", fields: ["body", "icon"] },
  gallery: { label: "گالری", fields: ["body", "mediaId"] },
  timeline: { label: "تاریخچه", fields: ["year", "body", "mediaId"] },
  tradition: { label: "سنت‌ها", fields: ["body", "icon"] },
};

export type ContentType = keyof typeof contentSections;

export const contentIcons = [
  { label: "آب", value: "water" },
  { label: "ابریشم", value: "silk" },
  { label: "توت", value: "mulberry" },
  { label: "کوه", value: "mountain" },
  { label: "توت خشک", value: "dried" },
  { label: "صنایع دستی", value: "craft" },
  { label: "آیین", value: "ritual" },
];

const optionalInt = z.preprocess(
  (v) => (v === "" || v == null ? null : Number(v)),
  z.number().int().nullable(),
);

export const contentSchema = z.object({
  type: z.enum(["stat", "fact", "gallery", "timeline", "tradition"]),
  title: z.string().trim().min(1, "عنوان را بنویسید").max(120),
  body: z.string().trim().max(1000).nullish(),
  icon: z.string().max(30).nullish(),
  value: optionalInt,
  suffix: z.string().trim().max(20).nullish(),
  year: optionalInt,
  mediaId: z.number().int().positive().nullish(),
  sortOrder: z.coerce.number().int().default(0),
});
