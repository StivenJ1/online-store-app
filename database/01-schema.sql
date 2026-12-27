CREATE TYPE transaction_status AS ENUM ('PENDING','APPROVED','DECLINED','VOIDED','ERROR');
CREATE TYPE delivery_status AS ENUM ('PENDING','ASSIGNED','CANCELLED');

CREATE TABLE products (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(120) NOT NULL,
  description     TEXT NOT NULL,
  image_url       VARCHAR(255) NOT NULL,
  price_in_cents  INTEGER NOT NULL CHECK (price_in_cents > 0),
  stock           INTEGER NOT NULL CHECK (stock >= 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE customers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   VARCHAR(120) NOT NULL,
  email       VARCHAR(160) NOT NULL UNIQUE,
  phone       VARCHAR(20) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference               VARCHAR(64) NOT NULL UNIQUE,
  idempotency_key         UUID NOT NULL UNIQUE,
  product_id              UUID NOT NULL REFERENCES products(id),
  customer_id             UUID NOT NULL REFERENCES customers(id),
  quantity                INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  product_amount_in_cents INTEGER NOT NULL CHECK (product_amount_in_cents > 0),
  base_fee_in_cents       INTEGER NOT NULL CHECK (base_fee_in_cents >= 0),
  delivery_fee_in_cents   INTEGER NOT NULL CHECK (delivery_fee_in_cents >= 0),
  total_in_cents          INTEGER NOT NULL,
  status                  transaction_status NOT NULL DEFAULT 'PENDING',
  gateway_transaction_id  VARCHAR(80) UNIQUE,
  payment_started_at      TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (total_in_cents = product_amount_in_cents + base_fee_in_cents + delivery_fee_in_cents)
);

CREATE TABLE deliveries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id  UUID NOT NULL UNIQUE REFERENCES transactions(id),
  address         VARCHAR(200) NOT NULL,
  city            VARCHAR(80) NOT NULL,
  region          VARCHAR(80) NOT NULL,
  notes           VARCHAR(200),
  status          delivery_status NOT NULL DEFAULT 'PENDING',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_product ON transactions(product_id);
