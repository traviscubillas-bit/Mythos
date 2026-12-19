# Mythos

Mythos is a mythology discovery platform for exploring legendary Creatures,
Deities, and Heroes. It combines public mythology data from Wikidata with
curated fallback entries and lets registered users keep a private collection
with personal notes.

## Features

- Browse entries in the Creatures, Deities, and Heroes categories.
- Search the entries in the current category by name, culture, or description.
- View an entry's details and Wikidata source link.
- Register, log in, and log out.
- Save entries to a personal collection, then edit notes or remove saved items.
- Keep each user's collection and notes scoped to that user.
- Load category and entry data from Wikidata, with caching and curated fallback
  data when the external service is unavailable.

## Technology

Versions below are the versions currently locked/installed in this repository.
The Composer PHP constraint is `^8.3`; PHP 8.4 is the recommended project
runtime.

| Area               | Technology                                                         |
| ------------------ | ------------------------------------------------------------------ |
| Backend            | PHP 8.4; Laravel Framework 13.46.0                                 |
| Authentication     | Laravel Fortify 1.45.0                                             |
| Database           | PostgreSQL (`pgsql` connection supported by the app configuration) |
| Frontend           | React 19.3.1, TypeScript 5.9.3, Inertia.js React 3.11.0            |
| Styling and assets | Tailwind CSS 4.3.5, Vite Plus 1.8.0                                |
| Routing helpers    | Laravel Wayfinder 0.1.23                                           |
| Tests and quality  | Pest 5.4.0, Laravel Pint 1.32.3, Larastan 3.16.0, PHPStan 2.4.0    |

PostgreSQL's server version is not pinned in the project configuration. The
automated test suite uses an in-memory SQLite database, independent of the
development database.

## Prerequisites

- PHP 8.4 recommended (PHP `^8.3` is required by `composer.json`).
- Composer.
- Node.js `22.18+`, `24.11+`, or `26+`, as required by the locked Vite Plus
  package, and npm.
- PostgreSQL and the PHP `pdo_pgsql` extension for a PostgreSQL development
  database.
- Git.
- Outbound HTTPS access to the Wikidata Query Service for live entry data.

Check the installed tools in PowerShell:

```powershell
php -v
composer --version
node --version
npm.cmd --version
```

On Windows, Composer may use a different PHP executable from the `php`
command. Confirm `composer --version` reports a compatible PHP version before
installing dependencies.

## Installation and setup

From PowerShell, clone the repository and install its locked dependencies:

```powershell
git clone https://github.com/traviscubillas-bit/Mythos.git
Set-Location .\Mythos
composer install
npm.cmd ci
```

Create a local environment file if one does not already exist:

```powershell
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

The committed `.env.example` currently defaults to SQLite. For the PostgreSQL
project setup, create an empty database named `mythos` using pgAdmin or the
PostgreSQL command-line tools. For example, replace `your_postgres_role` with
your local PostgreSQL role:

```powershell
createdb -U your_postgres_role mythos
```

Update the database settings in your local `.env` file. The username and
password below are placeholders; use your own local PostgreSQL credentials and
do not commit `.env`.

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mythos
DB_USERNAME=your_postgres_role
DB_PASSWORD=your_local_password
```

If PHP reports a PostgreSQL connection-driver error, confirm `pdo_pgsql` is
enabled:

```powershell
php -m | Select-String pdo_pgsql
```

Generate the application key if `.env` does not already contain one, then
create the database tables:

```powershell
php artisan key:generate
php artisan migrate
```

`php artisan db:seed` is optional. The current `DatabaseSeeder` creates one
factory-generated example user; it is not required for browsing or for the
curated mythology fallback data. Do not run development seeders against a
production database. Curated entries are stored in
`database/seeders/data/mythology.php` and loaded by the service when needed;
they are not inserted into a mythology database table.

## Running the application

Run Laravel and the Vite frontend in separate PowerShell terminals from the
repository root:

```powershell
php artisan serve
```

```powershell
npm.cmd run dev
```

Open the URL printed by `php artisan serve` (by default
`http://127.0.0.1:8000`). Stop each development process with `Ctrl+C`.

To create production frontend assets:

```powershell
npm.cmd run build
```

## Database and seed data

Database migrations in `database/migrations` create the users, sessions,
password-reset tokens, cache, jobs, and favorites tables. The favorites table
has a foreign key to users and a unique constraint on `(user_id, wikidata_id)`.
Apply pending migrations with `php artisan migrate`; this does not reset or
drop existing data.

The database seeder currently creates a single example user through the user
factory. Mythology fallback entries are a PHP data file, not database seed
records.

## Testing and quality checks

Run these commands from the repository root. Ensure `php` on `PATH` is PHP 8.4
when running the PHP checks.

```powershell
php artisan test --compact
php vendor\bin\pint --test
php vendor\bin\phpstan analyse --no-progress --memory-limit=512M
npm.cmd run check
npm.cmd run types:check
npm.cmd run build
```

`npm.cmd run check` runs the configured frontend checks. The TypeScript command
uses `tsc --noEmit`. The tests use the in-memory SQLite connection configured
in `phpunit.xml`.

## Wikidata integration and fallback behavior

`app/Services/WikidataService.php` queries the Wikidata Query Service at
`https://query.wikidata.org/sparql`. Category requests retrieve Creatures,
Deities, or Heroes and normalize the results into the frontend entry shape.
Individual entry requests validate the Wikidata QID and request the matching
entry and category.

Successful category responses and successful individual entry lookups are
cached for 24 hours. Failed or empty responses are not stored as successful
results. Requests use a 20-second timeout. When Wikidata is unavailable or
returns no usable result, the service first checks the curated data in
`database/seeders/data/mythology.php`, then uses any matching entry in a cached
category response. If neither source has the requested entry, the entry is
treated as not found. Raw external-service errors are not displayed to users.

## Project structure

- `app/Actions/Fortify/` — registration and account actions.
- `app/Http/Controllers/` and `app/Http/Middleware/` — request handling and
  Inertia integration.
- `app/Models/` — Eloquent user and favorite models.
- `app/Services/` — Wikidata queries, normalization, caching, and fallbacks.
- `database/migrations/` — database schema.
- `database/seeders/` — database seeder and curated mythology data.
- `resources/js/pages/` — React/Inertia pages.
- `resources/js/components/` — shared React components.
- `resources/js/types/` — TypeScript data types.
- `routes/web.php` — web and collection routes.
- `tests/Feature/` and `tests/Unit/` — automated tests.

## Team contributions

Complete this section with the actual team members and their verified
contributions before submission. No individual roles are inferred here.

| Team member       | Contributions                |
| ----------------- | ---------------------------- |
| [Add team member] | [Add verified contributions] |

## Troubleshooting

- **PostgreSQL connection refused:** Check that PostgreSQL is running, the
  database exists, and the host, port, database name, role, and password in
  `.env` are correct. Verify that PHP has `pdo_pgsql` enabled.
- **Wrong PHP version:** Run `php -v`, `composer --version`, and
  `Get-Command php` in PowerShell. Composer can use a different PHP executable
  than the `php` command. Configure both to use PHP 8.4, then reopen the
  terminal.
- **Missing PHP or Node dependencies:** From the repository root, run
  `composer install` and `npm.cmd ci`.
- **Environment changes are not taking effect:** Confirm `.env` is in the
  project root and run `php artisan config:clear` in the local development
  environment.
- **Wikidata is slow or unavailable:** Category pages may use cached or
  curated data. Individual entries may use curated or cached category data;
  an entry absent from all available sources is shown as not found. Check
  outbound HTTPS connectivity and try again later.
