import Database from 'better-sqlite3'

const db = new Database('./data/admin.db')
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all()
console.log('--- Database Tables & Row Counts ---')
for (const t of tables) {
  const count = db.prepare(`SELECT COUNT(*) as c FROM ${t.name}`).get()
  console.log(`${t.name}: ${count.c} rows`)
}

console.log('\n--- Users ---')
console.log(db.prepare('SELECT id, username, email, role, is_active FROM users').all())

console.log('\n--- Categories ---')
console.log(db.prepare('SELECT id, name, brand, is_active, sort_order FROM categories').all())

console.log('\n--- Products Sample ---')
console.log(db.prepare('SELECT id, slug, name, category_id, brand, image_url, price FROM products LIMIT 5').all())
