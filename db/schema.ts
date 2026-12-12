import { and, eq, relations, sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  pgView,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// ---------- Enums ----------

export const mediaTypeEnum = pgEnum("media_type", ["anime", "movie", "series"]);
export const airingStatusEnum = pgEnum("airing_status", ["ongoing", "ended"]);
export const trackingStatusEnum = pgEnum("tracking_status", [
  "plan_to_watch",
  "watching",
  "completed",
  "on_hold",
  "dropped",
]);
export const listVisibilityEnum = pgEnum("list_visibility", [
  "private",
  "shared",
]);
export const listRoleEnum = pgEnum("list_role", ["owner", "editor", "viewer"]);

// ---------- Shared catalog ----------

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  types: mediaTypeEnum("types").array().notNull().default([]),
  image: text("image"),
  description: text("description"),
  releaseDate: date("release_date"),
  airingStatus: airingStatusEnum("airing_status"),
  runtime: integer("runtime"), // minutes; mainly for movies
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const seasons = pgTable(
  "season",
  {
    id: serial("id").primaryKey(),
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    seasonNumber: integer("season_number").notNull(), // 0 = specials
    episodeCount: integer("episode_count").notNull(),
  },
  (t) => [
    unique("season_media_number_unique").on(t.mediaId, t.seasonNumber),
    // Redundant on its own; exists so list_season can reference (id, media_id)
    unique("season_id_media_unique").on(t.id, t.mediaId),
    check("season_number_check", sql`${t.seasonNumber} >= 0`),
    check("season_episode_count_check", sql`${t.episodeCount} >= 0`),
  ],
);

// ---------- Users ----------

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  firebaseUid: text("firebase_uid").notNull().unique(),
  email: text("email"), // optional, convenience only
  username: text("username").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------- Personal ratings (individual, carry across every list) ----------

export const userMedia = pgTable(
  "user_media",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    rating: smallint("rating"), // 0-10 in half-star steps, nullable
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique("user_media_user_media_unique").on(t.userId, t.mediaId),
    index("user_media_media_id_idx").on(t.mediaId),
    check("user_media_rating_check", sql`${t.rating} BETWEEN 0 AND 10`),
  ],
);

// Rows are created lazily the first time a user rates a season.
export const userSeasons = pgTable(
  "user_season",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    seasonId: integer("season_id")
      .notNull()
      .references(() => seasons.id, { onDelete: "cascade" }),
    rating: smallint("rating"), // 0-10, nullable
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique("user_season_user_season_unique").on(t.userId, t.seasonId),
    index("user_season_season_id_idx").on(t.seasonId),
    check("user_season_rating_check", sql`${t.rating} BETWEEN 0 AND 10`),
  ],
);

// ---------- Lists (own the status and progress tracking) ----------

export const lists = pgTable(
  "list",
  {
    id: serial("id").primaryKey(),
    // restrict: deleting a user shouldn't silently wipe a list others share
    ownerId: integer("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    visibility: listVisibilityEnum("visibility").notNull().default("private"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("list_owner_id_idx").on(t.ownerId)],
);

export const listMembers = pgTable(
  "list_member",
  {
    listId: integer("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: listRoleEnum("role").notNull().default("viewer"),
  },
  (t) => [
    primaryKey({ columns: [t.listId, t.userId] }),
    index("list_member_user_id_idx").on(t.userId),
  ],
);

// One show in one list, with that list's status for it.
export const listItems = pgTable(
  "list_item",
  {
    listId: integer("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    addedById: integer("added_by_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: trackingStatusEnum("status").notNull().default("plan_to_watch"),
    startedAt: date("started_at"),
    finishedAt: date("finished_at"),
    position: integer("position"),
    addedAt: timestamp("added_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.listId, t.mediaId] }),
    index("list_item_media_id_idx").on(t.mediaId),
    index("list_item_added_by_id_idx").on(t.addedById),
  ],
);

// The group's progress through one season in one list.
// Rows are created lazily on first update; missing row = progress 0.
// Read through the list_season_progress view, which fills in the zeros.
export const listSeasons = pgTable(
  "list_season",
  {
    listId: integer("list_id").notNull(),
    seasonId: integer("season_id").notNull(),
    // Redundant with season.media_id; kept so the composite FKs can enforce integrity
    mediaId: integer("media_id").notNull(),
    progress: integer("progress").notNull().default(0), // episodes watched
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.listId, t.seasonId] }),
    index("list_season_season_id_idx").on(t.seasonId),
    check("list_season_progress_check", sql`${t.progress} >= 0`),
    // The season must belong to the media...
    foreignKey({
      name: "list_season_season_media_fk",
      columns: [t.seasonId, t.mediaId],
      foreignColumns: [seasons.id, seasons.mediaId],
    }).onDelete("cascade"),
    // ...and that media must be in the list. Removing the show from the
    // list (list_item) removes its progress rows too.
    foreignKey({
      name: "list_season_list_item_fk",
      columns: [t.listId, t.mediaId],
      foreignColumns: [listItems.listId, listItems.mediaId],
    }).onDelete("cascade"),
  ],
);

// One row per (list, season) for every show in the list, with unstarted
// seasons showing progress 0. Reads go through this; writes go to list_season.
export const listSeasonProgress = pgView("list_season_progress").as((qb) =>
  qb
    .select({
      listId: listItems.listId,
      mediaId: listItems.mediaId,
      seasonId: seasons.id,
      seasonNumber: seasons.seasonNumber,
      episodeCount: seasons.episodeCount,
      progress: sql<number>`coalesce(${listSeasons.progress}, 0)`.as(
        "progress",
      ),
    })
    .from(listItems)
    .innerJoin(seasons, eq(seasons.mediaId, listItems.mediaId))
    .leftJoin(
      listSeasons,
      and(
        eq(listSeasons.listId, listItems.listId),
        eq(listSeasons.seasonId, seasons.id),
      ),
    ),
);

// ---------- Relations (classic relations() API) ----------

export const mediaRelations = relations(media, ({ many }) => ({
  seasons: many(seasons),
  userMedia: many(userMedia),
  listItems: many(listItems),
}));

export const seasonsRelations = relations(seasons, ({ one, many }) => ({
  media: one(media, { fields: [seasons.mediaId], references: [media.id] }),
  userSeasons: many(userSeasons),
  listSeasons: many(listSeasons),
}));

export const usersRelations = relations(users, ({ many }) => ({
  userMedia: many(userMedia),
  userSeasons: many(userSeasons),
  ownedLists: many(lists, { relationName: "listOwner" }),
  listMemberships: many(listMembers),
  addedListItems: many(listItems, { relationName: "listItemAddedBy" }),
}));

export const userMediaRelations = relations(userMedia, ({ one }) => ({
  user: one(users, { fields: [userMedia.userId], references: [users.id] }),
  media: one(media, { fields: [userMedia.mediaId], references: [media.id] }),
}));

export const userSeasonsRelations = relations(userSeasons, ({ one }) => ({
  user: one(users, { fields: [userSeasons.userId], references: [users.id] }),
  season: one(seasons, {
    fields: [userSeasons.seasonId],
    references: [seasons.id],
  }),
}));

export const listsRelations = relations(lists, ({ one, many }) => ({
  owner: one(users, {
    fields: [lists.ownerId],
    references: [users.id],
    relationName: "listOwner",
  }),
  members: many(listMembers),
  items: many(listItems),
  seasonProgress: many(listSeasons),
}));

export const listMembersRelations = relations(listMembers, ({ one }) => ({
  list: one(lists, { fields: [listMembers.listId], references: [lists.id] }),
  user: one(users, { fields: [listMembers.userId], references: [users.id] }),
}));

export const listItemsRelations = relations(listItems, ({ one }) => ({
  list: one(lists, { fields: [listItems.listId], references: [lists.id] }),
  media: one(media, { fields: [listItems.mediaId], references: [media.id] }),
  addedBy: one(users, {
    fields: [listItems.addedById],
    references: [users.id],
    relationName: "listItemAddedBy",
  }),
}));

export const listSeasonsRelations = relations(listSeasons, ({ one }) => ({
  list: one(lists, { fields: [listSeasons.listId], references: [lists.id] }),
  season: one(seasons, {
    fields: [listSeasons.seasonId],
    references: [seasons.id],
  }),
}));

// ---------- Types ----------

export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
export type Season = typeof seasons.$inferSelect;
export type User = typeof users.$inferSelect;
export type UserMedia = typeof userMedia.$inferSelect;
export type UserSeason = typeof userSeasons.$inferSelect;
export type List = typeof lists.$inferSelect;
export type ListItem = typeof listItems.$inferSelect;
export type ListSeason = typeof listSeasons.$inferSelect;
export type ListSeasonProgress = typeof listSeasonProgress.$inferSelect;
export type MediaWithSeasons = Media & { seasons: Season[] };

// ====================================================================================================================================================================================================================

// import { relations, sql } from "drizzle-orm";
// import {
//   check,
//   date,
//   index,
//   integer,
//   pgEnum,
//   pgTable,
//   primaryKey,
//   serial,
//   smallint,
//   text,
//   timestamp,
//   unique,
// } from "drizzle-orm/pg-core";

// // ---------- Enums ----------

// export const mediaTypeEnum = pgEnum("media_type", ["anime", "movie", "series"]);
// export const airingStatusEnum = pgEnum("airing_status", ["ongoing", "ended"]);
// export const trackingStatusEnum = pgEnum("tracking_status", [
//   "plan_to_watch",
//   "watching",
//   "completed",
//   "on_hold",
//   "dropped",
// ]);
// export const listVisibilityEnum = pgEnum("list_visibility", [
//   "private",
//   "shared",
// ]);
// export const listRoleEnum = pgEnum("list_role", ["owner", "editor", "viewer"]);

// // ---------- Shared catalog ----------

// export const media = pgTable("media", {
//   id: serial("id").primaryKey(),
//   title: text("title").notNull(),
//   types: mediaTypeEnum("types").array().notNull().default([]),
//   image: text("image"),
//   description: text("description"),
//   releaseDate: date("release_date"),
//   airingStatus: airingStatusEnum("airing_status"),
//   runtime: integer("runtime"), // minutes; mainly for movies
//   createdAt: timestamp("created_at").notNull().defaultNow(),
//   updatedAt: timestamp("updated_at")
//     .notNull()
//     .defaultNow()
//     .$onUpdate(() => new Date()),
// });

// export const seasons = pgTable(
//   "season",
//   {
//     id: serial("id").primaryKey(),
//     mediaId: integer("media_id")
//       .notNull()
//       .references(() => media.id, { onDelete: "cascade" }),
//     seasonNumber: integer("season_number").notNull(), // 0 = specials
//     episodeCount: integer("episode_count").notNull(),
//   },
//   (t) => [
//     unique("season_media_number_unique").on(t.mediaId, t.seasonNumber),
//     check("season_number_check", sql`${t.seasonNumber} >= 0`),
//     check("season_episode_count_check", sql`${t.episodeCount} >= 0`),
//   ],
// );

// // ---------- Users ----------

// export const users = pgTable("users", {
//   id: serial("id").primaryKey(),
//   firebaseUid: text("firebase_uid").notNull().unique(),
//   email: text("email"), // optional, convenience only
//   username: text("username").notNull().unique(),
//   createdAt: timestamp("created_at").notNull().defaultNow(),
// });

// // ---------- Personal tracking ----------

// export const userMedia = pgTable(
//   "user_media",
//   {
//     id: serial("id").primaryKey(),
//     userId: integer("user_id")
//       .notNull()
//       .references(() => users.id, { onDelete: "cascade" }),
//     mediaId: integer("media_id")
//       .notNull()
//       .references(() => media.id, { onDelete: "cascade" }),
//     status: trackingStatusEnum("status").notNull().default("plan_to_watch"),
//     rating: smallint("rating"), // 0-10 in half-star steps, nullable
//     startedAt: date("started_at"),
//     finishedAt: date("finished_at"),
//     createdAt: timestamp("created_at").notNull().defaultNow(),
//     updatedAt: timestamp("updated_at")
//       .notNull()
//       .defaultNow()
//       .$onUpdate(() => new Date()),
//   },
//   (t) => [
//     unique("user_media_user_media_unique").on(t.userId, t.mediaId),
//     index("user_media_media_id_idx").on(t.mediaId),
//     check("user_media_rating_check", sql`${t.rating} BETWEEN 0 AND 10`),
//   ],
// );

// // Rows are created lazily on first progress update; missing row = progress 0.
// export const userSeasons = pgTable(
//   "user_season",
//   {
//     id: serial("id").primaryKey(),
//     userId: integer("user_id")
//       .notNull()
//       .references(() => users.id, { onDelete: "cascade" }),
//     seasonId: integer("season_id")
//       .notNull()
//       .references(() => seasons.id, { onDelete: "cascade" }),
//     progress: integer("progress").notNull().default(0), // episodes watched
//     rating: smallint("rating"), // 0-10, nullable
//     updatedAt: timestamp("updated_at")
//       .notNull()
//       .defaultNow()
//       .$onUpdate(() => new Date()),
//   },
//   (t) => [
//     unique("user_season_user_season_unique").on(t.userId, t.seasonId),
//     index("user_season_season_id_idx").on(t.seasonId),
//     check("user_season_rating_check", sql`${t.rating} BETWEEN 0 AND 10`),
//     check("user_season_progress_check", sql`${t.progress} >= 0`),
//   ],
// );

// // ---------- Lists ----------

// export const lists = pgTable(
//   "list",
//   {
//     id: serial("id").primaryKey(),
//     // restrict: deleting a user shouldn't silently wipe a list others share
//     ownerId: integer("owner_id")
//       .notNull()
//       .references(() => users.id, { onDelete: "restrict" }),
//     name: text("name").notNull(),
//     visibility: listVisibilityEnum("visibility").notNull().default("private"),
//     createdAt: timestamp("created_at").notNull().defaultNow(),
//     updatedAt: timestamp("updated_at")
//       .notNull()
//       .defaultNow()
//       .$onUpdate(() => new Date()),
//   },
//   (t) => [index("list_owner_id_idx").on(t.ownerId)],
// );

// export const listMembers = pgTable(
//   "list_member",
//   {
//     listId: integer("list_id")
//       .notNull()
//       .references(() => lists.id, { onDelete: "cascade" }),
//     userId: integer("user_id")
//       .notNull()
//       .references(() => users.id, { onDelete: "cascade" }),
//     role: listRoleEnum("role").notNull().default("viewer"),
//   },
//   (t) => [
//     primaryKey({ columns: [t.listId, t.userId] }),
//     index("list_member_user_id_idx").on(t.userId),
//   ],
// );

// export const listItems = pgTable(
//   "list_item",
//   {
//     listId: integer("list_id")
//       .notNull()
//       .references(() => lists.id, { onDelete: "cascade" }),
//     mediaId: integer("media_id")
//       .notNull()
//       .references(() => media.id, { onDelete: "cascade" }),
//     addedById: integer("added_by_id")
//       .notNull()
//       .references(() => users.id, { onDelete: "restrict" }),
//     position: integer("position"),
//     addedAt: timestamp("added_at").notNull().defaultNow(),
//   },
//   (t) => [
//     primaryKey({ columns: [t.listId, t.mediaId] }),
//     index("list_item_media_id_idx").on(t.mediaId),
//     index("list_item_added_by_id_idx").on(t.addedById),
//   ],
// );

// // ---------- Relations (classic relations() API) ----------

// export const mediaRelations = relations(media, ({ many }) => ({
//   seasons: many(seasons),
//   userMedia: many(userMedia),
//   listItems: many(listItems),
// }));

// export const seasonsRelations = relations(seasons, ({ one, many }) => ({
//   media: one(media, { fields: [seasons.mediaId], references: [media.id] }),
//   userSeasons: many(userSeasons),
// }));

// export const usersRelations = relations(users, ({ many }) => ({
//   userMedia: many(userMedia),
//   userSeasons: many(userSeasons),
//   ownedLists: many(lists, { relationName: "listOwner" }),
//   listMemberships: many(listMembers),
//   addedListItems: many(listItems, { relationName: "listItemAddedBy" }),
// }));

// export const userMediaRelations = relations(userMedia, ({ one }) => ({
//   user: one(users, { fields: [userMedia.userId], references: [users.id] }),
//   media: one(media, { fields: [userMedia.mediaId], references: [media.id] }),
// }));

// export const userSeasonsRelations = relations(userSeasons, ({ one }) => ({
//   user: one(users, { fields: [userSeasons.userId], references: [users.id] }),
//   season: one(seasons, {
//     fields: [userSeasons.seasonId],
//     references: [seasons.id],
//   }),
// }));

// export const listsRelations = relations(lists, ({ one, many }) => ({
//   owner: one(users, {
//     fields: [lists.ownerId],
//     references: [users.id],
//     relationName: "listOwner",
//   }),
//   members: many(listMembers),
//   items: many(listItems),
// }));

// export const listMembersRelations = relations(listMembers, ({ one }) => ({
//   list: one(lists, { fields: [listMembers.listId], references: [lists.id] }),
//   user: one(users, { fields: [listMembers.userId], references: [users.id] }),
// }));

// export const listItemsRelations = relations(listItems, ({ one }) => ({
//   list: one(lists, { fields: [listItems.listId], references: [lists.id] }),
//   media: one(media, { fields: [listItems.mediaId], references: [media.id] }),
//   addedBy: one(users, {
//     fields: [listItems.addedById],
//     references: [users.id],
//     relationName: "listItemAddedBy",
//   }),
// }));

// // ---------- Types ----------

// export type Media = typeof media.$inferSelect;
// export type NewMedia = typeof media.$inferInsert;
// export type Season = typeof seasons.$inferSelect;
// export type User = typeof users.$inferSelect;
// export type UserMedia = typeof userMedia.$inferSelect;
// export type UserSeason = typeof userSeasons.$inferSelect;
// export type List = typeof lists.$inferSelect;
// export type MediaWithSeasons = Media & { seasons: Season[] };
