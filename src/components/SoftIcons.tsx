// 発売形態の開くボタンに使う、女の子のイラストと同じゆるふわのタッチのアイコン
// （パステル色に、こげ茶の細い線）
const LINE = '#5B4A44';

// CDとリボン：4つのCDの違い・特典
export function CdGiftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke={LINE} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="19" cy="22" r="14" fill="#DCEBF7" />
      <path d="M10 15.5a11 11 0 0 1 6-4.6" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M25.5 31a11 11 0 0 0 5-5" stroke="#F6C9DA" strokeWidth="2.2" />
      <circle cx="19" cy="22" r="4.2" fill="#FFFFFF" />
      <circle cx="19" cy="22" r="1.3" fill="#E9E2DC" />
      {/* リボン */}
      <path d="M30 9c-3.5-4-7.5-1.5-5 2l5 1.5z" fill="#F7A8C4" />
      <path d="M30 9c3.5-4 7.5-1.5 5 2l-5 1.5z" fill="#F7A8C4" />
      <path d="M28.5 12.5l-1.6 4.5M31.5 12.5l1.6 4.5" stroke="#E77FA8" />
      <circle cx="30" cy="10.6" r="1.8" fill="#F27FAF" />
    </svg>
  );
}

// コインが入る豚の貯金箱：本当のことを言うと貯まる貯金
export function PiggyCoinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke={LINE} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* コイン */}
      <circle cx="19" cy="7.5" r="4.3" fill="#FBE29A" />
      <path d="M19 5.6v3.8" stroke="#C99A3A" />
      {/* 足 */}
      <path d="M11 30v4.2h3.6V31.5M23.5 31.5v2.7h3.6V30" fill="#F6B8CF" />
      {/* しっぽ */}
      <path d="M5.2 21.5c-2.2-.4-2-3.2.2-2.8" />
      {/* 耳 */}
      <path d="M11.5 14.5 12.6 9.6l4.2 3.6" fill="#F6B8CF" />
      {/* からだ */}
      <ellipse cx="18.5" cy="22.5" rx="13" ry="10" fill="#FAD1E0" />
      {/* お金を入れる口 */}
      <path d="M15.5 13.4h7" strokeWidth="1.8" />
      {/* 鼻 */}
      <ellipse cx="32" cy="23.5" rx="3.4" ry="3.8" fill="#F6B8CF" />
      <path d="M31.2 22.4v.1M31.2 24.8v.1" strokeWidth="1.6" />
      {/* 目とほっぺ */}
      <path d="M25.6 19.6v.1" strokeWidth="2.2" />
      <ellipse cx="26.2" cy="24.6" rx="1.9" ry="1.1" fill="#F7A8C4" stroke="none" />
    </svg>
  );
}

// 横顔の頭の中に時計：あなたの予約枚数を記憶する
export function MemoryClockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke={LINE} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* 右向きの横顔（おでこ・鼻・口・あご・首） */}
      <path d="M8 35.5v-5.2C5.2 27.6 4 24 4.4 19.6 5.2 10.4 12.4 4.5 21 4.5c7.6 0 12.8 4.8 13.4 11.4l.2 2.4 2.8 4.6c.4.7 0 1.4-.8 1.4H34v3.2c0 .6.1 1.2-.4 1.6.5.5.6 1.4 0 2-.4.4-.4.9-.2 1.4.6 1.6-.6 3-2.4 3H25.5v3.4" fill="#E9E3F7" />
      {/* 頭の中の時計 */}
      <circle cx="19" cy="17.5" r="8.2" fill="#FFFFFF" />
      <circle cx="19" cy="17.5" r="8.2" stroke="#B7A6E3" strokeWidth="1.2" />
      <path d="M19 11.4v.1M25.1 17.5h-.1M19 23.6v-.1M12.9 17.5h.1" stroke="#B7A6E3" strokeWidth="1.6" />
      <path d="M19 17.5v-4.4M19 17.5l3.2 2" strokeWidth="1.6" />
      <circle cx="19" cy="17.5" r="1" fill={LINE} stroke="none" />
      {/* ほっぺ */}
      <ellipse cx="29.6" cy="24.2" rx="1.8" ry="1" fill="#F7A8C4" stroke="none" />
    </svg>
  );
}

// 開くボタンの右の印。開くと上向きになる
export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 7.5 10 12.5 15 7.5" />
    </svg>
  );
}
