import { db } from "@/db";
import { media } from "@/db/schema";
import { MEDIA_TYPES } from "@/validation/search";
import { and, ilike, arrayOverlaps } from "drizzle-orm";

export const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export type MediaListParams = {
  page?: number;
  pageSize?: number;
  searchTerm?: string | null;
  types?: MediaType[] | null;
};
export type MediaType = (typeof MEDIA_TYPES)[number];

export async function getCatalogList({
  page = 1,
  pageSize = 10,
  searchTerm,
  types,
}: MediaListParams = {}) {
  const safePage = Math.max(1, Math.trunc(page));
  const safeSize = Math.min(50, Math.max(1, Math.trunc(pageSize)));

  const term = searchTerm?.trim();
  const where = and(
    term ? ilike(media.title, `%${escapeLike(term)}%`) : undefined,
    types?.length ? arrayOverlaps(media.types, types) : undefined,
  );

  const [items, total] = await Promise.all([
    db.query.media.findMany({
      with: {
        seasons: { orderBy: (s, { asc }) => [asc(s.seasonNumber)] },
      },
      where,
      orderBy: (m, { asc }) => [asc(m.createdAt), asc(m.id)],
      limit: safeSize,
      offset: (safePage - 1) * safeSize,
    }),
    db.$count(media, where),
  ]);

  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / safeSize)),
  };
}
