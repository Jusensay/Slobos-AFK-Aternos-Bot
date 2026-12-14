'use strict';

/**
 * Simple, dependency-free JSON content store.
 * Runtime data lives in site/data/db.json (git-ignored); the committed
 * site/data/seed.json is copied over on first boot.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_FILE = path.join(DATA_DIR, 'seed.js');

const COLLECTIONS = [
  'slides',
  'stats',
  'cards',
  'news',
  'achievements',
  'gallery',
  'staff',
  'resources',
  'exams',
  'facilities',
  'events',
  'messages',
  'users',
];

let db = null;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function ensure() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = require(SEED_FILE);
    seed._meta = { createdAt: new Date().toISOString(), version: 1 };
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  }
  db = readJson(DB_FILE);
  for (const name of COLLECTIONS) if (!Array.isArray(db[name])) db[name] = [];
  if (!db.settings || typeof db.settings !== 'object') db.settings = {};
  if (!db.pages || typeof db.pages !== 'object') db.pages = {};
  return db;
}

function persist() {
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function all(name) {
  ensure();
  return db[name] || [];
}

function find(name, id) {
  return all(name).find((item) => item.id === id) || null;
}

function nextOrder(name) {
  const items = all(name);
  return items.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0) + 1;
}

function create(name, data) {
  ensure();
  if (!db[name]) db[name] = [];
  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    order: nextOrder(name),
    createdAt: now,
    updatedAt: now,
    ...data,
  };
  db[name].push(item);
  persist();
  return item;
}

function update(name, id, patch) {
  ensure();
  const item = find(name, id);
  if (!item) return null;
  Object.assign(item, patch, { id: item.id, updatedAt: new Date().toISOString() });
  persist();
  return item;
}

function remove(name, id) {
  ensure();
  const list = db[name] || [];
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return false;
  list.splice(index, 1);
  persist();
  return true;
}

function settings() {
  ensure();
  return db.settings;
}

function updateSettings(patch) {
  ensure();
  db.settings = { ...db.settings, ...patch, updatedAt: new Date().toISOString() };
  persist();
  return db.settings;
}

function page(key) {
  ensure();
  return db.pages[key] || {};
}

function updatePage(key, patch) {
  ensure();
  db.pages[key] = { ...(db.pages[key] || {}), ...patch, updatedAt: new Date().toISOString() };
  persist();
  return db.pages[key];
}

/** Published, in display order. */
function published(name) {
  const now = Date.now();
  return all(name)
    .filter((item) => item.status !== 'draft')
    .filter((item) => !item.publishAt || new Date(item.publishAt).getTime() <= now)
    .sort(sortItems);
}

function sortItems(a, b) {
  if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
  const ao = Number(a.order) || 0;
  const bo = Number(b.order) || 0;
  if (ao !== bo) return ao - bo;
  return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
}

function slugify(input) {
  const base = String(input || '')
    .trim()
    .replace(/[\u064B-\u0652\u200c\u200f\u200e]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || crypto.randomUUID().slice(0, 8);
}

function uniqueSlug(name, title, ignoreId) {
  const base = slugify(title);
  let slug = base;
  let i = 2;
  while (all(name).some((item) => item.slug === slug && item.id !== ignoreId)) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

module.exports = {
  COLLECTIONS,
  all,
  find,
  create,
  update,
  remove,
  settings,
  updateSettings,
  page,
  updatePage,
  published,
  sortItems,
  slugify,
  uniqueSlug,
  DB_FILE,
  SEED_FILE,
  resetForTests: () => { db = null; },
};
