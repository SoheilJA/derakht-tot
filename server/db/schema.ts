import {
  sqliteTable,
  text,
  integer,
  blob,
  index,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

const id = () => integer().primaryKey({ autoIncrement: true });
const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date());

export const admins = sqliteTable("admins", {
  id: id(),
  name: text().notNull(),
  username: text().notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull().default(0),
  createdAt: createdAt(),
});

export const media = sqliteTable("media", {
  id: id(),
  data: blob({ mode: "buffer" }).notNull(),
  mime: text().notNull().default("image/webp"),
  width: integer().notNull(),
  height: integer().notNull(),
  size: integer().notNull(),
  alt: text().notNull().default(""),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text().primaryKey(),
  value: text({ mode: "json" }).notNull(),
});

export const contentItems = sqliteTable(
  "content_items",
  {
    id: id(),
    type: text({
      enum: ["stat", "fact", "gallery", "timeline", "tradition"],
    }).notNull(),
    title: text().notNull(),
    body: text(),
    icon: text(),
    value: integer(),
    suffix: text(),
    year: integer(),
    mediaId: integer("media_id").references(() => media.id, {
      onDelete: "set null",
    }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("content_type_order").on(t.type, t.sortOrder)],
);

export const news = sqliteTable(
  "news",
  {
    id: id(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    summary: text().notNull(),
    contentHtml: text("content_html").notNull(),
    coverId: integer("cover_id").references(() => media.id, {
      onDelete: "set null",
    }),
    category: text().notNull(),
    author: text().notNull(),
    isPublished: integer("is_published", { mode: "boolean" })
      .notNull()
      .default(false),
    publishedAt: integer("published_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [index("news_published").on(t.isPublished, t.publishedAt)],
);

export const people = sqliteTable("people", {
  id: id(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  gender: text({ enum: ["m", "f"] }).notNull(),
  birthYear: integer("birth_year"),
  deathYear: integer("death_year"),
  photoId: integer("photo_id").references(() => media.id, {
    onDelete: "set null",
  }),
  shortBio: text("short_bio"),
  fatherId: integer("father_id").references((): AnySQLiteColumn => people.id, {
    onDelete: "set null",
  }),
  motherId: integer("mother_id").references((): AnySQLiteColumn => people.id, {
    onDelete: "set null",
  }),
  spouseName: text("spouse_name"),
});

export const elders = sqliteTable("elders", {
  id: id(),
  slug: text().notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  title: text().notNull(),
  birthYear: integer("birth_year"),
  deathYear: integer("death_year"),
  birthplace: text(),
  profession: text(),
  category: text(),
  photoId: integer("photo_id").references(() => media.id, {
    onDelete: "set null",
  }),
  bioHtml: text("bio_html").notNull().default(""),
  achievements: text({ mode: "json" })
    .$type<{ title: string; description: string }[]>()
    .notNull()
    .default([]),
  quotes: text({ mode: "json" }).$type<string[]>().notNull().default([]),
  gallery: text({ mode: "json" }).$type<number[]>().notNull().default([]),
  relatives: text({ mode: "json" })
    .$type<{ personId: number | null; name: string; relation: string }[]>()
    .notNull()
    .default([]),
  personId: integer("person_id").references(() => people.id, {
    onDelete: "set null",
  }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const messages = sqliteTable("messages", {
  id: id(),
  name: text().notNull(),
  phone: text().notNull(),
  message: text().notNull(),
  status: text({ enum: ["new", "read", "answered"] })
    .notNull()
    .default("new"),
  createdAt: createdAt(),
});
