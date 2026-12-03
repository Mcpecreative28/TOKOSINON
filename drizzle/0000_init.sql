CREATE TABLE IF NOT EXISTS categories(id serial PRIMARY KEY,slug varchar(80) NOT NULL UNIQUE,name varchar(120) NOT NULL,sort_order integer NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS products(id serial PRIMARY KEY,category_id integer NOT NULL REFERENCES categories(id),slug varchar(120) NOT NULL UNIQUE,name varchar(180) NOT NULL,description text,game varchar(40) NOT NULL,region varchar(40),active boolean NOT NULL DEFAULT true,sort_order integer NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS price_tiers(id serial PRIMARY KEY,product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,label varchar(120) NOT NULL,price integer NOT NULL CHECK(price>=0),metadata jsonb,active boolean NOT NULL DEFAULT true,sort_order integer NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS discounts(id serial PRIMARY KEY,name varchar(160) NOT NULL,type varchar(16) NOT NULL CHECK(type IN ('percent','fixed')),value integer NOT NULL CHECK(value>0),target_type varchar(20) NOT NULL,target_id integer,starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL,badge varchar(80),active boolean NOT NULL DEFAULT true,CHECK(ends_at>starts_at));
CREATE TABLE IF NOT EXISTS testimonials(id serial PRIMARY KEY,name varchar(100) NOT NULL,game varchar(40) NOT NULL,service varchar(120) NOT NULL,rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5),content varchar(700) NOT NULL,verified boolean NOT NULL DEFAULT false,approved boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS visitor_events(id serial PRIMARY KEY,path varchar(500) NOT NULL,referrer text,visitor_hash varchar(128) NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS audit_logs(id serial PRIMARY KEY,user_id text,action varchar(100) NOT NULL,entity varchar(80),entity_id text,details jsonb,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS site_settings(key varchar(100) PRIMARY KEY,value jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS orders(id serial PRIMARY KEY,order_code varchar(40) NOT NULL UNIQUE,customer_name varchar(100),product_id integer REFERENCES products(id),tier_id integer REFERENCES price_tiers(id),final_price integer NOT NULL CHECK(final_price>=0),status varchar(24) NOT NULL DEFAULT 'pending',created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS products_active_sort_idx ON products(active,sort_order);
CREATE INDEX IF NOT EXISTS tiers_product_active_idx ON price_tiers(product_id,active,sort_order);
CREATE INDEX IF NOT EXISTS discounts_window_idx ON discounts(active,starts_at,ends_at);
CREATE INDEX IF NOT EXISTS testimonials_public_idx ON testimonials(approved,created_at DESC);
CREATE INDEX IF NOT EXISTS visitor_events_created_idx ON visitor_events(created_at DESC);
CREATE INDEX IF NOT EXISTS visitor_events_hash_idx ON visitor_events(visitor_hash,created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders(created_at DESC);
INSERT INTO categories(slug,name,sort_order) VALUES
('blood-strike','Blood Strike',1),('echocalypse-original','Echocalypse Original',2),('echocalypse-sea','Echocalypse SEA',3),('monthly-worker','Monthly Worker',4)
ON CONFLICT(slug) DO NOTHING;
INSERT INTO products(category_id,slug,name,description,game,region,sort_order)
SELECT c.id,v.slug,v.name,v.description,v.game,v.region,v.sort_order FROM (VALUES
('blood-strike','br-early','Battle Royale / Early','Paket poin fase awal season.','Blood Strike',NULL,1),
('blood-strike','br-mid','Battle Royale / Mid','Paket poin fase pertengahan season.','Blood Strike',NULL,2),
('blood-strike','br-late','Battle Royale / Late','Paket poin fase akhir season.','Blood Strike',NULL,3),
('blood-strike','squad-fight','Squad Fight','Bantuan star mode Squad Fight.','Blood Strike',NULL,4),
('echocalypse-original','echo-original','Echocalypse / Original','Pendampingan progres server Original.','Echocalypse','Original',1),
('echocalypse-sea','echo-sea','Echocalypse / SEA','Pendampingan progres server SEA.','Echocalypse','SEA',2),
('monthly-worker','monthly-worker','Monthly Worker','Paket bantuan bulanan.','Echocalypse',NULL,3)
) AS v(category_slug,slug,name,description,game,region,sort_order) JOIN categories c ON c.slug=v.category_slug
ON CONFLICT(slug) DO NOTHING;
INSERT INTO price_tiers(product_id,label,price,sort_order)
SELECT p.id,v.label,v.price,v.sort_order FROM (VALUES
('br-early','100 Points',4000,1),('br-early','1.000 Points',25000,2),
('br-mid','100 Points',3000,1),('br-mid','1.000 Points',23000,2),
('br-late','100 Points',2000,1),('br-late','1.000 Points',19000,2),
('squad-fight','1 Star',2500,1),('squad-fight','5 Stars',8000,2),
('echo-original','Daily',5000,1),('echo-original','Level Up',4000,2),('echo-original','Basic UR/MR Gacha',12000,3),('echo-original','MR Coordinator',30000,4),
('echo-sea','Daily',5000,1),('echo-sea','Level Up',8000,2),('echo-sea','Basic UR/MR Gacha',13000,3),('echo-sea','MR Coordinator',34000,4),
('monthly-worker','30 Days',50000,1)
) AS v(product_slug,label,price,sort_order) JOIN products p ON p.slug=v.product_slug
WHERE NOT EXISTS(SELECT 1 FROM price_tiers t WHERE t.product_id=p.id AND t.label=v.label);