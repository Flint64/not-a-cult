import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { cn } from "cn";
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
import { MouseEvent, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, CircleMinus, CirclePlus } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DisplayCard({ media }: { media: any }) {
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
    <Card className="w-md h-80 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white pb-0">
      <Image
        className="w-120 h-31.25 rounded-none! mask-b-from-75% mask-b-to-98% shrink-0"
        src={media.img ?? "/images/no_img.jpg"}
        alt={""}
        width={480}
        height={125}
      />
      {/* <CardHeader className="-mt-4">
        <div className="flex justify-between items-center">
          <Tooltip>
            <TooltipTrigger
              render={
                <CardTitle
                  ref={titleRef}
                  className="text-xl w-85 overflow-hidden whitespace-nowrap text-ellipsis mb-1"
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

          <Badge
            className={cn(
              "bg-white text-black", // Base classes, applies to all
              {
                "bg-[hsl(120,100%,89.6%)]": media.status === "Complete",
                "bg-[hsl(215,100%,89.6%)]": media.status === "Watching",
                "bg-[hsl(55,100%,89.6%)]": media.status === "Pending",
                "bg-[hsl(0,100%,89.6%)]": media.status === "Dropped",
              },
            )}
          >
            {media.status}
          </Badge>
        </div>
        <CardDescription className="mt-1">
          <RatingStars />
        </CardDescription>
      </CardHeader> */}

      <CardContent className="-mt-4 grid min-h-0 flex-1 grid-cols-[1fr_auto] grid-rows-[auto_auto_1fr_auto] items-center gap-x-2">
        {/* Row 1: title + status */}
        <Tooltip>
          <TooltipTrigger
            render={
              <CardTitle
                ref={titleRef}
                className="min-w-0 truncate text-[22px]"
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
        <div className="flex justify-end">
          <Badge
            className={cn("bg-white text-black", {
              "bg-[hsl(120,100%,89.6%)]": media.status === "Complete",
              "bg-[hsl(215,100%,89.6%)]": media.status === "Watching",
              "bg-[hsl(55,100%,89.6%)]": media.status === "Pending",
              "bg-[hsl(0,100%,89.6%)]": media.status === "Dropped",
            })}
          >
            {media.status}
          </Badge>
        </div>

        {/* Row 2: rating */}
        <div className="col-span-2 my-3.5">
          <RatingStars />
        </div>

        {/* Row 3: description (takes the leftover space) */}
        <p className="col-span-2 line-clamp-2 self-start text-muted-foreground">
          {media.description ?? "No Description Found"}
        </p>

        {/* Row 4: progress + types */}
        <p>
          <span className="flex gap-2 flex-row items-center">
            <CircleMinus className="inline size-4 cursor-pointer hover:text-[hsl(0,100%,75%)]" />
            {progress} / {total}
            <CirclePlus className="inline size-4 cursor-pointer hover:text-[hsl(120,100%,75%)]" />
          </span>
        </p>
        <div className="flex gap-2 justify-end">
          {media.type.map((type: string, i: number) => (
            <Badge key={i} className="bg-[#FAF9F6] text-black">
              {type}
            </Badge>
          ))}
        </div>
      </CardContent>

      {/* Progress bar: the same block as before, moved out of the grid, last child of <Card> */}
      <StackedProgressBarProvider max={100}>
        <StackedProgressBar className="mt-auto shrink-0 cursor-pointer border-b border-black">
          {media.episodes?.map((eps: number, index: number) => (
            <HoverCard key={index}>
              <HoverCardTrigger
                delay={150}
                closeDelay={50}
                render={
                  <div className="flex-1 not-last:border-r-3 not-last:border-r-black border-t border-gray-300" />
                }
              >
                <StackedProgressBarSegment
                  value={eps ? ((media.progress?.[index] ?? 0) / eps) * 100 : 0}
                />
              </HoverCardTrigger>
              <HoverCardContent
                className="flex w-64 flex-col gap-0.5"
                sideOffset={10}
              >
                <div className="font-semibold text-lg">
                  {media.name} Season {index + 1}
                </div>
                <div>
                  {media.progress[index] ?? 0} / {media.episodes[index]}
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

      {/* <CardContent className="flex justify-between">
        <div>
          <div>
            <p className="text-muted-foreground w-[95%] -mt-1 mb-2 h-15 overflow-hidden text-ellipsis">
              {media.description ?? "No Description Found"}
            </p>
          </div>
          <p>
            {progress} / {total}
          </p>
        </div>
        <div className="flex gap-2 items-end">
          {media.type.map((type: string, i: number) => {
            return (
              <Badge key={i} className="bg-[#FAF9F6] text-black">
                {type}
              </Badge>
            );
          })}
        </div>
      </CardContent>

      
      <StackedProgressBarProvider max={100}>
        <StackedProgressBar className="mt-auto shrink-0 cursor-pointer border-b border-black">
          {media.episodes?.map((eps: number, index: number) => (
            <HoverCard key={index}>
              <HoverCardTrigger
                delay={150}
                closeDelay={50}
                render={
                  <div className="flex-1 not-last:border-r-3 not-last:border-r-black border-t border-gray-300" />
                }
              >
                <StackedProgressBarSegment
                  value={eps ? ((media.progress?.[index] ?? 0) / eps) * 100 : 0}
                />
              </HoverCardTrigger>
              <HoverCardContent
                className="flex w-64 flex-col gap-0.5"
                sideOffset={10}
              >
                <div className="font-semibold">
                  {media.name} Season {index + 1}
                </div>
                <div>
                  {media.progress[index] ?? 0} / {media.episodes[index]}
                </div>
                <RatingStars />
                <div className="text-xs text-muted-foreground">
                  Finished on {getRandomDate(start, end).toDateString()}
                </div>
              </HoverCardContent>
            </HoverCard>
          ))}
        </StackedProgressBar>
      </StackedProgressBarProvider> */}
    </Card>
  );
}
