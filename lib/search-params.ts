import { MEDIA_TYPES } from "@/validation/search";
import { parseAsStringLiteral } from "nuqs/server";
import {
  createLoader,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const searchParsers = {
  searchTerm: parseAsString.withDefault(""),
  types: parseAsArrayOf(parseAsStringLiteral(MEDIA_TYPES)).withDefault([]),
  page: parseAsInteger.withDefault(1),
};

export const searchOptions = { shallow: false, clearOnDefault: true };
export const loadCommonParams = createLoader(searchParsers);
