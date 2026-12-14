import MediaCard from "@/components/MediaCard";
import { getListItems, MediaListItem } from "../actions";
import ClientSearch from "@/components/ClientSearch";
import ClientPagination from "@/components/ClientPagination";
import { SearchParams } from "nuqs/server";
import { loadCommonParams } from "@/lib/search-params";

export default async function MyList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await loadCommonParams(searchParams);
  const listItems = await getListItems({ listId: 7 });
  // const { items, totalPages } = await getCatalogList(params);

  // TODO: Next up, need to pull the right list when viewing this or the shared list pages from the db and pass it in instead of it being hardcoded.
  // TODO: Need to make sure that the list pages can search/filter/paginate correctly
  // TODO: Need to fix the StatusBadge component so it displays colors and values correctly
  // TODO: Maybe swap this to a grid layout as well? Would be nice if it matched the recipe site, that grid is nice having it centered but flowing left

  return (
    <div className="gap-4 w-full mb-5 flex flex-col items-center">
      <h1 className="text-3xl text-white underline">My List</h1>
      <ClientSearch />
      <div className="flex gap-6 flex-wrap">
        {listItems.items.map((item: MediaListItem) => {
          return <MediaCard item={item} key={item.mediaId} />;
        })}
      </div>
      <ClientPagination totalPages={listItems.totalPages} />
    </div>
  );
}
