/**
 * Dev seed script: wipes all app data, then re-inserts a fresh dataset.
 *
 *   npx tsx db/seed.ts
 *
 * Assumes:
 *   - schema lives at ./schema (this file sits next to it in db/)
 *   - DATABASE_URL is set (loaded from .env via dotenv)
 *   - migrations have already been applied
 *
 * DESTRUCTIVE: every table below is truncated on each run. Dev only.
 *
 * Data model recap:
 *   - user_media / user_season: a user's personal ratings (carry across lists)
 *   - list_item: a show in a list, with that list's status + dates
 *   - list_season: the list's progress through a season (lazy rows)
 */
import "dotenv/config";
import { getTableName, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const {
  media,
  seasons,
  users,
  userMedia,
  userSeasons,
  lists,
  listMembers,
  listItems,
  listSeasons,
} = schema;

type MediaType = "anime" | "movie" | "series";
type TrackingStatus =
  "plan_to_watch" | "watching" | "completed" | "on_hold" | "dropped";
type ListRole = "owner" | "editor" | "viewer";

// ---------- Seed data ----------

interface CatalogEntry {
  title: string;
  types: MediaType[];
  description: string;
  releaseDate: string;
  airingStatus?: "ongoing" | "ended"; // omit for movies
  runtime?: number; // minutes, movies
  image?: string;
  episodesPerSeason?: number[]; // index 0 = season 1
}

const catalog: CatalogEntry[] = [
  // --- Anime (series) ---
  {
    title: "Cowboy Bebop",
    types: ["anime"],
    description:
      "A crew of bounty hunters drifts through the solar system chasing bounties and outrunning their pasts.",
    releaseDate: "1998-04-03",
    airingStatus: "ended",
    episodesPerSeason: [26],
  },
  {
    title: "Fullmetal Alchemist: Brotherhood",
    types: ["anime"],
    description:
      "Two brothers search for the Philosopher's Stone to restore their bodies after a failed alchemical ritual.",
    releaseDate: "2009-04-05",
    airingStatus: "ended",
    episodesPerSeason: [64],
  },
  {
    title: "Attack on Titan",
    types: ["anime"],
    description:
      "Humanity lives behind enormous walls to survive man-eating Titans, until the walls are breached.",
    releaseDate: "2013-04-07",
    airingStatus: "ended",
    episodesPerSeason: [25, 12, 22, 28],
  },
  {
    title: "Frieren: Beyond Journey's End",
    types: ["anime"],
    description:
      "After the hero's party defeats the Demon King, an elf mage reflects on time, memory, and the people she outlives.",
    releaseDate: "2023-09-29",
    airingStatus: "ongoing",
    episodesPerSeason: [28, 10],
  },
  {
    title: "Spy x Family",
    types: ["anime"],
    description:
      "A spy, an assassin, and a telepath pose as a family for the sake of a covert mission.",
    releaseDate: "2022-04-09",
    airingStatus: "ongoing",
    episodesPerSeason: [25, 12],
  },

  // --- Anime movies (both types) ---
  {
    title: "Spirited Away",
    types: ["anime", "movie"],
    description:
      "A young girl wanders into a world of spirits and must work in a bathhouse to free her parents.",
    releaseDate: "2001-07-20",
    runtime: 125,
  },
  {
    title: "Your Name.",
    types: ["anime", "movie"],
    description:
      "Two strangers mysteriously swap bodies and try to find each other across time and distance.",
    releaseDate: "2016-08-26",
    runtime: 107,
  },

  // --- Live-action movies ---
  {
    title: "Inception",
    types: ["movie"],
    description:
      "A thief who steals secrets through shared dreams is offered a chance at redemption: plant an idea instead.",
    releaseDate: "2010-07-16",
    runtime: 148,
  },
  {
    title: "Parasite",
    types: ["movie"],
    description:
      "A struggling family schemes its way into the lives of a wealthy household, with unforeseen consequences.",
    releaseDate: "2019-05-30",
    runtime: 132,
  },
  {
    title: "The Dark Knight",
    types: ["movie"],
    description:
      "Batman faces the Joker, a chaotic criminal mastermind who pushes Gotham to its breaking point.",
    releaseDate: "2008-07-18",
    runtime: 152,
  },

  // --- Series ---
  {
    title: "Breaking Bad",
    types: ["series"],
    description:
      "A high school chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine.",
    releaseDate: "2008-01-20",
    airingStatus: "ended",
    episodesPerSeason: [7, 13, 13, 13, 16],
  },
  {
    title: "Severance",
    types: ["series"],
    description:
      "Employees at a mysterious company undergo a procedure that splits their work and personal memories.",
    releaseDate: "2022-02-18",
    airingStatus: "ongoing",
    episodesPerSeason: [9, 10],
  },
  {
    title: "The Bear",
    types: ["series"],
    description:
      "A fine-dining chef returns to Chicago to run his late brother's chaotic sandwich shop.",
    releaseDate: "2022-06-23",
    airingStatus: "ongoing",
    episodesPerSeason: [8, 10, 10, 10],
  },
  {
    title: "Stranger Things",
    types: ["series"],
    description:
      "A small town's children confront secret experiments and a parallel dimension known as the Upside Down.",
    releaseDate: "2016-07-15",
    airingStatus: "ended",
    episodesPerSeason: [8, 9, 8, 9, 8],
  },
];

const USERNAMES = ["Jyxy", "Rachel24242", "LiminalAutumn", "hego64"] as const;
type Username = (typeof USERNAMES)[number];

const seedUsers: { username: Username; firebaseUid: string; email: string }[] =
  [
    {
      username: "Jyxy",
      firebaseUid: "seed-firebase-uid-jyxy",
      email: "jyxy@example.com",
    },
    {
      username: "Rachel24242",
      firebaseUid: "seed-firebase-uid-rachel24242",
      email: "rachel24242@example.com",
    },
    {
      username: "LiminalAutumn",
      firebaseUid: "seed-firebase-uid-liminalautumn",
      email: "liminalautumn@example.com",
    },
    {
      username: "hego64",
      firebaseUid: "seed-firebase-uid-hego64",
      email: "hego64@example.com",
    },
  ];

// Personal ratings (0-10, half-star steps). Independent of any list.
interface RatingEntry {
  user: Username;
  title: string;
  rating: number | null;
  /** Per-season ratings (index 0 = season 1); null/omitted = unrated. */
  seasonRatings?: (number | null)[];
}

const ratings: RatingEntry[] = [
  // Jyxy
  { user: "Jyxy", title: "Cowboy Bebop", rating: 10, seasonRatings: [10] },
  {
    user: "Jyxy",
    title: "Frieren: Beyond Journey's End",
    rating: 9,
    seasonRatings: [10, null],
  },
  { user: "Jyxy", title: "Spirited Away", rating: 9 },
  { user: "Jyxy", title: "Severance", rating: 9, seasonRatings: [9, null] },
  { user: "Jyxy", title: "The Bear", rating: 7 },

  // Rachel24242
  { user: "Rachel24242", title: "Your Name.", rating: 10 },
  { user: "Rachel24242", title: "Parasite", rating: 10 },
  {
    user: "Rachel24242",
    title: "Stranger Things",
    rating: 8,
    seasonRatings: [9, 8, 7, 9, 8],
  },
  {
    user: "Rachel24242",
    title: "Spy x Family",
    rating: 8,
    seasonRatings: [8, null],
  },

  // LiminalAutumn
  {
    user: "LiminalAutumn",
    title: "Severance",
    rating: 10,
    seasonRatings: [10, 9],
  },
  { user: "LiminalAutumn", title: "Inception", rating: 8 },
  { user: "LiminalAutumn", title: "Your Name.", rating: 9 },
  {
    user: "LiminalAutumn",
    title: "Breaking Bad",
    rating: 9,
    seasonRatings: [9, 9, null],
  },
  { user: "LiminalAutumn", title: "Stranger Things", rating: 5 },

  // hego64
  {
    user: "hego64",
    title: "Attack on Titan",
    rating: 9,
    seasonRatings: [9, 8, 9, 8],
  },
  {
    user: "hego64",
    title: "Fullmetal Alchemist: Brotherhood",
    rating: 10,
    seasonRatings: [10],
  },
  {
    user: "hego64",
    title: "Breaking Bad",
    rating: 10,
    seasonRatings: [9, 10, 10, null],
  },
  { user: "hego64", title: "The Dark Knight", rating: 9 },
];

interface ListItemSeed {
  title: string;
  addedBy: Username;
  status: TrackingStatus;
  startedAt?: string;
  finishedAt?: string;
  /**
   * Episodes watched per season. Ignored for "completed" (every season is
   * fully watched) and for titles without seasons (movies).
   */
  progress?: number[];
}

interface ListSeed {
  name: string;
  owner: Username;
  visibility: "private" | "shared";
  /** Non-owner members. The owner is always added with role "owner". */
  members: { user: Username; role: Exclude<ListRole, "owner"> }[];
  items: ListItemSeed[]; // array order = position
}

const listSeeds: ListSeed[] = [
  // Shared lists: hego64 owns all
  {
    name: "Tuesday",
    owner: "hego64",
    visibility: "shared",
    members: [
      { user: "LiminalAutumn", role: "editor" },
      { user: "Jyxy", role: "viewer" },
      { user: "Rachel24242", role: "viewer" },
    ],
    items: [
      {
        title: "Severance",
        addedBy: "hego64",
        status: "watching",
        startedAt: "2026-10-10",
        progress: [9, 6],
      },
      {
        title: "Breaking Bad",
        addedBy: "LiminalAutumn",
        status: "watching",
        startedAt: "2026-08-15",
        progress: [7, 13, 13, 6],
      },
      {
        title: "The Bear",
        addedBy: "hego64",
        status: "on_hold",
        startedAt: "2026-06-01",
        progress: [8, 10, 3],
      },
    ],
  },
  {
    name: "Thursday",
    owner: "hego64",
    visibility: "shared",
    members: [
      { user: "LiminalAutumn", role: "editor" },
      { user: "Rachel24242", role: "editor" },
      { user: "Jyxy", role: "viewer" },
    ],
    items: [
      {
        title: "Inception",
        addedBy: "hego64",
        status: "completed",
        startedAt: "2026-09-12",
        finishedAt: "2026-09-12",
      },
      {
        title: "Parasite",
        addedBy: "Rachel24242",
        status: "completed",
        startedAt: "2026-07-04",
        finishedAt: "2026-07-04",
      },
      {
        title: "The Dark Knight",
        addedBy: "LiminalAutumn",
        status: "plan_to_watch",
      },
    ],
  },
  {
    name: "Saturday",
    owner: "hego64",
    visibility: "shared",
    members: [
      { user: "LiminalAutumn", role: "editor" },
      { user: "Jyxy", role: "editor" },
      { user: "Rachel24242", role: "editor" },
    ],
    items: [
      {
        title: "Spirited Away",
        addedBy: "Jyxy",
        status: "completed",
        startedAt: "2026-03-14",
        finishedAt: "2026-03-14",
      },
      {
        title: "Your Name.",
        addedBy: "Rachel24242",
        status: "completed",
        startedAt: "2026-05-22",
        finishedAt: "2026-05-22",
      },
      {
        title: "Frieren: Beyond Journey's End",
        addedBy: "LiminalAutumn",
        status: "watching",
        startedAt: "2026-11-02",
        progress: [28, 4],
      },
      {
        title: "Spy x Family",
        addedBy: "hego64",
        status: "watching",
        startedAt: "2026-11-20",
        progress: [25, 2],
      },
    ],
  },

  // One private list per user
  {
    name: "Jyxy's Private List",
    owner: "Jyxy",
    visibility: "private",
    members: [],
    items: [
      {
        title: "Cowboy Bebop",
        addedBy: "Jyxy",
        status: "completed",
        startedAt: "2026-01-05",
        finishedAt: "2026-01-28",
      },
      { title: "Inception", addedBy: "Jyxy", status: "plan_to_watch" },
    ],
  },
  {
    name: "Rachel24242's Private List",
    owner: "Rachel24242",
    visibility: "private",
    members: [],
    items: [
      {
        title: "Your Name.",
        addedBy: "Rachel24242",
        status: "completed",
        startedAt: "2026-02-14",
        finishedAt: "2026-02-14",
      },
      {
        title: "Stranger Things",
        addedBy: "Rachel24242",
        status: "completed",
        startedAt: "2026-06-01",
        finishedAt: "2026-07-20",
      },
    ],
  },
  {
    name: "LiminalAutumn's Private List",
    owner: "LiminalAutumn",
    visibility: "private",
    members: [],
    items: [
      {
        title: "Severance",
        addedBy: "LiminalAutumn",
        status: "completed",
        startedAt: "2026-04-01",
        finishedAt: "2026-04-30",
      },
      {
        title: "Stranger Things",
        addedBy: "LiminalAutumn",
        status: "dropped",
        startedAt: "2026-05-10",
        progress: [8, 3],
      },
    ],
  },
  {
    name: "hego64's Private List",
    owner: "hego64",
    visibility: "private",
    members: [],
    items: [
      {
        title: "Attack on Titan",
        addedBy: "hego64",
        status: "completed",
        startedAt: "2025-09-01",
        finishedAt: "2025-11-20",
      },
      {
        title: "Fullmetal Alchemist: Brotherhood",
        addedBy: "hego64",
        status: "completed",
        startedAt: "2026-02-01",
        finishedAt: "2026-03-05",
      },
    ],
  },
];

// ---------- Helpers ----------

function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Seed data error: unknown ${what}`);
  return value;
}

// ---------- Main ----------

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });

  try {
    await db.transaction(async (tx) => {
      // ----- Wipe everything (resets serial ids too) -----
      // list_season_progress is a view, so it needs no truncating.
      const tableNames = [
        listSeasons,
        listItems,
        listMembers,
        lists,
        userSeasons,
        userMedia,
        seasons,
        media,
        users,
      ].map((t) => `"${getTableName(t)}"`);
      await tx.execute(
        sql.raw(
          `TRUNCATE TABLE ${tableNames.join(", ")} RESTART IDENTITY CASCADE`,
        ),
      );

      // ----- Media -----
      const mediaRows = await tx
        .insert(media)
        .values(
          catalog.map((c) => ({
            title: c.title,
            types: c.types,
            image: c.image ?? null,
            description: c.description,
            releaseDate: c.releaseDate,
            airingStatus: c.airingStatus ?? null,
            runtime: c.runtime ?? null,
          })),
        )
        .returning({ id: media.id, title: media.title });

      const mediaIds = new Map(mediaRows.map((r) => [r.title, r.id]));
      const titleByMediaId = new Map(mediaRows.map((r) => [r.id, r.title]));
      const mid = (title: string) =>
        must(mediaIds.get(title), `media ${title}`);

      // ----- Seasons -----
      const seasonValues = catalog.flatMap((c) =>
        (c.episodesPerSeason ?? []).map((episodeCount, i) => ({
          mediaId: mid(c.title),
          seasonNumber: i + 1,
          episodeCount,
        })),
      );
      const seasonRows = await tx
        .insert(seasons)
        .values(seasonValues)
        .returning({
          id: seasons.id,
          mediaId: seasons.mediaId,
          seasonNumber: seasons.seasonNumber,
        });

      const seasonIds = new Map<string, number>(); // `${title}:${n}`
      for (const s of seasonRows) {
        const title = must(
          titleByMediaId.get(s.mediaId),
          `media id ${s.mediaId}`,
        );
        seasonIds.set(`${title}:${s.seasonNumber}`, s.id);
      }
      const episodesByTitle = new Map(
        catalog.map((c) => [c.title, c.episodesPerSeason ?? []]),
      );
      const sid = (title: string, n: number) =>
        must(seasonIds.get(`${title}:${n}`), `season ${title} S${n}`);

      // ----- Users -----
      const userRows = await tx
        .insert(users)
        .values(seedUsers)
        .returning({ id: users.id, username: users.username });
      const userIds = new Map(userRows.map((r) => [r.username, r.id]));
      const uid = (name: string) => must(userIds.get(name), `user ${name}`);

      // ----- Personal ratings -----
      await tx.insert(userMedia).values(
        ratings.map((r) => ({
          userId: uid(r.user),
          mediaId: mid(r.title),
          rating: r.rating,
        })),
      );

      const userSeasonValues = ratings.flatMap((r) =>
        (r.seasonRatings ?? []).flatMap((rating, i) =>
          rating === null
            ? [] // rows are created lazily, only once a season is rated
            : [{ userId: uid(r.user), seasonId: sid(r.title, i + 1), rating }],
        ),
      );
      await tx.insert(userSeasons).values(userSeasonValues);

      // ----- Lists, members, items, season progress -----
      for (const l of listSeeds) {
        const ownerId = uid(l.owner);
        const [list] = await tx
          .insert(lists)
          .values({ ownerId, name: l.name, visibility: l.visibility })
          .returning({ id: lists.id });

        await tx.insert(listMembers).values([
          { listId: list.id, userId: ownerId, role: "owner" as const },
          ...l.members.map((m) => ({
            listId: list.id,
            userId: uid(m.user),
            role: m.role,
          })),
        ]);

        // Items must exist before list_season rows (composite FK).
        await tx.insert(listItems).values(
          l.items.map((item, position) => ({
            listId: list.id,
            mediaId: mid(item.title),
            addedById: uid(item.addedBy),
            status: item.status,
            startedAt: item.startedAt ?? null,
            finishedAt: item.finishedAt ?? null,
            position,
          })),
        );

        // Lazy rows: only seasons with progress > 0.
        const progressValues = l.items.flatMap((item) => {
          const eps = episodesByTitle.get(item.title) ?? [];
          return eps.flatMap((count, i) => {
            const watched =
              item.status === "completed" ? count : (item.progress?.[i] ?? 0);
            if (watched === 0) return [];
            return [
              {
                listId: list.id,
                seasonId: sid(item.title, i + 1),
                mediaId: mid(item.title),
                progress: Math.min(watched, count),
              },
            ];
          });
        });
        if (progressValues.length > 0) {
          await tx.insert(listSeasons).values(progressValues);
        }
      }
    });

    console.log(
      `Seeded ${catalog.length} media, ${seedUsers.length} users, ${ratings.length} ratings, ${listSeeds.length} lists.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
