import { cn } from "cn";
import { Badge } from "./ui/badge";

export default function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={cn("bg-white text-black", {
        "bg-[hsl(120,100%,89.6%)]": status === "completed",
        "bg-[hsl(215,100%,89.6%)]": status === "Watching",
        "bg-[hsl(55,100%,89.6%)]": status === "Pending",
        "bg-[hsl(0,100%,89.6%)]": status === "Dropped",
      })}
    >
      {status}
    </Badge>
  );
}
