// 2つの地点の距離（km）
export function calcDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// トップページで取得した現在地を、移動先の県のページへ一度だけ渡す。
// 位置がURLや履歴に残らないよう、このタブの中だけに置き、受け取ったら消す
const KEY = 'tsz-near';

export type Coords = { lat: number; lon: number };

export function handOffCoords(prefectureCode: string, coords: Coords) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ prefectureCode, coords })); } catch {}
}

export function takeCoords(prefectureCode: string): Coords | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    sessionStorage.removeItem(KEY);
    return saved?.prefectureCode === prefectureCode ? saved.coords : null;
  } catch {
    return null;
  }
}
