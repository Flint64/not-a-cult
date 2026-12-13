"use client";

import Image from "next/image";
import { Card } from "./ui/card";
import type { MediaWithSeasons } from "@/db/schema";
import { formatRuntime } from "@/lib/functions/general";
import { Badge } from "./ui/badge";
import { CirclePlus } from "lucide-react";
import { searchOptions, searchParsers } from "@/lib/search-params";
import { useQueryStates } from "nuqs";

export default function MediaSearchCard({
  media,
}: {
  media: MediaWithSeasons;
}) {
  const [, setFilters] = useQueryStates(searchParsers, searchOptions);

  return (
    <Card className="w-full h-fit md:w-fit md:h-33 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white m-0 p-0 flex gap-1 md:flex-row items-center">
      <div>
        <Image
          className="h-31.25 w-full rounded-none!"
          src={media.image ?? "/images/no_img.jpg"}
          alt={""}
          width={480}
          height={125}
        />
      </div>
      <div className="py-2 px-4 flex flex-col gap-3 md:gap-1 md:w-250">
        <div>
          <span className="flex justify-between items-center">
            <h1 className="text-xl">{media.title}</h1>
            <CirclePlus className="cursor-pointer hover:text-green-400" />
          </span>
          <p className="text-muted-foreground line-clamp-3 md:line-clamp-2">
            {media.description}
          </p>
        </div>
        <div className="flex justify-between">
          <div>
            {media.seasons.length > 0 && <p>{media.seasons.length} Seasons</p>}
          </div>
          <div>
            {media.runtime && <p>Runtime: {formatRuntime(media.runtime)}</p>}
          </div>
          <div>
            {media.airingStatus && (
              <Badge variant={"airingStatus"}>{media.airingStatus}</Badge>
            )}
          </div>
        </div>
        <div className="flex  items-center justify-between w-full">
          <p>
            Release Date:
            <br /> {new Date(media.releaseDate ?? "").toLocaleDateString()}
          </p>
          <div className="flex  items-center gap-2">
            {media.types.map((type, index) => {
              return (
                <Badge
                  className="cursor-pointer"
                  key={index}
                  variant={type}
                  onClick={() => setFilters({ types: [type], page: 1 })}
                >
                  {type}
                </Badge>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
