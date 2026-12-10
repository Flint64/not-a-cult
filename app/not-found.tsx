import Image from "next/image";

export default async function NotFound() {
  return (
    <div className="flex flex-col justify-center items-center gap-5">
      <Image
        alt="x-wing"
        src={"/images/x-wing.webp"}
        height={1000}
        width={1000}
      ></Image>
      <p className="text-2xl text-white">404 - Your page is in another swamp</p>
    </div>
  );
}
