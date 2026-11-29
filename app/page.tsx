"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import DisplayCard from "@/components/DisplayCard";
import { getRandomDate } from "@/lib/functions/general";

export default function Home() {
  // Example: Random date between Jan 1, 2020 and today
  const start = new Date(2020, 0, 1); // Month is 0-indexed (0 = Jan)
  const end = new Date();

  const arr = [
    {
      name: "Plur1bus",
      status: "Watching",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: [5],
      total: 10,
    },
    {
      name: "Dark Matter",
      status: "Pending",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: [0],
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
      progress: [8, 8, 7],
      episodes: [8, 8, 8, 8],
      img: "/images/invincible.jpg",
    },
    {
      name: "Rick and Morty",
      status: "Watching",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: [11, 10, 10, 5],
      img: "/images/R&M.jpg",
      episodes: [11, 10, 10, 10, 10, 10, 10, 10, 10],
    },
    {
      name: "Gravity Falls",
      status: "Complete",
      type: ["series"],
      date: getRandomDate(start, end),
      progress: [20, 5],
      img: "/images/postcard.jpg",
      episodes: [20, 20],
      description:
        "Twin siblings Dipper and Mabel Pines spend the summer at their great-uncle's tourist trap in the enigmatic Gravity Falls, Oregon.",
    },
    {
      name: "Dorohedoro",
      status: "Watching",
      type: ["anime"],
      date: getRandomDate(start, end),
      progress: [7],
      episodes: [12, 11],
      img: "/images/dorohedoro2.jpeg",
      description: `Hole—a dark, decrepit, and disorderly district where the strong prey on the weak and death is an ordinary occurrence—is all but befitting of the name given to it. A realm separated from law and ethics, it is a testing ground to the magic users who dominate it. As a race occupying the highest rungs of their society, the magic users think of the denizens of Hole as no more than insects. Murdered, mutilated, and made experiments without a second thought, the powerless Hole dwellers litter the halls of Hole's hospital on a daily basis.

Possessing free access to and from the cesspool, and with little challenge to their authority, the magic users appear indomitable to most—aside for a few. Caiman, more reptile than man, is one such individual. He hunts them on a heedless quest for answers with only a trusted pair of bayonets and his immunity to magic. Cursed by his appearance and tormented by nightmares, magic users are his only clue to restoring his life to normal. With his biggest obstacle being his stomach, his female companion Nikaidou, who runs the restaurant Hungry Bug, is his greatest ally.`,
    },
    {
      name: "The Secret World of Arrietty",
      status: "Complete",
      type: ["anime", "movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
      img: "/images/arrietty_large.jpg",
      description: `While spending the summer at his aunt's house, the young but sickly Shou makes an amazing discovery: after following the house cat into the bushes, he gets a glimpse of a miniature girl about the size of his finger! Calling her kind "Borrowers," as they survive on tiny bits of human possessions, the girl introduces herself as Arrietty. As he discovers that she lives in the house basement with her parents, Pod and Homily, Shou becomes imaginably excited at the idea of such unique neighbors.

However, he fails to understand the adversities they face on a daily basis. In addition to keeping their existence hidden, they must also embark on perilous adventures into human territory, from the house to the outdoors, in order to make a living. Despite her parents' warnings, Arrietty befriends Shou, stirring up unexpected events that may change their lives forever.

Delighting the eye and conquering the heart, the breath-taking story of a friendship transcending the tensions between two different human kinds begins.`,
    },
    {
      name: "Superbad",
      status: "Dropped",
      type: ["movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
    },
    {
      name: "The League of Extraordinary Gentlemen 2: Electric Boogaloo",
      status: "Complete",
      type: ["movie"],
      date: getRandomDate(start, end),
      progress: null,
      total: null,
    },
  ];

  return (
    <div className="w-full mb-5">
      {/* <h1 className="text-2xl font-noto-serif mb-4 text-white">
      All Media
      </h1> */}
      {/* <ParamSearch defaultValue="" /> */}
      {/* <ScrollToTop className="fixed bottom-12 left-5 rounded-3xl" /> */}
      <main
        className="grid gap-6 mx-auto mb-8"
        style={{
          gridTemplateColumns: "repeat(auto-fill, 450px)",
          justifyContent: "center",
        }}
      >
        {arr.map((e, index) => {
          return <DisplayCard key={index} media={e} />;
        })}       
      </main>
    </div>
  );
}
