import MediaSearchCard from "@/components/MediaSearchCard";
import { getMediaList } from "./(unprotected)/actions";

export default async function Home() {
  // const mediaList = await getMediaList();
  // console.log(mediaList);

  const mediaList = [
    {
      id: 1,
      title: "Cowboy Bebop",
      types: ["anime"],
      image: null,
      description:
        "A crew of bounty hunters drifts through the solar system chasing bounties and outrunning their pasts.",
      releaseDate: "1998-04-03",
      airingStatus: "ended",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 1,
          mediaId: 1,
          seasonNumber: 1,
          episodeCount: 26,
        },
      ],
    },
    {
      id: 2,
      title: "Fullmetal Alchemist: Brotherhood",
      types: ["anime"],
      image: null,
      description:
        "Two brothers search for the Philosopher's Stone to restore their bodies after a failed alchemical ritual.",
      releaseDate: "2009-04-05",
      airingStatus: "ended",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 2,
          mediaId: 2,
          seasonNumber: 1,
          episodeCount: 64,
        },
      ],
    },
    {
      id: 3,
      title: "Attack on Titan",
      types: ["anime"],
      image: null,
      description:
        "Humanity lives behind enormous walls to survive man-eating Titans, until the walls are breached.",
      releaseDate: "2013-04-07",
      airingStatus: "ended",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 3,
          mediaId: 3,
          seasonNumber: 1,
          episodeCount: 25,
        },
        {
          id: 4,
          mediaId: 3,
          seasonNumber: 2,
          episodeCount: 12,
        },
        {
          id: 5,
          mediaId: 3,
          seasonNumber: 3,
          episodeCount: 22,
        },
        {
          id: 6,
          mediaId: 3,
          seasonNumber: 4,
          episodeCount: 28,
        },
      ],
    },
    {
      id: 4,
      title: "Frieren: Beyond Journey's End",
      types: ["anime"],
      image: null,
      description:
        "After the hero's party defeats the Demon King, an elf mage reflects on time, memory, and the people she outlives.",
      releaseDate: "2023-09-29",
      airingStatus: "ongoing",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 7,
          mediaId: 4,
          seasonNumber: 1,
          episodeCount: 28,
        },
        {
          id: 8,
          mediaId: 4,
          seasonNumber: 2,
          episodeCount: 10,
        },
      ],
    },
    {
      id: 5,
      title: "Spy x Family",
      types: ["anime"],
      image: null,
      description:
        "A spy, an assassin, and a telepath pose as a family for the sake of a covert mission.",
      releaseDate: "2022-04-09",
      airingStatus: "ongoing",
      runtime: 22,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 9,
          mediaId: 5,
          seasonNumber: 1,
          episodeCount: 25,
        },
        {
          id: 10,
          mediaId: 5,
          seasonNumber: 2,
          episodeCount: 12,
        },
      ],
    },
    {
      id: 6,
      title: "Spirited Away",
      types: ["anime", "movie"],
      image: null,
      description:
        "A young girl wanders into a world of spirits and must work in a bathhouse to free her parents.",
      releaseDate: "2001-07-20",
      airingStatus: null,
      runtime: 125,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [],
    },
    {
      id: 7,
      title: "Your Name.",
      types: ["anime", "movie"],
      image: null,
      description:
        "Two strangers mysteriously swap bodies and try to find each other across time and distance.",
      releaseDate: "2016-08-26",
      airingStatus: null,
      runtime: 107,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [],
    },
    {
      id: 8,
      title: "Inception",
      types: ["movie"],
      image: null,
      description:
        "A thief who steals secrets through shared dreams is offered a chance at redemption: plant an idea instead.",
      releaseDate: "2010-07-16",
      airingStatus: null,
      runtime: 148,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [],
    },
    {
      id: 9,
      title: "Parasite",
      types: ["movie"],
      image: null,
      description:
        "A struggling family schemes its way into the lives of a wealthy household, with unforeseen consequences.",
      releaseDate: "2019-05-30",
      airingStatus: null,
      runtime: 132,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [],
    },
    {
      id: 10,
      title: "The Dark Knight",
      types: ["movie"],
      image: null,
      description:
        "Batman faces the Joker, a chaotic criminal mastermind who pushes Gotham to its breaking point.",
      releaseDate: "2008-07-18",
      airingStatus: null,
      runtime: 152,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [],
    },
    {
      id: 11,
      title: "Breaking Bad",
      types: ["series"],
      image: null,
      description:
        "A high school chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine.",
      releaseDate: "2008-01-20",
      airingStatus: "ended",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 11,
          mediaId: 11,
          seasonNumber: 1,
          episodeCount: 7,
        },
        {
          id: 12,
          mediaId: 11,
          seasonNumber: 2,
          episodeCount: 13,
        },
        {
          id: 13,
          mediaId: 11,
          seasonNumber: 3,
          episodeCount: 13,
        },
        {
          id: 14,
          mediaId: 11,
          seasonNumber: 4,
          episodeCount: 13,
        },
        {
          id: 15,
          mediaId: 11,
          seasonNumber: 5,
          episodeCount: 16,
        },
      ],
    },
    {
      id: 12,
      title: "Severance",
      types: ["series"],
      image: null,
      description:
        "Employees at a mysterious company undergo a procedure that splits their work and personal memories.",
      releaseDate: "2022-02-18",
      airingStatus: "ongoing",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 16,
          mediaId: 12,
          seasonNumber: 1,
          episodeCount: 9,
        },
        {
          id: 17,
          mediaId: 12,
          seasonNumber: 2,
          episodeCount: 10,
        },
      ],
    },
    {
      id: 13,
      title: "The Bear",
      types: ["series"],
      image: null,
      description:
        "A fine-dining chef returns to Chicago to run his late brother's chaotic sandwich shop.",
      releaseDate: "2022-06-23",
      airingStatus: "ongoing",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 18,
          mediaId: 13,
          seasonNumber: 1,
          episodeCount: 8,
        },
        {
          id: 19,
          mediaId: 13,
          seasonNumber: 2,
          episodeCount: 10,
        },
        {
          id: 20,
          mediaId: 13,
          seasonNumber: 3,
          episodeCount: 10,
        },
        {
          id: 21,
          mediaId: 13,
          seasonNumber: 4,
          episodeCount: 10,
        },
      ],
    },
    {
      id: 14,
      title: "Stranger Things",
      types: ["series"],
      image: null,
      description:
        "A small town's children confront secret experiments and a parallel dimension known as the Upside Down.",
      releaseDate: "2016-07-15",
      airingStatus: "ended",
      runtime: null,
      createdAt: "2026-12-11T22:54:41.230Z",
      updatedAt: "2026-12-11T22:54:41.230Z",
      seasons: [
        {
          id: 22,
          mediaId: 14,
          seasonNumber: 1,
          episodeCount: 8,
        },
        {
          id: 23,
          mediaId: 14,
          seasonNumber: 2,
          episodeCount: 9,
        },
        {
          id: 24,
          mediaId: 14,
          seasonNumber: 3,
          episodeCount: 8,
        },
        {
          id: 25,
          mediaId: 14,
          seasonNumber: 4,
          episodeCount: 9,
        },
        {
          id: 26,
          mediaId: 14,
          seasonNumber: 5,
          episodeCount: 8,
        },
      ],
    },
  ];

  return (
    <div className="w-full mb-5">
      <main className="flex flex-wrap gap-6 mx-auto mb-8 w-[90%] justify-center">
        {mediaList.map((e, index) => {
          return <MediaSearchCard key={index} media={e} />;
        })}
      </main>
      ;
    </div>
  );
}

{
}
