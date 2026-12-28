// How a logged session is put into words.

export const feelName = ({ feel }) => ['Rough', 'OK', 'Good'][feel - 1];

export const sessionDate = ({ ts }) => (
  new Date(ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }));
