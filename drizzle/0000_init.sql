CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  name text,
  email text NOT NULL UNIQUE,
  email_verified timestamptz,
  image text,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('admin','editor')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS accounts (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  provider text NOT NULL,
  provider_account_id text NOT NULL,
  refresh_token text,
  access_token text,
  expires_at integer,
  token_type text,
  scope text,
  id_token text,
  session_state text,
  PRIMARY KEY (provider, provider_account_id)
);
CREATE TABLE IF NOT EXISTS sessions (
  session_token text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier text NOT NULL,
  token text NOT NULL,
  expires timestamptz NOT NULL,
  PRIMARY KEY (identifier, token)
);
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  game text NOT NULL CHECK (game IN ('blood-strike','echocalypse','worker')),
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  game_variant text,
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS price_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label text NOT NULL,
  amount_idr integer NOT NULL CHECK (amount_idr >= 0),
  season_phase text CHECK (season_phase IN ('early','mid','late')),
  quantity integer,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id,label,season_phase)
);
CREATE TABLE IF NOT EXISTS discounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percent','fixed')),
  value integer NOT NULL CHECK (value > 0),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  product_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  category_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  badge text,
  is_active boolean NOT NULL DEFAULT true,
  created_by text REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at),
  CHECK (discount_type <> 'percent' OR value <= 100)
);
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  game text NOT NULL,
  service text NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  verified boolean NOT NULL DEFAULT false,
  is_pinned boolean NOT NULL DEFAULT false,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz,
  moderated_by text REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS visitor_events (
  id bigserial PRIMARY KEY,
  visitor_hash text NOT NULL,
  path text NOT NULL,
  referrer_host text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  visitor_day date GENERATED ALWAYS AS ((occurred_at AT TIME ZONE 'Asia/Jakarta')::date) STORED
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id bigserial PRIMARY KEY,
  actor_id text REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  changes jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_by text REFERENCES users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL UNIQUE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  price_tier_id uuid REFERENCES price_tiers(id) ON DELETE SET NULL,
  customer_name text,
  customer_contact text,
  base_amount_idr integer NOT NULL CHECK (base_amount_idr >= 0),
  discount_amount_idr integer NOT NULL DEFAULT 0 CHECK (discount_amount_idr >= 0),
  final_amount_idr integer NOT NULL CHECK (final_amount_idr >= 0),
  discount_id uuid REFERENCES discounts(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
  source text NOT NULL DEFAULT 'whatsapp',
  request_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_active_order_idx ON products(category_id,is_active,sort_order);
CREATE INDEX IF NOT EXISTS price_tiers_product_active_order_idx ON price_tiers(product_id,is_active,sort_order);
CREATE INDEX IF NOT EXISTS discounts_active_window_idx ON discounts(is_active,starts_at,ends_at);
CREATE INDEX IF NOT EXISTS testimonials_public_idx ON testimonials(status,is_pinned DESC,submitted_at DESC);
CREATE INDEX IF NOT EXISTS testimonials_moderation_idx ON testimonials(status,submitted_at);
CREATE INDEX IF NOT EXISTS visitor_events_occurred_at_idx ON visitor_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS visitor_events_path_occurred_idx ON visitor_events(path,occurred_at DESC);
CREATE INDEX IF NOT EXISTS visitor_events_visitor_day_idx ON visitor_events(visitor_hash,visitor_day);
CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_entity_idx ON audit_logs(entity_type,entity_id,created_at DESC);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status,created_at DESC);

INSERT INTO categories(slug,name,game,sort_order) VALUES
  ('blood-strike-br','Blood Strike · Battle Royale','blood-strike',1),
  ('blood-strike-sf','Blood Strike · Squad Fight','blood-strike',2),
  ('echocalypse-original','Echocalypse Original','echocalypse',3),
  ('echocalypse-sea','Echocalypse SEA','echocalypse',4),
  ('worker-monthly','Worker Bulanan','worker',5)
ON CONFLICT(slug) DO NOTHING;

INSERT INTO products(category_id,slug,name,description,game_variant,sort_order)
SELECT c.id,v.slug,v.name,v.description,v.game_variant,v.sort_order
FROM (VALUES
  ('blood-strike-br','br-rank-points','Rank Battle Royale','Paket poin rank Battle Royale','',1),
  ('blood-strike-sf','sf-rank-stars','Rank Squad Fight','Paket bintang Squad Fight','',1),
  ('echocalypse-original','daily-original','Daily','Layanan daily Echocalypse Original','Original',1),
  ('echocalypse-original','level-original','Naik level','Layanan kenaikan level Echocalypse Original','Original',2),
  ('echocalypse-original','gacha-basic-original','Gacha char UR/MR basic','Layanan gacha karakter basic Echocalypse Original','Original',3),
  ('echocalypse-original','gacha-coordinator-original','Gacha char MR Koordinator','Layanan gacha MR Koordinator Echocalypse Original','Original',4),
  ('echocalypse-sea','daily-sea','Daily','Layanan daily Echocalypse SEA','SEA',1),
  ('echocalypse-sea','level-sea','Naik level','Layanan kenaikan level Echocalypse SEA','SEA',2),
  ('echocalypse-sea','gacha-basic-sea','Gacha char UR/MR basic','Layanan gacha karakter basic Echocalypse SEA','SEA',3),
  ('echocalypse-sea','gacha-coordinator-sea','Gacha char MR Koordinator','Layanan gacha MR Koordinator Echocalypse SEA','SEA',4),
  ('worker-monthly','monthly-worker','Worker per bulan','Layanan worker bulanan','',1)
) AS v(category_slug,slug,name,description,game_variant,sort_order)
JOIN categories c ON c.slug=v.category_slug
ON CONFLICT(slug) DO NOTHING;

INSERT INTO price_tiers(product_id,label,amount_idr,season_phase,sort_order)
SELECT p.id,v.label,v.amount_idr,v.season_phase,v.sort_order
FROM (VALUES
  ('br-rank-points','100 poin',4000,'early',1),
  ('br-rank-points','1.000 poin',25000,'early',2),
  ('br-rank-points','100 poin',3000,'mid',3),
  ('br-rank-points','1.000 poin',23000,'mid',4),
  ('br-rank-points','100 poin',2000,'late',5),
  ('br-rank-points','1.000 poin',19000,'late',6),
  ('sf-rank-stars','1 bintang',2500,NULL,1),
  ('sf-rank-stars','5 bintang',8000,NULL,2),
  ('daily-original','Paket daily',5000,NULL,1),
  ('level-original','Paket naik level',4000,NULL,1),
  ('gacha-basic-original','Basic UR/MR',12000,NULL,1),
  ('gacha-coordinator-original','MR Koordinator',30000,NULL,1),
  ('daily-sea','Paket daily',5000,NULL,1),
  ('level-sea','Paket naik level',8000,NULL,1),
  ('gacha-basic-sea','Basic UR/MR',13000,NULL,1),
  ('gacha-coordinator-sea','MR Koordinator',34000,NULL,1),
  ('monthly-worker','Per bulan',50000,NULL,1)
) AS v(product_slug,label,amount_idr,season_phase,sort_order)
JOIN products p ON p.slug=v.product_slug
WHERE NOT EXISTS (
  SELECT 1 FROM price_tiers existing
  WHERE existing.product_id=p.id
    AND existing.label=v.label
    AND existing.season_phase IS NOT DISTINCT FROM v.season_phase
);

CREATE UNIQUE INDEX IF NOT EXISTS visitor_events_daily_unique_idx ON visitor_events(visitor_hash,path,visitor_day) WHERE visitor_day IS NOT NULL;
CREATE INDEX IF NOT EXISTS orders_request_hash_created_idx ON orders(request_hash,created_at DESC) WHERE request_hash IS NOT NULL;

ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS request_hash text;
CREATE INDEX IF NOT EXISTS testimonials_request_hash_created_idx
  ON testimonials(request_hash,submitted_at DESC)
  WHERE request_hash IS NOT NULL;

ALTER TABLE testimonials
  ADD COLUMN IF NOT EXISTS is_anonymous boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS display_name text;

CREATE TABLE IF NOT EXISTS testimonial_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  testimonial_id uuid NOT NULL UNIQUE REFERENCES testimonials(id) ON DELETE RESTRICT,
  admin_user_id text REFERENCES users(id) ON DELETE SET NULL,
  admin_name text NOT NULL,
  content text NOT NULL CHECK (char_length(content) BETWEEN 2 AND 1200),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS testimonial_replies_created_idx ON testimonial_replies(created_at DESC);

CREATE TABLE IF NOT EXISTS notification_preferences (
  visitor_hash text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS mailbox_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_hash text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 100),
  content text NOT NULL CHECK (char_length(content) BETWEEN 2 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
CREATE INDEX IF NOT EXISTS mailbox_messages_visitor_created_idx ON mailbox_messages(visitor_hash,created_at DESC);
CREATE INDEX IF NOT EXISTS mailbox_messages_expiry_idx ON mailbox_messages(created_at);
CREATE TABLE IF NOT EXISTS broadcast_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id text REFERENCES users(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 100),
  content text NOT NULL CHECK (char_length(content) BETWEEN 2 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION protect_testimonial_history()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Testimonial history is permanent';
END;
$$;

CREATE OR REPLACE FUNCTION protect_completed_order_history()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status='completed' THEN
    RAISE EXCEPTION 'Completed order history is permanent';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS testimonials_no_delete ON testimonials;
CREATE TRIGGER testimonials_no_delete
  BEFORE DELETE ON testimonials FOR EACH ROW EXECUTE FUNCTION protect_testimonial_history();
DROP TRIGGER IF EXISTS completed_orders_no_delete ON orders;
CREATE TRIGGER completed_orders_no_delete
  BEFORE DELETE ON orders FOR EACH ROW EXECUTE FUNCTION protect_completed_order_history();
