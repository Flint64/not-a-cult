import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import {
  StackedProgressBar,
  StackedProgressBarProvider,
  StackedProgressBarSegment,
} from "./ui/stacked-progress-bar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { getRandomDate } from "@/lib/functions/general";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function MediaCard({ media }: { media: any }) {
  // Example: Random date between Jan 1, 2020 and today
  const start = new Date(2020, 0, 1); // Month is 0-indexed (0 = Jan)
  const end = new Date();

  const total = Array.isArray(media.episodes)
    ? media.episodes.reduce((acc: number, num: number) => acc + num, 0)
    : 0;
  const progress = Array.isArray(media.progress)
    ? media.progress.reduce((acc: number, num: number) => acc + num, 0)
    : 0;

  const [overflow, setOverflow] = useState<boolean>(false);
  const titleRef = useRef<HTMLDivElement>(null);

  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [selectedSeason, setSelectedSeason] = useState<number>(0);

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const update = () => setOverflow(el.scrollWidth > el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [media.name]);

  return (
    <div>
      <MediaDialog
        media={media}
        open={openDialog}
        onOpenChange={setOpenDialog}
        season={selectedSeason}
      />

      <Card
        className={cn(
          "w-md h-80 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white pb-0",
          {
            "pb-4": !media.episodes,
          },
        )}
      >
        <Image
          onClick={() => {
            setSelectedSeason(1);
            setOpenDialog(true);
          }}
          className="w-120 h-31.25 rounded-none! mask-b-from-75% mask-b-to-98% shrink-0 cursor-pointer"
          src={media.img ?? "/images/no_img.jpg"}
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
                  {media.name}
                </CardTitle>
              }
            />
            {overflow && (
              <TooltipContent>
                <p className="text-white">{media.name}</p>
              </TooltipContent>
            )}
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger
              nativeButton={false}
              render={
                <div className="flex justify-end cursor-pointer">
                  <StatusBadge status={media.status} />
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
              <DropdownMenuSeparator />
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Row 2: rating */}
          <div className="col-span-2 my-3.5">
            <RatingStars />
          </div>

          {/* Row 3: description (takes the leftover space) */}
          <p className="col-span-2 line-clamp-2 self-start text-muted-foreground">
            {media.description ?? "No Description Found"}
          </p>

          {/* Row 4: progress + types */}
          <p
            className={cn("", {
              invisible: !media.episodes,
            })}
          >
            <span className="flex gap-2 flex-row items-center">
              {/* <CircleMinus className="inline size-4 cursor-pointer hover:text-[hsl(0,100%,75%)]" /> */}
              {progress} / {total}
              {/* <CirclePlus className="inline size-4 cursor-pointer hover:text-[hsl(120,100%,75%)]" /> */}
            </span>
          </p>
          <div className="flex w-full gap-2 justify-end">
            {media.type.map((type: string, i: number) => (
              <Badge key={i} className="bg-[#FAF9F6] text-black">
                {type}
              </Badge>
            ))}
          </div>
        </CardContent>

        {/* Progress bar: the same block as before, moved out of the grid, last child of <Card> */}
        {media.episodes && (
          <StackedProgressBarProvider max={100}>
            <StackedProgressBar className="mt-auto shrink-0 cursor-pointer border-b border-black">
              {media.episodes?.map((eps: number, index: number) => (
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
                        eps ? ((media.progress?.[index] ?? 0) / eps) * 100 : 0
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
                      {media.name} Season {index + 1}
                    </div>
                    <div>
                      <CircleMinus className="inline size-4 cursor-pointer hover:text-[hsl(0,100%,35%)] mr-1" />
                      {media.progress[index] ?? 0} / {media.episodes[index]}
                      <CirclePlus className="inline size-4 cursor-pointer hover:text-[hsl(120,100%,35%)] ml-1" />
                      <span className="flex gap-2 flex-row items-center"></span>
                    </div>
                    <RatingStars />
                    <div className="text-xs text-muted-foreground">
                      Finished on {getRandomDate(start, end).toDateString()}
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
