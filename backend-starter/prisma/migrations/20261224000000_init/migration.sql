CREATE TABLE "users" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "phone_number" TEXT NOT NULL UNIQUE CHECK (phone_number ~ '^09[0-9]{9}$'),
  "password_hash" TEXT,
  "password_set_at" TIMESTAMP(3),
  "last_login_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL
);
