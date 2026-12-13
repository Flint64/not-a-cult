import { z } from "zod";

export const MEDIA_TYPES = ["anime", "movie", "series"] as const;

export const searchSchema = z.object({
  searchTerm: z.string(),
  types: z.array(z.enum(MEDIA_TYPES)),
});
