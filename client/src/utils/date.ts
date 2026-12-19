export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIso(baseIso: string, offsetDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(y, m - 1, d + offsetDays);
  return getLocalTodayIso(date);
}

export function getDayDelta(
  dueDate: string | null,
  todayIso: string = getLocalTodayIso()
): number | null {
  if (!dueDate) return null;
  const [dueY, dueM, dueD] = dueDate.split('-').map(Number);
  const [todY, todM, todD] = todayIso.split('-').map(Number);
  if (
    [dueY, dueM, dueD, todY, todM, todD].some((val) => Number.isNaN(val))
  ) {
    return null;
  }
  const dueUtc = Date.UTC(dueY, dueM - 1, dueD);
  const todUtc = Date.UTC(todY, todM - 1, todD);
  return Math.round((dueUtc - todUtc) / 86_400_000);
}

export function formatRelativeSchedule(
  dueDate: string | null,
  completed: boolean,
  todayIso: string = getLocalTodayIso()
): string | null {
  if (!dueDate || completed) return null;
  const delta = getDayDelta(dueDate, todayIso);
  if (delta === null) return null;
  if (delta < 0) return `${Math.abs(delta)}d late`;
  if (delta === 0) return 'Today';
  if (delta === 1) return 'Tomorrow';
  return `in ${delta}d`;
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
    return 'Unscheduled';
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
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatCurrentDayHeading(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);
}

export function formatTaskCode(id: number): string {
  return `TF-${String(id).padStart(2, '0')}`;
}
