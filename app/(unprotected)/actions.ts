import { db } from "@/db";
// import { media } from "@/db/schema";

export async function getMediaList() {
  const result = await db.query.media.findMany({
    with: {
      seasons: true
    }
  });
  return result;
}
