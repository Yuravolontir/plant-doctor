export const ROOMS = ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office', 'Balcony'];

// Convert a server date into a short date that is easy to read.
export function formatDate(date) {
  if (!date) return 'Not yet';
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(date) {
  return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

// Whole days from today until the date (negative when it is in the past).
export function daysUntil(date) {
  if (!date) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - startOfToday) / 86400000);
}

// "Water today", "Water tomorrow", "Water in 4 days", "2 days overdue"
export function wateringText(nextWateringDate) {
  const days = daysUntil(nextWateringDate);
  if (days === null) return 'No schedule yet';
  if (days < 0) return days === -1 ? '1 day overdue' : `${-days} days overdue`;
  if (days === 0) return 'Water today';
  if (days === 1) return 'Water tomorrow';
  return `Water in ${days} days`;
}

export function needsWater(plant) {
  const days = daysUntil(plant.NextWateringDate);
  return days !== null && days <= 0;
}

// How far through the watering cycle the plant is, from 0 (just watered) to 1 (due).
export function wateringProgress(plant) {
  if (!plant.NextWateringDate || !plant.WateringFrequency) return 0;
  const msLeft = new Date(plant.NextWateringDate) - Date.now();
  const cycle = plant.WateringFrequency * 86400000;
  return Math.min(1, Math.max(0, 1 - msLeft / cycle));
}

// Turns the stored health status into text and a palette color name.
export function healthInfo(status) {
  if (status === 'Healthy') return { label: 'Healthy', tone: 'moss', icon: 'leaf' };
  if (status === 'Needs attention') {
    return { label: 'Needs attention', tone: 'ochre', icon: 'alert-circle-outline' };
  }
  return { label: 'Not checked', tone: 'inkSoft', icon: 'help-circle-outline' };
}

export function percent(value) {
  return `${Math.round((value ?? 0) * 100)}%`;
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// "anna.k@mail.com" -> "Anna"
export function nameFromEmail(email) {
  if (!email) return '';
  const first = email.split('@')[0].split(/[._-]/)[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}
