/** Lists the places before one, counted from 0, the nearest first. */
export default function getEarlierPlaces(place: number): number[] {
  return Array.from({ length: place }, (_, at) => place - 1 - at);
}
