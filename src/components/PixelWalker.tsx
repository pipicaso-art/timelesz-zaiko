// ドット絵の子が、文字を引き連れて左から右へ歩く帯
// 歩くメンバーのアニメと同じ「金髪・グレー服」の子（10×12ドット）
// h = 髪、s = 肌、d = 目・靴、m = 口、c = 服、p = ズボン
const BODY = [
  '..hhhhhh..',
  '.hhhhhhhh.',
  'hssssssssh',
  'sssdssdsss',
  'ssssssssss',
  'ssmmmmmmss',
  'ssssssssss',
  '.cccccccc.',
  'cccccccccc',
  '.cccccccc.',
];
const LEGS_A = ['..pp..pp..', '..dd..dd..'];
const LEGS_B = ['.pp....pp.', '.dd....dd.'];

const FILL: Record<string, string> = {
  h: '#FFD700', s: '#FFCC99', d: '#222222', m: '#CC3333', c: '#D1D5DB', p: '#1E3A6E',
};

function Frame({ rows, className }: { rows: string[]; className?: string }) {
  return (
    <svg
      viewBox={`0 0 10 ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          FILL[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={FILL[c]} /> : null,
        ),
      )}
    </svg>
  );
}

export function PixelWalker({ text }: { text: string }) {
  return (
    <div className="pixel-walk-lane relative h-10 overflow-hidden mb-2">
      <div className="pixel-walk absolute top-0 h-10 flex items-end gap-1.5 whitespace-nowrap">
        <span className="text-sm font-bold text-gray-700 pb-1">{text}</span>
        <span className="relative block w-[30px] h-[36px]">
          <Frame rows={[...BODY, ...LEGS_A]} className="pixel-step-a absolute inset-0 w-full h-full" />
          <Frame rows={[...BODY, ...LEGS_B]} className="pixel-step-b absolute inset-0 w-full h-full" />
        </span>
      </div>
    </div>
  );
}
