export function formatConversationTime(value: string, now = new Date()): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  const dayDifference = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  if (dayDifference < 7) return new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(date);

  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(date);
}
