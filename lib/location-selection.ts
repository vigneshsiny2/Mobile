export type PendingLocation = {
  latitude: number;
  longitude: number;
  label: string;
};

let pendingLocation: PendingLocation | null = null;

export const setPendingLocation = (location: PendingLocation) => {
  pendingLocation = location;
};

export const consumePendingLocation = (): PendingLocation | null => {
  const value = pendingLocation;
  pendingLocation = null;
  return value;
};
