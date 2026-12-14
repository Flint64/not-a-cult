"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";
import { ChevronDown, ChevronUp, CircleMinus, CirclePlus } from "lucide-react";
import Image from "next/image";
import { useLayoutEffect, useState } from "react";
import RatingStars from "./RatingStars";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "./ui/separator";
import StatusBadge from "./StatusBadge";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { MediaListItem } from "@/app/(protected)/actions";

interface MediaDialogProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  item: MediaListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  season: number;
}

export function MediaDialog({
  item,
  open,
  onOpenChange,
  season,
}: MediaDialogProps) {
  const [descEl, setDescEl] = useState<HTMLElement | null>(null);
  const [expandedDescription, setExpandedDescription] = useState(false);

  const [overflow, setOverflow] = useState<boolean>(false);

  useLayoutEffect(() => {
    if (!descEl) return;
    const update = () => {
      if (!expandedDescription) {
        setOverflow(descEl.scrollHeight > descEl.clientHeight);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(descEl);
    return () => ro.disconnect();
  }, [descEl, item.media.description, expandedDescription]);

  // const episodes: number[] = Array.isArray(media.episodes)
  //   ? media.episodes
  //   : [];

  // const genre: string[] = Array.isArray(media.genre) ? media.genre : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm h-fit bg-primary text-white sm:max-w-150 text-lg max-h-[80vh] overflow-y-scroll pb-0 px-0">
        <DialogHeader className="h-fit">
          <DialogTitle className="text-2xl pb-1 px-4 flex justify-between pr-10 items-center">
            <span>{item.media.title}</span>{" "}
            <span>
              <CirclePlus className="size-5 cursor-pointer hover:text-green-400" />
            </span>
          </DialogTitle>
          <Image
            className="w-full h-30 rounded-none! shrink-0"
            src={item.media.image ?? "/images/no_img.jpg"}
            alt={""}
            width={480}
            height={125}
          />
        </DialogHeader>

        <div className="relative flex justify-center items-center py-2 -mt-3 -mb-3 mx-6">
          <Separator className="flex-1" />
          <span className="mx-3 text-xl text-muted-foreground">
            Description
          </span>
          <Separator className="flex-1" />
        </div>

        <DialogDescription
          ref={setDescEl}
          className={cn(
            "max-h-25 min-h-fit overflow-hidden transition-[max-height] duration-300 ease-out px-4",
            {
              "mask-b-from-75% mask-b-to-98%": overflow && !expandedDescription,
              "max-h-50 overflow-y-auto": expandedDescription,
            },
          )}
        >
          <pre className="-mx-4 px-4 text-wrap font-[inherit] text-sm">
            {item.media.description ?? "No Description Found"}
          </pre>
        </DialogDescription>
        {overflow && !expandedDescription && (
          <Button
            className="-mt-3 focus-visible:border-none focus-visible:ring-primary focus:ring-primary"
            onClick={() => {
              setExpandedDescription(true);
            }}
          >
            <ChevronDown />
          </Button>
        )}
        {overflow && expandedDescription && (
          <Button
            className="-mt-3 focus-visible:border-none focus-visible:ring-primary focus:ring-primary"
            onClick={() => {
              descEl?.scrollTo(0, 0);
              setExpandedDescription(false);
            }}
          >
            <ChevronUp />
          </Button>
        )}

        <div className="relative flex items-center py-2 -mt-3 mx-6">
          <Separator className="flex-1" />
          <span className="mx-3 text-xl text-muted-foreground">
            General Info
          </span>
          <Separator className="flex-1" />
        </div>

        <div className="flex justify-between items-center px-4">
          <div className="-mt-4">
            <p className="mb-2">Overall Rating:</p>
            <RatingStars />
          </div>
          <div>
            {item.media.seasons?.length && (
              <div>
                <p>{item.media.seasons?.length + " Seasons"} </p>
              </div>
            )}
          </div>
          {item.media.seasons.length > 0 && (
            <div>
              <p className="mb-2">Season Avg.</p>
              <RatingStars />
            </div>
          )}
        </div>

        <div className="flex justify-between px-4">
          <div>
            <p>Status:</p>
            <DropdownMenu>
              <DropdownMenuTrigger
                nativeButton={false}
                render={
                  <div className="cursor-pointer">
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
          </div>

          <div>
            <p>Category:</p>
            <div className="flex gap-2">
              {item.media.types.map((type: string, i: number) => (
                <Badge key={i} className="bg-[#FAF9F6] text-black">
                  {type}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* <div className="flex justify-center">
          <div className="flex gap-2">
            <Badge>Genre?</Badge>
            {genre.map((genre: string, i: number) => (
              <Badge key={i} className="bg-[#FAF9F6] text-black">
                {genre}
              </Badge>
            ))}
          </div>
        </div> */}

        {item.media.seasons.length > 0 && (
          <div className="relative flex items-center py-2 -mt-3 mx-6">
            <Separator className="flex-1" />
            <span className="mx-3 text-xl text-muted-foreground">Seasons</span>
            <Separator className="flex-1" />
          </div>
        )}

        <div className="flex w-full justify-center -mt-5">
          <Tabs
            key={season}
            defaultValue={`S${season}`}
            // value={`${season}`}
            className="dark w-full"
          >
            {item.media.seasons.length > 0 && (
              <TabsList className="my-4 h-auto! flex w-full flex-wrap justify-center gap-1 bg-transparent p-0">
                {item.media.seasons.map((_, index) => (
                  <TabsTrigger
                    className="w-14 flex-none h-8"
                    key={index}
                    value={`S${index + 1}`}
                  >
                    S{index + 1}
                  </TabsTrigger>
                ))}
              </TabsList>
            )}

            {item.media.seasons?.map((season, index: number) => (
              <TabsContent
                key={index}
                value={`S${index + 1}`}
                className="-mt-3 text-[16px]"
              >
                <div className="flex justify-between text-lg px-4 pb-4 items-center">
                  <div>
                    <p className="mb-1">Season {index + 1}:</p>
                    <span className="flex gap-2 flex-row items-center">
                      <CircleMinus className="inline size-4 cursor-pointer hover:text-[hsl(0,100%,75%)]" />
                      {season.listSeasons[0].progress ?? 0} /{" "}
                      {season.episodeCount}
                      <CirclePlus className="inline size-4 cursor-pointer hover:text-[hsl(120,100%,75%)]" />
                    </span>
                  </div>
                  <div>
                    <p className="mb-1">Season {index + 1} Rating:</p>
                    <RatingStars />
                  </div>
                </div>
                <Progress
                  max={season.episodeCount}
                  value={season.listSeasons[0].progress ?? 0}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
