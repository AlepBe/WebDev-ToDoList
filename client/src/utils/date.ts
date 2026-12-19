export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(
  dueDate: string | null,
  completed: boolean,
  todayIso: string = getLocalTodayIso()
): boolean {
  if (completed || !dueDate) {
    return false;
  }
  return dueDate < todayIso;
}

export function isTaskDueToday(
  dueDate: string | null,
  completed: boolean,
  todayIso: string = getLocalTodayIso()
): boolean {
  if (completed || !dueDate) {
    return false;
  }
  return dueDate === todayIso;
}

export function formatDueDate(dueDate: string | null): string {
  if (!dueDate) {
    return 'No due date';
  }
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return dueDate;
  }
  const [year, month, day] = parts;
  const localDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(localDate);
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatCurrentDayHeading(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(now);
}
