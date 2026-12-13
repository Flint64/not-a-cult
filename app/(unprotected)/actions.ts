import { db } from "@/db";
import { media } from "@/db/schema";

export async function getMediaList(page = 1, pageSize = 3) {
  const safePage = Math.max(1, Math.trunc(page));
  const safeSize = Math.min(50, Math.max(1, Math.trunc(pageSize)));

  const [items, total] = await Promise.all([
    db.query.media.findMany({
      with: {
        seasons: { orderBy: (s, { asc }) => [asc(s.seasonNumber)] },
      },
      orderBy: (m, { asc }) => [asc(m.createdAt), asc(m.id)],
      limit: safeSize,
      offset: (safePage - 1) * safeSize,
    }),
    db.$count(media),
  ]);

  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / safeSize)),
  };
}
