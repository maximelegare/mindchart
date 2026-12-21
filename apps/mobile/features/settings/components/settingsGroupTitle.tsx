import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";

export function SettingsGroupTitle({
  children,
}: {
  children: React.ReactNode;
}) {
  const { colorScheme } = useColorScheme();

  return (
    <Typography
      variant="small"
      padding={false}
      style={{
        color: hsl("muted-foreground", colorScheme),
        fontSize: 13,
        paddingHorizontal: 12,
        paddingTop: 16,
        paddingBottom: 6,
      }}
    >
      {children}
    </Typography>
  );
}
