/**
 * Small helpers shared by more than one screen, so the same rule
 * doesn't get written twice (and drift apart later).
 */

/**
 * Top padding that keeps a screen's header clear of the notch or the
 * Dynamic Island. `insets` comes from useSafeAreaInsets().
 *
 * The system value alone is too small on some iPhones, so we never go
 * below 64.
 */
export function screenTopPadding(insets) {
  return Math.max(insets.top || 0, 64);
}

/**
 * Colour for a health badge. `colors` comes from useTheme().
 */
export function healthColor(status, colors) {
  if (status === 'Healthy') return colors.success;
  if (status === 'Warning') return colors.warning;
  if (status === 'Critical' || status === 'Sick') return colors.error;
  return colors.textSecondary;
}

/**
 * "Aug 16, 2026" — used where an exact date is clearer than a countdown.
 */
export function formatDate(dateString) {
  if (!dateString) return 'Unknown';

  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * "Today", "Tomorrow", "In 3 days", "Overdue by 2 days" — friendlier than
 * a raw date when the point is how soon something happens.
 */
export function formatRelativeDate(dateString) {
  if (!dateString) return 'Unknown';

  const date = new Date(dateString);
  const today = new Date();

  // Compare whole days, not exact times, so "today" means today.
  date.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const days = Math.round((date - today) / 86400000); // ms in a day

  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days < 0) return `Overdue by ${Math.abs(days)} days`;
  if (days < 7) return `In ${days} days`;

  return formatDate(dateString);
}
