"use client";

import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import {
  StackedProgressBar,
  StackedProgressBarProvider,
  StackedProgressBarSegment,
} from "./ui/stacked-progress-bar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import RatingStars from "./RatingStars";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLayoutEffect, useRef, useState } from "react";
import { CircleMinus, CirclePlus } from "lucide-react";
import { MediaDialog } from "./MediaDialog";
import StatusBadge from "./StatusBadge";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MediaListItem } from "@/app/(protected)/actions";

export default function MediaCard({ item }: { item: MediaListItem }) {
  const [overflow, setOverflow] = useState<boolean>(false);
  const titleRef = useRef<HTMLDivElement>(null);

  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [selectedSeason, setSelectedSeason] = useState<number>(0);

  const totalEpisodes = item.media.seasons.reduce(
    (acc, val) => acc + val.episodeCount,
    0,
  );

  const tempProgress = item.media.seasons.map((s) => {
    return s.listSeasons.reduce((acc, val) => acc + val.progress, 0);
  });

  const totalProgress = tempProgress.reduce(
    (partialSum, a) => partialSum + a,
    0,
  );

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const update = () => setOverflow(el.scrollWidth > el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [item.media.title]);

  return (
    <div>
      <MediaDialog
        item={item}
        open={openDialog}
        onOpenChange={setOpenDialog}
        season={selectedSeason}
      />

      <Card
        className={cn(
          "w-md h-80 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white pb-0",
          {
            "pb-4": !item.media.seasons.length,
          },
        )}
      >
        <Image
          onClick={() => {
            setSelectedSeason(1);
            setOpenDialog(true);
          }}
          className="w-120 h-31.25 rounded-none! mask-b-from-75% mask-b-to-98% shrink-0 cursor-pointer"
          src={item.media.image ?? "/images/no_img.jpg"}
          alt={""}
          width={480}
          height={125}
        />

        <CardContent className="-mt-4 grid min-h-0 flex-1 grid-cols-[1fr_auto] grid-rows-[auto_auto_1fr_auto] items-center gap-x-2">
          {/* Row 1: title + status */}
          <Tooltip>
            <TooltipTrigger
              render={
                <CardTitle
                  onClick={() => {
                    setSelectedSeason(1);
                    setOpenDialog(true);
                  }}
                  ref={titleRef}
                  className="min-w-0 truncate text-[22px] cursor-pointer"
                >
                  {item.media.title}
                </CardTitle>
              }
            />
            {overflow && (
              <TooltipContent>
                <p className="text-white">{item.media.title}</p>
              </TooltipContent>
            )}
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger
              nativeButton={false}
              render={
                <div className="flex justify-end cursor-pointer">
                  <StatusBadge status={item.status} />
                </div>
              }
            />
            <DropdownMenuContent className="w-40" align="start">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                <DropdownMenuItem>Complete</DropdownMenuItem>
                <DropdownMenuItem>Watching</DropdownMenuItem>
                <DropdownMenuItem>Dropped</DropdownMenuItem>
                <DropdownMenuItem>On Hold</DropdownMenuItem>
                <DropdownMenuItem>Pending</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Row 2: rating */}
          <div className="col-span-2 my-3.5">
            <RatingStars />
          </div>

          {/* Row 3: description (takes the leftover space) */}
          <p className="col-span-2 line-clamp-2 self-start text-muted-foreground">
            {item.media.description ?? "No Description Found"}
          </p>

          {/* Row 4: progress + types */}
          <p
            className={cn("", {
              invisible: !item.media.seasons.length,
            })}
          >
            <span className="flex gap-2 flex-row items-center">
              {totalProgress} / {totalEpisodes}
            </span>
          </p>
          <div className="flex w-full gap-2 justify-end">
            {item.media.types.map((type) => (
              <Badge variant={type} key={type}>
                {type}
              </Badge>
            ))}
          </div>
        </CardContent>

        {/* Progress bar: the same block as before, moved out of the grid, last child of <Card> */}
        {item.media.seasons && (
          <StackedProgressBarProvider max={100}>
            <StackedProgressBar className="mt-auto shrink-0 cursor-pointer border-b border-black">
              {item.media.seasons?.map((season, index: number) => (
                <HoverCard key={index}>
                  <HoverCardTrigger
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSeason(index + 1);
                      setOpenDialog(true);
                    }}
                    delay={150}
                    closeDelay={50}
                    render={
                      <div className="flex-1 not-last:border-r-3 not-last:border-r-black border-t border-gray-300" />
                    }
                  >
                    <StackedProgressBarSegment
                      value={
                        (season.listSeasons[0].progress / season.episodeCount) *
                        100
                      }
                    />
                  </HoverCardTrigger>
                  <HoverCardContent
                    className="flex w-64 flex-col gap-0.5"
                    sideOffset={10}
                  >
                    <div
                      className="font-semibold text-lg cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSeason(index + 1);
                        setOpenDialog(true);
                      }}
                    >
                      {item.media.title} Season {index + 1}
                    </div>
                    <div>
                      <CircleMinus className="inline size-4 cursor-pointer hover:text-[hsl(0,100%,35%)] mr-1" />
                      {season.listSeasons[0].progress ?? 0} /{" "}
                      {season.episodeCount}
                      <CirclePlus className="inline size-4 cursor-pointer hover:text-[hsl(120,100%,35%)] ml-1" />
                      <span className="flex gap-2 flex-row items-center"></span>
                    </div>
                    <RatingStars />
                    <div className="text-xs text-muted-foreground">
                      Finished on {item.finishedAt}
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ))}
            </StackedProgressBar>
          </StackedProgressBarProvider>
        )}
      </Card>
    </div>
  );
}
