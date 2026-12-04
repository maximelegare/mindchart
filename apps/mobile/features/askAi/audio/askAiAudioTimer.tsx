import { cn } from "@/lib/cn";
import { Typography } from "@/components/ui/typography";

const formatMSS = (sec: number) => {
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = Math.floor(sec % 60);

  return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

export const AskAiAudioTimer = ({
  seconds,
  className,
}: {
  seconds: number;
  className?: string;
}) => {
  return (
    <Typography
      variant="h4"
      className={cn("text-white tabular-nums", className)}
    >
      {formatMSS(Math.max(0, seconds))}
    </Typography>
  );
};
