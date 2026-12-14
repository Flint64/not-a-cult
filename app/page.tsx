import MediaSearchCard from "@/components/MediaSearchCard";
import ClientSearch from "@/components/ClientSearch";
import ClientPagination from "@/components/ClientPagination";
import { loadCommonParams } from "@/lib/search-params";
import { SearchParams } from "nuqs/server";
import { getCatalogList } from "./(unprotected)/actions";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await loadCommonParams(searchParams);
  const { items, totalPages } = await getCatalogList(params);

  return (
    <div className="w-full mb-5 flex flex-col items-center">
      <main className="w-[90%] flex flex-col items-center gap-6">
        <h1 className="text-3xl text-white underline">Media Catalog</h1>
        <ClientSearch />
        {items.map((e, index) => {
          return <MediaSearchCard key={index} media={e} />;
        })}
      </main>
      <ClientPagination totalPages={totalPages} />
    </div>
  );
}

{
}
