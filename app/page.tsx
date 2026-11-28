"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";
import { cn } from "cn";
import {
  StackedProgressBar,
  StackedProgressBarLegend,
  StackedProgressBarLegendDot,
  StackedProgressBarLegendItem,
  StackedProgressBarLegendLabel,
  StackedProgressBarProvider,
  StackedProgressBarSegment,
} from "@/components/ui/stacked-progress-bar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";

export default function Home() {
  function getRandomDate(start: Date, end: Date) {
    const startTime = start.getTime();
    const endTime = end.getTime();
    // eslint-disable-next-line react-hooks/purity
    const randomTime = startTime + Math.random() * (endTime - startTime);
    return new Date(randomTime);
  }

  // Example: Random date between Jan 1, 2020 and today
  const start = new Date(2020, 0, 1); // Month is 0-indexed (0 = Jan)
  const end = new Date();

  const arr = [
    {
      name: "Plur1bus",
      status: "Watching",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: 5,
      total: 10,
    },
    {
      name: "Dark Matter",
      status: "Pending",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: 0,
      total: 10,
    },
    {
      name: "Kingsman",
      status: "Complete",
      type: ["movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
    },
    {
      name: "Invincible",
      status: "Watching",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: 24,
      total: 33,
      img: "/images/invincible.jpg",
    },
    {
      name: "Rick and Morty",
      status: "Watching",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: 36,
      total: 91,
      img: "/images/R&M.jpg",
    },
    {
      name: "Gravity Falls",
      status: "Complete",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: 40,
      total: 40,
      img: "/images/postcard.jpg",
    },
    {
      name: "Dorohedoro",
      status: "Watching",
      type: ["anime"],
      date: getRandomDate(start, end),
      progress: 5,
      total: 24,
      img: "/images/dorohedoro2.jpeg",
    },
    {
      name: "The Secret World of Arrietty",
      status: "Complete",
      type: ["anime", "movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
      img: "/images/arrietty_large.jpg",
    },
    {
      name: "Superbad",
      status: "Dropped",
      type: ["movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
    },
  ];

  return (
    <div>
      <main className="flex gap-6 h-250 flex-wrap justify-center">
        {arr.map((e, index) => {
          return (
            <Card
              key={index}
              className="w-md h-60 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white pb-0"
            >
              <Image
                className="w-120 h-31.25 rounded-none! mask-b-from-75% mask-b-to-98%"
                src={e.img ?? "/images/no_img.jpg"}
                alt={""}
                width={480}
                height={125}
              />
              <CardHeader className="-mt-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl">{e.name}</CardTitle>
                  <Badge
                    className={cn(
                      "bg-white text-black", // Base classes, applies to all
                      {
                        "bg-[hsl(120,100%,89.6%)]": e.status === "Complete",
                        "bg-[hsl(215,100%,89.6%)]": e.status === "Watching",
                        "bg-[hsl(55,100%,89.6%)]": e.status === "Pending",
                        "bg-[hsl(0,100%,89.6%)]": e.status === "Dropped",
                      },
                    )}
                  >
                    {e.status}
                  </Badge>
                </div>
                <CardDescription>
                  <span>{e.date.toDateString()}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-between mt-auto">
                <div>
                  {e.total && (
                    <p>
                      {e.progress} / {e.total}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {e.type.map((type, i) => {
                    return (
                      <Badge key={i} className="bg-[#FAF9F6] text-black">
                        {type}
                      </Badge>
                    );
                  })}
                </div>
              </CardContent>
              <Progress
                className="mt-auto"
                value={e.total && e.progress ? (e.progress / e.total) * 100 : 0}
              ></Progress>
            </Card>
          );
        })}

        <div className="w-200 h-50 border p-6">
          <StackedProgressBarProvider max={40}>
            <StackedProgressBar>
              <HoverCard>
                <HoverCardTrigger
                  delay={10}
                  closeDelay={100}
                  render={
                    <StackedProgressBarSegment
                      value={15}
                      className="bg-purple-500"
                    />
                  }
                />
                <HoverCardContent className="flex w-64 flex-col gap-0.5">
                  <div className="font-semibold">_ season 1</div>
                  <div>
                    11/22
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Finished on {getRandomDate(start, end).toDateString()}
                  </div>
                </HoverCardContent>
              </HoverCard>
              <HoverCard>
                <HoverCardTrigger
                  delay={10}
                  closeDelay={100}
                  render={
                    <StackedProgressBarSegment
                      value={5}
                      className="bg-cyan-500"
                    />
                  }
                />
                <HoverCardContent className="flex w-64 flex-col gap-0.5">
                  <div className="font-semibold">_ season 2</div>
                  <div>
                    The React Framework - created and maintained by @vercel.
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Joined December 2021
                  </div>
                </HoverCardContent>
              </HoverCard>
            </StackedProgressBar>
          </StackedProgressBarProvider>
        </div>

        {/* <div className="flex flex-col gap-5 w-full max-w-sm">
          <Progress
            value={value}
            className="w-full"
            style={{
              color: `hsl(${value * 1.2}, 100%, 40%)`,
            }}
          />
          <Slider
            value={value}
            onValueChange={(value) => setValue(value as number)}
            min={0}
            max={100}
            step={1}
          />
        </div> */}

        {/* {arr.map((e, index) => {
          return (
            <div
              key={index}
              className="flex h-24 p-4 text-xl border-3 border-secondary mb-4 rounded-tl-lg rounded-br-lg "
            >
              <p>{e.name}&nbsp;-&nbsp;</p>
              <p>{e.status}</p>
            </div>
          );
        })} */}

        {/* <div className="h-24 flex justify-center items-center relative">
          <div className="absolute w-full h-full inset-0 rounded-lg bg-linear-to-br from-green-200 via-cyan-500 to-violet-500"></div>

          <div className="absolute w-full h-full inset-0 rounded-lg bg-[radial-gradient(at_4%_6%,#93ffb6_0px,transparent_50%),radial-gradient(at_32%_71%,#28ffe4_0px,transparent_50%),radial-gradient(at_72%_81%,#106ee8_0px,transparent_50%),radial-gradient(at_82%_32%,#18556c_0px,transparent_50%)] bg-[#1e1e1e]"></div>
          <div className="absolute w-full h-full inset-0 rounded-lg bg-[radial-gradient(at_34%_32%,#cbffce_0px,transparent_50%),radial-gradient(at_57%_11%,#90e0ab_0px,transparent_50%),radial-gradient(at_13%_100%,#4682b4_0px,transparent_50%),radial-gradient(at_94%_20%,#0fc1a1_0px,transparent_50%)] bg-[#cbffce]"></div>

          <div className="relative w-[99%] h-[94%] bg-black rounded p-4">
            <div className="text-white">
              <p>this is some text here inside the thing</p>
            </div>
          </div>
        </div> */}
      </main>
    </div>
  );
}
