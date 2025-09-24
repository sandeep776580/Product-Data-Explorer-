-- Run this to create tables quickly (simplified for demo)
CREATE TABLE IF NOT EXISTS "product" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "source_id" text UNIQUE,
  "title" text NOT NULL,
  "author" text,
  "price" numeric,
  "currency" text,
  "image_url" text,
  "source_url" text UNIQUE,
  "description" text,
  "last_scraped_at" timestamptz
);

INSERT INTO product (source_id, title, author, price, currency, image_url, source_url, description, last_scraped_at)
VALUES
('WOB-001','The Adventures of Sherlock Holmes','Arthur Conan Doyle',199,'INR','/images/sherlock.jpg','https://example.com/book/sherlock','Classic detective stories.', now()),
('WOB-002','Pride and Prejudice','Jane Austen',249,'INR','/images/pride.jpg','https://example.com/book/pride','A romantic novel of manners.', now())
ON CONFLICT DO NOTHING;
