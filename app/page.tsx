import MediaSearchCard from "@/components/MediaSearchCard";
import { getMediaList } from "./(unprotected)/actions";
import ClientSearch from "@/components/ClientSearch";
import ClientPagination from "@/components/ClientPagination";

export default async function Home() {
  const mediaList = await getMediaList(1, 10);
  console.log(mediaList);

  return (
    <div className="w-full mb-5">
      <main className="w-[90%] flex justify-center flex-col items-center gap-6">
        <h1 className="text-3xl text-white underline">Media Catalog</h1>
        <ClientSearch />
        {mediaList.items.map((e, index) => {
          return <MediaSearchCard key={index} media={e} />;
        })}
      </main>
      <ClientPagination />
    </div>
  );
}

{
}
