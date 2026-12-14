import { and, arrayOverlaps, eq, ilike, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  listItems,
  listMembers,
  listSeasonProgress,
  listSeasons,
  media,
  seasons,
  users,
} from "@/db/schema";
import { withAuth } from "@/lib/firebase/withAuth";
import { escapeLike, MediaListParams } from "../(unprotected)/actions";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Executor = typeof db | Tx;

// userId is your users.id (look it up from the verified Firebase UID in
// withAuth), never a value taken from the client.

async function assertAccess(
  ex: Executor,
  userId: number,
  listId: number,
  mode: "read" | "write",
) {
  const [member] = await ex
    .select({ role: listMembers.role })
    .from(listMembers)
    .where(and(eq(listMembers.listId, listId), eq(listMembers.userId, userId)))
    .limit(1);

  if (!member) throw new Error("Forbidden");
  if (mode === "write" && member.role === "viewer")
    throw new Error("Forbidden");
}

type ListViewParams = MediaListParams & { listId: number };

// Resolve your own users.id from the verified Firebase UID
async function getDbUserId(firebaseUid: string) {
  const row = await db.query.users.findFirst({
    columns: { id: true },
    where: eq(users.firebaseUid, firebaseUid),
  });
  if (!row) throw new Error("User not found");
  return row.id;
}

export const getListItems = withAuth(
  async (
    user,
    { listId, page = 1, pageSize = 10, searchTerm, types }: ListViewParams,
  ) => {
    const userId = await getDbUserId(user.uid);

    // Any member can read; this stops reading a list by guessing its ID
    const membership = await db.query.listMembers.findFirst({
      columns: { role: true },
      where: and(
        eq(listMembers.listId, listId),
        eq(listMembers.userId, userId),
      ),
    });
    if (!membership) throw new Error("Forbidden");

    const safePage = Math.max(1, Math.trunc(page));
    const safeSize = Math.min(50, Math.max(1, Math.trunc(pageSize)));

    // Search/type filters are about the media, so apply them as a subquery
    const term = searchTerm?.trim();
    const mediaFilter = and(
      term ? ilike(media.title, `%${escapeLike(term)}%`) : undefined,
      types?.length ? arrayOverlaps(media.types, types) : undefined,
    );

    const where = and(
      eq(listItems.listId, listId),
      mediaFilter
        ? inArray(
            listItems.mediaId,
            db.select({ id: media.id }).from(media).where(mediaFilter),
          )
        : undefined,
    );

    const [items, total] = await Promise.all([
      db.query.listItems.findMany({
        where,
        orderBy: (li, { asc }) => [
          asc(li.position),
          asc(li.addedAt),
          asc(li.mediaId), // tiebreaker so pages stay stable
        ],
        limit: safeSize,
        offset: (safePage - 1) * safeSize,
        with: {
          media: {
            with: {
              userMedia: { where: (um, { eq }) => eq(um.userId, userId) },
              seasons: {
                orderBy: (s, { asc }) => [asc(s.seasonNumber)],
                with: {
                  listSeasons: { where: (ls, { eq }) => eq(ls.listId, listId) },
                  userSeasons: { where: (us, { eq }) => eq(us.userId, userId) },
                },
              },
            },
          },
        },
      }),
      db.$count(listItems, where),
    ]);

    return {
      items,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeSize)),
    };
  },
);

/** Read: every season of every show in the list, unstarted ones as 0. */
export async function getListProgress(userId: number, listId: number) {
  await assertAccess(db, userId, listId, "read");
  return db
    .select()
    .from(listSeasonProgress)
    .where(eq(listSeasonProgress.listId, listId));
}

/** Write: set the group's progress for one season (upsert, clamped). */
export async function setSeasonProgress(
  userId: number,
  listId: number,
  seasonId: number,
  progress: number,
) {
  return db.transaction(async (tx) => {
    await assertAccess(tx, userId, listId, "write");

    const [season] = await tx
      .select({ mediaId: seasons.mediaId, episodeCount: seasons.episodeCount })
      .from(seasons)
      .where(eq(seasons.id, seasonId))
      .limit(1);
    if (!season) throw new Error("Season not found");

    // The composite FK would reject this too, but this gives a clear error
    const [item] = await tx
      .select({ mediaId: listItems.mediaId })
      .from(listItems)
      .where(
        and(
          eq(listItems.listId, listId),
          eq(listItems.mediaId, season.mediaId),
        ),
      )
      .limit(1);
    if (!item) throw new Error("Show is not in this list");

    const clamped = Math.min(
      Math.max(Math.trunc(progress), 0),
      season.episodeCount,
    );

    const [row] = await tx
      .insert(listSeasons)
      .values({
        listId,
        seasonId,
        mediaId: season.mediaId,
        progress: clamped,
      })
      .onConflictDoUpdate({
        target: [listSeasons.listId, listSeasons.seasonId],
        set: { progress: clamped, updatedAt: new Date() },
      })
      .returning();

    return row;
  });
}

/** Write: mark a show complete in this list only. Fills gaps and updates existing rows. */
export async function markShowComplete(
  userId: number,
  listId: number,
  mediaId: number,
) {
  return db.transaction(async (tx) => {
    await assertAccess(tx, userId, listId, "write");

    const [item] = await tx
      .select({ mediaId: listItems.mediaId })
      .from(listItems)
      .where(and(eq(listItems.listId, listId), eq(listItems.mediaId, mediaId)))
      .limit(1);
    if (!item) throw new Error("Show is not in this list");

    const showSeasons = await tx
      .select({ id: seasons.id, episodeCount: seasons.episodeCount })
      .from(seasons)
      .where(eq(seasons.mediaId, mediaId));

    if (showSeasons.length > 0) {
      await tx
        .insert(listSeasons)
        .values(
          showSeasons.map((s) => ({
            listId,
            seasonId: s.id,
            mediaId,
            progress: s.episodeCount,
          })),
        )
        .onConflictDoUpdate({
          target: [listSeasons.listId, listSeasons.seasonId],
          set: { progress: sql`excluded.progress`, updatedAt: new Date() },
        });
    }

    await tx
      .update(listItems)
      .set({
        status: "completed",
        finishedAt: new Date().toISOString().slice(0, 10),
      })
      .where(and(eq(listItems.listId, listId), eq(listItems.mediaId, mediaId)));
  });
}

export type ListItemsResult = Awaited<ReturnType<typeof getListItems>>;
export type MediaListItem = ListItemsResult["items"][number];
