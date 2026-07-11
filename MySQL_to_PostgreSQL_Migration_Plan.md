# Migrate from MySQL to PostgreSQL

Switch the Library Management System backend from `mysql2` to `pg` (node-postgres), and convert the database schema from MySQL syntax to PostgreSQL syntax.

## Key Differences Being Addressed

| Feature | MySQL | PostgreSQL |
|---|---|---|
| Driver | `mysql2/promise` | `pg` (Pool) |
| Placeholders | `?` | `$1, $2, $3...` |
| AUTO_INCREMENT | `AUTO_INCREMENT` | `SERIAL` / `GENERATED ALWAYS AS IDENTITY` |
| ENUM columns | `ENUM('a','b')` | Custom `TYPE` or `CHECK` constraint |
| `DATEDIFF()` | `DATEDIFF(a, b)` | `(a - b)` returns integer interval |
| `DATE_ADD()` | `DATE_ADD(d, INTERVAL n DAY)` | `d + INTERVAL 'n days'` |
| `LAST_INSERT_ID()` | Built-in | `RETURNING id` |
| `DELIMITER //` | Required for procs | Not needed |
| `SIGNAL SQLSTATE` | MySQL error raising | `RAISE EXCEPTION` |
| `ON UPDATE CURRENT_TIMESTAMP` | Supported | Needs trigger |
| `IF()` function | `IF(cond, a, b)` | `CASE WHEN cond THEN a ELSE b END` |
| `ROW_COUNT()` | `ROW_COUNT()` | Use `GET DIAGNOSTICS` |
| Result format | `[rows, fields]` | `{ rows, rowCount }` |
| `result.insertId` | Available | Use `RETURNING` clause |
| `result.affectedRows` | Available | Use `result.rowCount` |
| `LIKE` (case-sensitive) | Case-insensitive by default | Use `ILIKE` for case-insensitive |
| String quotes in SQL | Accepts `"double"` for values | Requires `'single'` for values |

## Proposed Changes

### NPM Dependencies

#### [MODIFY] package.json (`server/package.json`)
- Remove `"mysql2": "^3.22.0"`
- Add `"pg": "^8.16.0"`

---

### Database Connection Pool

#### [MODIFY] databasePool.js (`server/config/databasePool.js`)
- Replace `mysql2/promise` with `pg` `Pool`
- Configure using the same env vars (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)
- Expose a `query()` helper that returns `{ rows, rowCount }` directly

---

### Environment Files

#### [MODIFY] .env (`server/.env`)
- Change `DB_PORT` from `3306` to `5432` (PostgreSQL default)

#### [MODIFY] .env.example (`server/.env.example`)
- Update port and placeholder text to reference PostgreSQL

---

### Route Files (All 8 files)

All route files need these systematic changes:

1. **Replace `?` placeholders with `$1, $2, $3...`**  
2. **Replace MySQL result destructuring** `[rows]` / `[[row]]` **with PostgreSQL format** `{ rows }` / accessing `rows[0]`  
3. **Replace `result.insertId`** with `RETURNING <id_column>` in INSERT queries  
4. **Replace `result.affectedRows`** with `result.rowCount`  
5. **Replace `CALL sp_xxx()`** with `SELECT * FROM sp_xxx()` (PostgreSQL function calls)
6. **Replace double-quoted string values** (`"active"`) in SQL with single-quoted (`'active'`)
7. **Replace `LIKE`** with `ILIKE` for case-insensitive search

#### [MODIFY] bookRoutes.js (`server/routes/bookRoutes.js`)
#### [MODIFY] memberRoutes.js (`server/routes/memberRoutes.js`)
#### [MODIFY] transactionRoutes.js (`server/routes/transactionRoutes.js`)
#### [MODIFY] dashboardRoutes.js (`server/routes/dashboardRoutes.js`)
#### [MODIFY] authorRoutes.js (`server/routes/authorRoutes.js`)
#### [MODIFY] categoryRoutes.js (`server/routes/categoryRoutes.js`)
#### [MODIFY] publisherRoutes.js (`server/routes/publisherRoutes.js`)
#### [MODIFY] fineRoutes.js (`server/routes/fineRoutes.js`)

---

### Database Schema

#### [MODIFY] schema.sql (`server/database/schema.sql`)
Full conversion from MySQL to PostgreSQL syntax:
- `CREATE DATABASE IF NOT EXISTS` → `CREATE DATABASE` (with note to run separately)
- `AUTO_INCREMENT` → `SERIAL`
- `ENUM(...)` → `VARCHAR` with `CHECK` constraints
- `ENGINE=InnoDB` → removed
- `ON UPDATE CURRENT_TIMESTAMP` → trigger function
- `DATEDIFF()` → date arithmetic `(date1 - date2)`
- `DATE_ADD()` → `date + INTERVAL`
- `DELIMITER //` blocks → `CREATE OR REPLACE FUNCTION ... LANGUAGE plpgsql`
- `SIGNAL SQLSTATE` → `RAISE EXCEPTION`
- `IF()` → `CASE WHEN ... END`
- `LAST_INSERT_ID()` → `RETURNING`
- `ROW_COUNT()` → `GET DIAGNOSTICS`
- MySQL triggers → PostgreSQL trigger functions
- `CREATE OR REPLACE VIEW` syntax remains similar (minor adjustments)

---

## Open Questions

> **PostgreSQL credentials**: Your `.env` currently has `DB_USER=root` and `DB_PASSWORD=Jatin0987`. Do you have PostgreSQL installed and know your PostgreSQL username/password? The default PostgreSQL user is typically `postgres`. You just need to update the values in `.env`.

> **Database name**: The database name will stay as `LBMs`. Make sure to create this database in PostgreSQL before running the schema: `CREATE DATABASE "LBMs";`

## Verification Plan

### Automated Tests
- `npm install` to verify `pg` installs correctly
- `node -e "require('pg')"` to verify the module loads
- Start the server with `npm run dev` and check for the PostgreSQL connection success log

### Manual Verification
- After creating the database and running the schema, hit `GET http://localhost:5000/api/health` to verify the server is up
- Hit a few API endpoints to confirm data flows correctly
