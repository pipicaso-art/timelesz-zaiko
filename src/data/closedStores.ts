// 閉店した（または閉店日が決まっている）店舗。2026年12月14日にネット上の閉店情報を確認したもの
// キーは stores テーブルの id。closedOn は最終営業日（日が不明なら年月まで）
export interface StoreClosure {
  closedOn: string;
  note?: string;
}

export const CLOSED_STORES: Record<string, StoreClosure> = {
  // 北海道 玉光堂 帯広イトーヨーカドー店
  '9605d2ea-84c4-40f1-9abc-fa2f0773b93d': { closedOn: '2024-06-30' },
  // 福島県 TSUTAYA 鎌田店
  '2725f959-1b85-48f5-b417-15094cf96b1c': { closedOn: '2026-09-30' },
  // 茨城県 タワーレコード 水戸オーパ店
  'faf39365-5f45-4072-b492-fbcc9fc5d3dd': { closedOn: '2026-07-31' },
  // 茨城県 HEART BREAD ANTIQUE 下館店
  '69790920-d867-4b9b-a98e-79cf688135cd': { closedOn: '2025-10-26' },
  // 群馬県 WonderGOO 伊勢崎店
  '6289f97e-101a-4f79-ad27-9fd64a4d5d1b': { closedOn: '2025-03-16' },
  // 埼玉県 TSUTAYA 狭山店
  '3ac475cc-0117-4d8b-9690-d55fd5c028d6': { closedOn: '2026-06-30' },
  // 埼玉県 バンダレコード 本川越ぺぺ店
  '7886baa3-e587-4a54-9184-76549ab0938e': { closedOn: '2026-01-13' },
  // 埼玉県 バンダレコードアトレ川越催事(旧・本川越PePe)店
  'e697dc58-7ca7-4161-8226-61ddab027157': { closedOn: '2026-07-31', note: '期間限定の営業が終了' },
  // 千葉県 HMV イオンモール八千代緑が丘
  'a02e2bc2-59c1-4f0e-adb4-de0321ae625f': { closedOn: '2026-08-16' },
  // 東京都 アニメイト蒲田店
  '3152ec70-ec8a-4eec-8079-02a51a083273': { closedOn: '2026-02-11' },
  // 東京都 アニメイト新宿ハルク店
  '9600af6d-95f4-4da7-88c1-f1f41a031233': { closedOn: '2022-02-27', note: '新宿マルイ メンへ移転' },
  // 神奈川県 新星堂 横浜ジョイナス店
  '2353d52d-b5bc-4259-8829-447e2f5932c0': { closedOn: '2026-07-20' },
  // 神奈川県 新星堂 モザイクモール港北店
  '2da1f69e-0147-45ce-86ff-bc16239ba4d0': { closedOn: '2026-02-15' },
  // 神奈川県 タワーレコード グランツリー武蔵小杉店
  '90c699cb-fe5e-410a-b9f0-0a3fa2bd9e8b': { closedOn: '2026-01-22' },
  // 神奈川県 TSUTAYA 菊名駅東口店
  'a5839ab9-25cd-4d2e-9c47-ef8b26d28dc6': { closedOn: '2026-04' },
  // 新潟県 蔦屋書店 アクロスプラザ美沢店
  '10372224-f5e1-4f46-885d-c04a267c024c': { closedOn: '2024-11-04' },
  // 新潟県 蔦屋書店 県央店
  '1853cc72-1e52-4bd9-9345-2159d120620f': { closedOn: '2026-05-24' },
  // 新潟県 蔦屋書店 上越インター店
  'ab12c769-2075-4852-9f6b-2e1d56968298': { closedOn: '2025-11-09' },
  // 富山県 BOOKSなかだ 北の森店
  'b2a306b3-c2f2-499d-a46a-6963da3e04c5': { closedOn: '2025-08-31' },
  // 福井県 TSUTAYA 福井パリオ店
  '70c00897-8a71-41d8-90bd-535deb757051': { closedOn: '2026-03-31' },
  // 福井県 TSUTAYA 若杉店
  '3dd4df37-e30f-4370-b987-376f8768e722': { closedOn: '2026-04-19' },
  // 長野県 平安堂 塩尻店
  '7bad0e9e-4e94-43bd-95ee-2bde45e63999': { closedOn: '2024-10-31' },
  // 岐阜県 三洋堂書店 多治見南店
  'd9278150-fc6b-44ab-82f1-3ba7bb6ad895': { closedOn: '2026-01-12' },
  // 岐阜県 新星堂 カラフルタウン岐阜店
  '14067e94-7a34-4921-8092-210fea5aaec8': { closedOn: '2026-01-12' },
  // 静岡県 TSUTAYA 浜松中央店
  '9f718da2-1f8e-4157-a0c1-c579a9b86fcf': { closedOn: '2025-12-31' },
  // 静岡県 TSUTAYA 静岡西脇店
  '821023e0-3da4-454e-bb5a-d0685ebbfb3d': { closedOn: '2025-12-28' },
  // 静岡県 タワーレコード 静岡店
  'f872f215-233c-46f0-8fdc-a99e5aafd794': { closedOn: '2027-01-31', note: '2027年2月26日に松坂屋静岡店へ移転オープン予定' },
  // 愛知県 新星堂 リーフウォーク稲沢店
  'ec72c9c7-f551-468a-87b2-4c2e89c1e186': { closedOn: '2026-08-16' },
  // 愛知県 TSUTAYA 高蔵寺店
  'c5fb23d9-a8fc-43f8-97e3-2c4c32dd349d': { closedOn: '2024-12-15' },
  // 愛知県 バンダレコード イオンモール新瑞橋店
  'dbcb4b6b-201e-49ff-b02f-13aca13e5ff1': { closedOn: '2026-01-31' },
  // 大阪府 タワーレコード なんば店
  'df53b41f-43fc-4dfb-9add-b0e0b2d86a87': { closedOn: '2022-10-10', note: 'なんばパークス店へ移転' },
  // 大阪府 TSUTAYA 貝塚26号線店
  '34905a06-e28b-4661-9ec0-05174c5c1928': { closedOn: '2026-01-31' },
  // 大阪府 TSUTAYA 野田阪神店
  'cd9ed7af-e1d9-402a-9186-1277b41b9106': { closedOn: '2026-05-31' },
  // 大阪府 TSUTAYA 府大前店
  '20306979-2f33-47b2-b28e-5f71d70e3777': { closedOn: '2026-02-28' },
  // 大阪府 TSUTAYA 和泉観音寺店
  'df5e82a9-8db5-487b-8e4d-2ae0a8374c1e': { closedOn: '2026-04-26' },
  // 福岡県 TSUTAYA コスタ行橋店
  '1aebae00-d167-4c81-af99-4c5e3fcd25eb': { closedOn: '2026-03-08' },
  // 鹿児島県 TSUTAYA 川内中央店
  'a214238d-1ef1-4045-a2a4-4de42ccacb44': { closedOn: '2026-05-17' },
  // 千葉県 新星堂 カルチェ5柏店
  '39a2d6e4-c716-455b-ad7a-b12a97e3bd57': { closedOn: '2026-08-16' },
  // 大阪府 TSUTAYA あべの橋店
  '771ec600-5fc1-4fa9-88f0-a023b8e9161f': { closedOn: '2026-10-04' },
  // 大阪府 TSUTAYA EBISUBASHI
  '7ccd8764-6c7c-4ae2-9361-59eb41552f58': { closedOn: '2027-01-11' },
};

// 存在が確認できないため一覧に出さない店舗（データベースには残している。戻すときは行を消す）
export const HIDDEN_STORE_IDS = new Set([
  'd3e42466-c5b8-4c3b-9dfb-336dc8605f48', // 京都府 TSUTAYA 京都木津川店
  'fd1e2506-7b20-44b3-91f9-5d029c9063f7', // 大阪府 タワーレコード 天王寺MIO店
]);

export function getClosureLabel(storeId: string): { badge: string; detail: string } | null {
  const closure = CLOSED_STORES[storeId];
  if (!closure) return null;
  const [year, month, day] = closure.closedOn.split('-').map(Number);
  // 最終営業日が終わるまでは「閉店予定」と表示する
  const upcoming = day != null && Date.now() < new Date(`${closure.closedOn}T23:59:59+09:00`).getTime();
  const date = day != null ? `${year}年${month}月${day}日` : `${year}年${month}月ごろ`;
  return {
    badge: upcoming ? '閉店予定' : '閉店',
    detail: `${date}に閉店${upcoming ? '予定' : ''}${closure.note ? `（${closure.note}）` : ''}`,
  };
}
