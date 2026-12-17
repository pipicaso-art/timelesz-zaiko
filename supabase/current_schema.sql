-- Supabaseの現在の設定(public スキーマ)  2026-12-14 時点
-- export_permissions.sql の実行結果を保存したもの。
--
-- 注意:
-- * このリポジトリは公開されているため、管理者のメールアドレスは ADMIN_EMAIL に置き換えてある。
--   実行する前に、実際の管理者のメールアドレスに戻すこと。戻さないと売上枚数を更新できなくなる。
-- * 空のプロジェクトに作り直すときの控え。今のデータベースで全文を実行すると、
--   既にある制約などでエラーになる。
-- * 権限だけを戻すときは「ROW LEVEL SECURITY」の行から最後までを使う。
-- * インデックスは含まれない(schema.sql と add_coordinates.sql を参照)。データも含まれない。

CREATE SEQUENCE IF NOT EXISTS public.reservation_actions_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.song_stats_id_seq;

CREATE TABLE IF NOT EXISTS public.comments (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  store_id uuid NOT NULL,
  text text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.reservation_actions (
  id bigint DEFAULT nextval('reservation_actions_id_seq'::regclass) NOT NULL,
  action text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  count integer NOT NULL,
  session_id text,
  ip_hash text,
  device_id text,
  fp_hash text
);

CREATE TABLE IF NOT EXISTS public.reservations_deleted (
  id uuid NOT NULL,
  created_at timestamp with time zone,
  count integer NOT NULL,
  session_id text,
  deleted_at timestamp with time zone DEFAULT now() NOT NULL,
  ip_hash text,
  device_id text,
  fp_hash text
);

CREATE TABLE IF NOT EXISTS public.song_stats (
  id integer DEFAULT nextval('song_stats_id_seq'::regclass) NOT NULL,
  billboard_count integer DEFAULT 0 NOT NULL,
  own_count integer DEFAULT 0 NOT NULL,
  target integer DEFAULT 500000 NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  own_date date,
  billboard_date date
);

CREATE TABLE IF NOT EXISTS public.stock_updates (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  store_id uuid NOT NULL,
  edition text NOT NULL,
  quantity_range text NOT NULL,
  note text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  quantity integer
);

CREATE TABLE IF NOT EXISTS public.stores (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  prefecture text NOT NULL,
  prefecture_code text NOT NULL,
  address text,
  url text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  latitude double precision,
  longitude double precision,
  oricon boolean DEFAULT true,
  billboard boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.visits (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  session_id text,
  date date DEFAULT CURRENT_DATE
);

ALTER TABLE public.comments ADD CONSTRAINT comments_pkey PRIMARY KEY (id);

ALTER TABLE public.comments ADD CONSTRAINT comments_text_check CHECK ((char_length(text) <= 200));

ALTER TABLE public.reservation_actions ADD CONSTRAINT reservation_actions_action_check CHECK ((action = ANY (ARRAY['reserve'::text, 'delete'::text])));

ALTER TABLE public.reservation_actions ADD CONSTRAINT reservation_actions_pkey PRIMARY KEY (id);

ALTER TABLE public.reservations ADD CONSTRAINT reservations_count_check CHECK (((count >= 1) AND (count <= 999)));

ALTER TABLE public.reservations ADD CONSTRAINT reservations_pkey PRIMARY KEY (id);

ALTER TABLE public.song_stats ADD CONSTRAINT song_stats_pkey PRIMARY KEY (id);

ALTER TABLE public.stock_updates ADD CONSTRAINT stock_updates_edition_check CHECK ((edition = ANY (ARRAY['first_a'::text, 'first_b'::text, 'normal'::text])));

ALTER TABLE public.stock_updates ADD CONSTRAINT stock_updates_pkey PRIMARY KEY (id);

ALTER TABLE public.stock_updates ADD CONSTRAINT stock_updates_quantity_check CHECK (((quantity >= 0) AND (quantity <= 9999)));

ALTER TABLE public.stock_updates ADD CONSTRAINT stock_updates_quantity_range_check CHECK ((quantity_range = ANY (ARRAY['500+'::text, '200-499'::text, '30-199'::text, '1-29'::text, 'none'::text])));

ALTER TABLE public.stores ADD CONSTRAINT stores_pkey PRIMARY KEY (id);

ALTER TABLE public.visits ADD CONSTRAINT visits_pkey PRIMARY KEY (id);

ALTER TABLE public.comments ADD CONSTRAINT comments_store_id_fkey FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;

ALTER TABLE public.stock_updates ADD CONSTRAINT stock_updates_store_id_fkey FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;

CREATE OR REPLACE VIEW public.deletion_check WITH (security_invoker=false) AS
 WITH entries AS (
         SELECT reservations.id,
            reservations.count,
            reservations.session_id,
            reservations.created_at
           FROM reservations
        UNION ALL
         SELECT reservations_deleted.id,
            reservations_deleted.count,
            reservations_deleted.session_id,
            reservations_deleted.created_at
           FROM reservations_deleted
        )
 SELECT (d.deleted_at AT TIME ZONE 'Asia/Tokyo'::text) AS "削除日時",
    d.count AS "削除枚数",
    n.count AS "入れ直し枚数",
        CASE
            WHEN n.same THEN '入れ直し（同じ利用者）'::text
            WHEN n.count IS NOT NULL THEN '入れ直しの可能性'::text
            ELSE '削除のみ'::text
        END AS "判定"
   FROM reservations_deleted d
     LEFT JOIN LATERAL ( SELECT e.count,
            COALESCE(e.session_id = d.session_id, false) AS same
           FROM entries e
          WHERE e.id <> d.id AND (e.session_id = d.session_id AND e.created_at > d.created_at OR e.count >= d.count AND e.created_at >= (d.deleted_at - '00:10:00'::interval) AND e.created_at <= (d.deleted_at + '00:10:00'::interval))
          ORDER BY (COALESCE(e.session_id = d.session_id, false)) DESC, (abs(EXTRACT(epoch FROM e.created_at - d.deleted_at)))
         LIMIT 1) n ON true
  ORDER BY d.deleted_at DESC;

CREATE OR REPLACE VIEW public.latest_stock AS
 SELECT DISTINCT ON (su.store_id, su.edition) su.id,
    su.store_id,
    su.edition,
    su.quantity_range,
    su.note,
    su.created_at,
    s.name AS store_name,
    s.prefecture,
    s.prefecture_code,
    su.quantity
   FROM stock_updates su
     JOIN stores s ON su.store_id = s.id
  ORDER BY su.store_id, su.edition, su.created_at DESC;

CREATE OR REPLACE FUNCTION public.keep_deleted_reservation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.reservations_deleted (id, created_at, count, session_id, ip_hash, device_id, fp_hash, deleted_at)
  values (old.id, old.created_at, old.count, old.session_id, old.ip_hash, old.device_id, old.fp_hash, now());
  return old;
end $function$
;

CREATE TRIGGER keep_deleted_reservation BEFORE DELETE ON reservations FOR EACH ROW EXECUTE FUNCTION keep_deleted_reservation();

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.reservation_actions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.reservations_deleted ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.song_stats ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.stock_updates ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anyone can insert comments" ON public.comments;
CREATE POLICY "anyone can insert comments" ON public.comments AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anyone can read comments" ON public.comments;
CREATE POLICY "anyone can read comments" ON public.comments AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "allow anon insert" ON public.reservation_actions;
CREATE POLICY "allow anon insert" ON public.reservation_actions AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "allow anon select" ON public.reservation_actions;
CREATE POLICY "allow anon select" ON public.reservation_actions AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon insert on reservations" ON public.reservations;
CREATE POLICY "Allow anon insert on reservations" ON public.reservations AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon select on reservations" ON public.reservations;
CREATE POLICY "Allow anon select on reservations" ON public.reservations AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon can delete reservations" ON public.reservations;
CREATE POLICY "anon can delete reservations" ON public.reservations AS PERMISSIVE FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "admin can update song_stats" ON public.song_stats;
CREATE POLICY "admin can update song_stats" ON public.song_stats AS PERMISSIVE FOR UPDATE TO authenticated USING (((auth.jwt() ->> 'email'::text) = 'ADMIN_EMAIL'::text)) WITH CHECK (((auth.jwt() ->> 'email'::text) = 'ADMIN_EMAIL'::text));

DROP POLICY IF EXISTS "anyone can read song_stats" ON public.song_stats;
CREATE POLICY "anyone can read song_stats" ON public.song_stats AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "logged in can read song_stats" ON public.song_stats;
CREATE POLICY "logged in can read song_stats" ON public.song_stats AS PERMISSIVE FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow public insert stock_updates" ON public.stock_updates;
CREATE POLICY "Allow public insert stock_updates" ON public.stock_updates AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read stock_updates" ON public.stock_updates;
CREATE POLICY "Allow public read stock_updates" ON public.stock_updates AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow public read stores" ON public.stores;
CREATE POLICY "Allow public read stores" ON public.stores AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon insert on visits" ON public.visits;
CREATE POLICY "Allow anon insert on visits" ON public.visits AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon select on visits" ON public.visits;
CREATE POLICY "Allow anon select on visits" ON public.visits AS PERMISSIVE FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "allow anon insert" ON public.visits;
CREATE POLICY "allow anon insert" ON public.visits AS PERMISSIVE FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "allow anon select" ON public.visits;
CREATE POLICY "allow anon select" ON public.visits AS PERMISSIVE FOR SELECT TO anon USING (true);

REVOKE ALL ON public.comments FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.comments TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.comments TO authenticated;

REVOKE ALL ON public.deletion_check FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.deletion_check TO anon;

REVOKE ALL ON public.latest_stock FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.latest_stock TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.latest_stock TO authenticated;

REVOKE ALL ON public.reservation_actions FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservation_actions TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservation_actions TO authenticated;

REVOKE ALL ON public.reservations FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservations TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservations TO authenticated;

REVOKE ALL ON public.reservations_deleted FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservations_deleted TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.reservations_deleted TO authenticated;

REVOKE ALL ON public.song_stats FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.song_stats TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.song_stats TO authenticated;

REVOKE ALL ON public.stock_updates FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.stock_updates TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.stock_updates TO authenticated;

REVOKE ALL ON public.stores FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.stores TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.stores TO authenticated;

REVOKE ALL ON public.visits FROM PUBLIC, anon, authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.visits TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON public.visits TO authenticated;

REVOKE ALL ON FUNCTION keep_deleted_reservation() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION keep_deleted_reservation() TO PUBLIC;
GRANT EXECUTE ON FUNCTION keep_deleted_reservation() TO anon;
GRANT EXECUTE ON FUNCTION keep_deleted_reservation() TO authenticated;

REVOKE ALL ON SEQUENCE public.reservation_actions_id_seq FROM PUBLIC, anon, authenticated;
GRANT SELECT ON SEQUENCE public.reservation_actions_id_seq TO anon;
GRANT UPDATE ON SEQUENCE public.reservation_actions_id_seq TO anon;
GRANT USAGE ON SEQUENCE public.reservation_actions_id_seq TO anon;
GRANT SELECT ON SEQUENCE public.reservation_actions_id_seq TO authenticated;
GRANT UPDATE ON SEQUENCE public.reservation_actions_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE public.reservation_actions_id_seq TO authenticated;

REVOKE ALL ON SEQUENCE public.song_stats_id_seq FROM PUBLIC, anon, authenticated;
GRANT SELECT ON SEQUENCE public.song_stats_id_seq TO anon;
GRANT UPDATE ON SEQUENCE public.song_stats_id_seq TO anon;
GRANT USAGE ON SEQUENCE public.song_stats_id_seq TO anon;
GRANT SELECT ON SEQUENCE public.song_stats_id_seq TO authenticated;
GRANT UPDATE ON SEQUENCE public.song_stats_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE public.song_stats_id_seq TO authenticated;

-- 管理ページで削除した申告の記録（2026-12-17 追加）
CREATE TABLE IF NOT EXISTS public.admin_deletions (
  id uuid PRIMARY KEY,
  deleted_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_deletions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon insert admin_deletions" ON public.admin_deletions;
CREATE POLICY "anon insert admin_deletions" ON public.admin_deletions FOR INSERT TO anon WITH CHECK (true);
REVOKE ALL ON public.admin_deletions FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.admin_deletions TO anon;

CREATE OR REPLACE VIEW public.admin_deleted_reservations WITH (security_invoker=false) AS
  SELECT d.id, d.count, d.session_id, d.ip_hash, d.created_at, d.deleted_at, d.device_id, d.fp_hash
  FROM public.reservations_deleted d
  JOIN public.admin_deletions a ON a.id = d.id;
REVOKE ALL ON public.admin_deleted_reservations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_deleted_reservations TO anon;

-- 予約枚数の合計と分布のまとめ（2026-12-18 実行）。枚数ごとの件数だけを返し、サイトはこれで合計・分布を出す
-- 予約枚数の合計と分布を、データベースの中でまとめて数える
-- 枚数ごとの件数だけを返すので、サイトが受け取る量は数KBで済む
-- 99枚と、ブロックしたIP（blocked に渡す）の申告は数えない
create or replace function public.reservation_summary(blocked text[] default '{}')
returns table(sheets int, n bigint)
language sql stable
set search_path = public
as $$
  select r.count::int, count(*)::bigint
  from public.reservations r
  where r.count <> 99
    and (r.ip_hash is null or r.ip_hash <> all(blocked))
  group by r.count
$$;

grant execute on function public.reservation_summary(text[]) to anon, authenticated;
