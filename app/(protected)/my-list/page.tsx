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
