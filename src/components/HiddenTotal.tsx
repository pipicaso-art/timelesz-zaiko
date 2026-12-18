// 合計枚数を「未公開中」にして、ドットくんたちがその場でわらわら動いて隠す
// 数字そのものはページに出さない（ソースを見ても分からないようにする）
// 絵は MemberWalkAnimation と同じ 10×13 ドットの子たち

// 0=透明 1=肌 2=服 3=髪 4=目・靴 5=ズボン 6=口
const LEGS_A = [[0,0,5,5,0,0,5,5,0,0],[0,0,4,4,0,0,4,4,0,0]];
const LEGS_B = [[0,5,5,0,0,0,0,5,5,0],[0,4,4,0,0,0,0,4,4,0]];
const BODY = [
  [0,0,3,3,3,3,3,3,0,0],
  [0,3,3,3,3,3,3,3,3,0],
  [3,1,1,1,1,1,1,1,1,3],
  [1,1,1,4,1,1,4,1,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,1,6,6,6,6,6,6,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [0,2,2,2,2,2,2,2,2,0],
  [2,2,2,2,2,2,2,2,2,2],
  [0,2,2,2,2,2,2,2,2,0],
];

// 左から並ぶ順。big は金髪の大きい子。dx・dy はゆれ幅(px)、dur は1往復の秒数、delay はずらし
const CREW = [
  { shirt: '#EC4899', hair: '#1A1A1A', size: 30, dx: 5, dy: 3, dur: 0.9, delay: 0 },
  { shirt: '#8B5CF6', hair: '#1A1A1A', size: 30, dx: -4, dy: 4, dur: 1.1, delay: -0.3 },
  { shirt: '#06B6D4', hair: '#1A1A1A', size: 30, dx: 4, dy: -3, dur: 0.8, delay: -0.5 },
  { shirt: '#D1D5DB', hair: '#FFD700', size: 48, dx: -3, dy: 3, dur: 1.2, delay: -0.2, big: true },
  { shirt: '#22C55E', hair: '#1A1A1A', size: 30, dx: -5, dy: 3, dur: 1.0, delay: -0.7 },
  { shirt: '#84CC16', hair: '#1A1A1A', size: 30, dx: 4, dy: 4, dur: 0.85, delay: -0.4 },
  { shirt: '#EF4444', hair: '#2D1B00', size: 30, dx: -4, dy: -3, dur: 1.05, delay: -0.1 },
];

function Sprite({ shirt, hair, legs, className }: { shirt: string; hair: string; legs: number[][]; className: string }) {
  const fill = (v: number) => [null, '#FFCC99', shirt, hair, '#222222', '#1E3A6E', '#CC3333'][v];
  const rows = [...BODY, ...legs];
  return (
    <svg viewBox="0 0 10 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {rows.flatMap((row, y) =>
        row.map((v, x) => {
          const c = fill(v);
          return c ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={c} /> : null;
        }),
      )}
    </svg>
  );
}

export function HiddenTotal() {
  return (
    <div className="mx-auto flex flex-col items-center" role="img" aria-label="合計枚数は、ドットくんたちがいったん隠しています">
      {/* ドットくんたちが、数字のあった場所でわらわら動いて隠す */}
      <div className="flex h-[60px] items-end justify-center -space-x-1.5">
        {CREW.map((m, i) => (
          <span
            key={i}
            className={`dot-jiggle relative block ${m.big ? 'z-10' : ''}`}
            style={{
              width: m.size,
              height: m.size * 1.2,
              ['--jx' as string]: `${m.dx}px`,
              ['--jy' as string]: `${m.dy}px`,
              animationDuration: `${m.dur}s`,
              animationDelay: `${m.delay}s`,
            }}
          >
            <Sprite shirt={m.shirt} hair={m.hair} legs={LEGS_A} className="pixel-step-a absolute inset-0 h-full w-full" />
            <Sprite shirt={m.shirt} hair={m.hair} legs={LEGS_B} className="pixel-step-b absolute inset-0 h-full w-full" />
          </span>
        ))}
      </div>
      {/* 未公開にしている理由 */}
      <p className="-mx-3 mt-1 text-[max(8.5px,min(10px,calc((100vw-134px)/24.5)))] leading-relaxed text-gray-500">
        現在いたずら対策はしっかりシステムで<span className="whitespace-nowrap">しています。</span><br />
        数字が気になってソワソワする方もいるかと<br />
        合計はいったんこの子達が隠しちゃいました
      </p>
    </div>
  );
}
