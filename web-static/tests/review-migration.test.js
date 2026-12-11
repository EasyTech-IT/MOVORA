import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../supabase/migrations");
const migrations = [
  "20260301000000_admin_roles_and_audit.sql",
  "20260302000000_movora_core_schema.sql",
  "20261203010000_review_moderation.sql",
  "20261203050000_reviews_api_grants.sql",
  "20261203060000_audit_log_read_grant.sql",
  "20261204000000_reviews_public_view.sql",
  "20261205000000_review_unique_and_edit.sql",
];

const alice = "00000000-0000-0000-0000-0000000000a1";
const bob = "00000000-0000-0000-0000-0000000000b2";
const company = "00000000-0000-0000-0000-0000000000c1";
let db;

async function as(user, sql, params) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${user ?? ""}', false); set role ${user ? "authenticated" : "anon"};`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role;");
  }
}

const review = (user, title = "Pünktlich und sauber") => as(user,
  `insert into public.reviews (user_id, company_id, title, comment, rating_punctuality, rating_service, rating_cleanliness, rating_value, travel_date)
   values ($1, $2, $3, 'Alles lief ohne Probleme.', 5, 4, 4, 3, '2026-01-10') returning id`,
  [user, company, title]);

before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create schema extensions;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon') $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to service_role;
  `);
  for (const file of migrations) await db.exec(fs.readFileSync(path.join(dir, file), "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${alice}', 'a@example.test'), ('${bob}', 'b@example.test');
    insert into public.companies (id, name, slug) values ('${company}', 'Testverkehr', 'testverkehr');
  `);
});

test("zweite Bewertung desselben Nutzers für denselben Anbieter wird abgelehnt", async () => {
  await review(alice);
  await assert.rejects(review(alice, "Zweiter Versuch"), /reviews_one_per_user_company|duplicate key/);
  await assert.doesNotReject(review(bob));
});

test("my_review_for_company liefert nur die eigene Bewertung", async () => {
  const own = await as(alice, "select title, status from public.my_review_for_company($1)", [company]);
  assert.equal(own.rows.length, 1);
  assert.equal(own.rows[0].status, "pending");
  await assert.rejects(as(null, "select * from public.my_review_for_company($1)", [company]), /permission denied/);
});

test("Bearbeiten einer veröffentlichten Bewertung setzt sie zurück auf pending", async () => {
  await db.exec(`update public.reviews set status = 'published' where user_id = '${alice}'`);
  const before = await as(alice, "select status from public.my_review_for_company($1)", [company]);
  assert.equal(before.rows[0].status, "published");
  const own = await as(alice, "select id from public.my_review_for_company($1)", [company]);
  const updated = await as(alice, "update public.reviews set title = 'Geändert und länger', comment = 'Nach Rückfrage ergänzt, alles gut.' where id = $1 returning id", [own.rows[0].id]);
  assert.equal(updated.rows.length, 1);
  const after = await as(alice, "select status, title from public.my_review_for_company($1)", [company]);
  assert.equal(after.rows[0].status, "pending");
  assert.equal(after.rows[0].title, "Geändert und länger");
});

test("Status und Verifizierung bleiben für Nutzer nicht schreibbar", async () => {
  await assert.rejects(as(alice, "update public.reviews set status = 'published' where id = $1", [company]), /permission denied/);
});

test("fremde und abgelehnte Bewertungen sind nicht bearbeitbar", async () => {
  const { rows } = await db.query(`select id from public.reviews where user_id = '${alice}'`);
  const id = rows[0].id;
  const foreign = await as(bob, "update public.reviews set title = 'Fremd geändert' where id = $1 returning id", [id]);
  assert.equal(foreign.rows.length, 0);
  await db.exec(`update public.reviews set status = 'rejected' where id = '${id}'`);
  const rejected = await as(alice, "update public.reviews set title = 'Nach Ablehnung' where id = $1 returning id", [id]);
  assert.equal(rejected.rows.length, 0);
});

test("Moderation durch Dritte ändert nur den Status und wird nicht zurückgesetzt", async () => {
  await db.exec(`update public.reviews set status = 'pending' where user_id = '${bob}'`);
  await db.exec(`update public.reviews set status = 'published' where user_id = '${bob}'`);
  const row = await db.query(`select status from public.reviews where user_id = '${bob}'`);
  assert.equal(row.rows[0].status, "published");
});

test("public_reviews zeigt weiterhin nur veröffentlichte Bewertungen ohne Nutzerbezug", async () => {
  const rows = await as(null, "select * from public.public_reviews");
  assert.equal(rows.rows.length, 1);
  assert.ok(!("user_id" in rows.rows[0]));
});
