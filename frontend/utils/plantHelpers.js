// Convert a server date into a short date that is easy to read.
export function formatDate(date) {
  if (!date) return 'Not yet';
  return new Date(date).toLocaleDateString();
}
