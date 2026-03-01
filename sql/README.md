# SQL / migration helpers

This folder contains SQL and a small Node migration helper to create the login database and `users` table.

Files:
- `create_login_db.sql` — plain SQL you can run with the mysql client.
- `../source/migrations/create_users_table.js` — Node script that creates the database and table, and can optionally seed an admin user.

Quick commands

Using the mysql client:

```bash
# Run the SQL directly (you'll be prompted for a password):
mysql -u root -p < sql/create_login_db.sql
```

Using the included Node migration (reads .env):

1) Create a `.env` at the project root with values like:

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=payneless_escapes

# Optional: seed an admin user
SEED_ADMIN=true
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=supersecret
```

2) Run:

```bash
node source/migrations/create_users_table.js
```

Notes
- The migration script uses `mysql2/promise` and `bcrypt` which are already dependencies in the project.
- The script is CommonJS so `node` should be able to run it directly.
- After creation you can adapt your auth middleware to read/write from the `users` table instead of the in-memory Map.
