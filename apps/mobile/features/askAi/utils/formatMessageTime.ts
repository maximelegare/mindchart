export const formatAskAiMessageTime = (
  value: string | undefined,
  locale?: string
) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const sameDay = date.toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat(locale, {
    ...(sameDay ? {} : { month: "short" as const, day: "numeric" as const }),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};
