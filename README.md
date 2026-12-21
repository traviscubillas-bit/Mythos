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
The Composer PHP constraint is `^8.4.1`; PHP 8.4.1 or later is required by the
locked dependencies.

| Area               | Technology                                                          |
| ------------------ | ------------------------------------------------------------------- |
| Backend            | PHP 8.4; Laravel Framework 13.46.0                                  |
| Authentication     | Laravel Fortify 1.45.0                                              |
| Database           | SQLite by default; PostgreSQL is supported by the app configuration |
| Frontend           | React 19.3.1, TypeScript 5.9.3, Inertia.js React 3.11.0             |
| Styling and assets | Tailwind CSS 4.3.5, Vite Plus 1.8.0                                 |
| Routing helpers    | Laravel Wayfinder 0.1.23                                            |
| Tests and quality  | Pest 5.4.0, Laravel Pint 1.32.3, Larastan 3.16.0, PHPStan 2.4.0     |

PostgreSQL's server version is not pinned in the project configuration. The
automated test suite uses an in-memory SQLite database, independent of the
development database.

## Prerequisites

- PHP 8.4.1 or later, as required by the Composer constraint and locked
  dependencies.
- Composer.
- Node.js `22.18+`, `24.11+`, or `26+`, as required by the locked Vite Plus
  package, and npm.
- PHP PDO SQLite for the default local database.
- PostgreSQL and the PHP `pdo_pgsql` extension only if using PostgreSQL.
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

The committed `.env.example` defaults to SQLite. Ensure its database file
exists:

```powershell
if (-not (Test-Path .\database\database.sqlite)) {
    New-Item -ItemType File -Path .\database\database.sqlite | Out-Null
}
```

For PostgreSQL, first create an empty database named `mythos` using pgAdmin or
the PostgreSQL command-line tools. For example, replace `your_postgres_role`
with your local PostgreSQL role:

```powershell
createdb -U your_postgres_role mythos
```

Then update the database settings in `.env`. The username and password below
are placeholders; use your own local PostgreSQL credentials and do not commit
`.env`.

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mythos
DB_USERNAME=your_postgres_role
DB_PASSWORD=your_local_password
```

After selecting the database, generate the application key if `APP_KEY` is
blank, then apply migrations:

```powershell
php artisan key:generate
php artisan migrate
```

If PHP reports a PostgreSQL connection-driver error, confirm `pdo_pgsql` is
enabled:

```powershell
php -m | Select-String pdo_pgsql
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

Background Wikidata category refreshes use Laravel's database queue. Start the
worker in a third terminal and leave it running; without it, refresh jobs stay
queued and are not processed:

```powershell
php artisan queue:work database
```

Queue workers are long-running and do not reload application code changes.
After updating code, run `php artisan queue:restart`, then start the worker
again if it is not managed by a process supervisor.

Open the URL printed by `php artisan serve` (by default
`http://127.0.0.1:8000`). Stop each development process with `Ctrl+C`.

To create production frontend assets:

```powershell
npm.cmd run build
```

For HTTPS production deployments, set `APP_DEBUG=false` and
`SESSION_SECURE_COOKIE=true` in the deployment environment. The session
configuration reads `SESSION_SECURE_COOKIE` explicitly and does not infer the
Secure cookie flag from the request scheme. Do not deploy with local
`.env.example` settings.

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

Run these commands from the repository root. PHP 8.4.1 or later is required by
the Composer constraint and locked dependencies. On Windows, confirm `php -v`
uses the intended executable before running the PHP checks.

```powershell
php artisan test --compact
vendor\bin\pint.bat --test
php vendor\bin\phpstan analyse --memory-limit=512M
npm.cmd run check
npm.cmd run types:check
npm.cmd run build
```

`npm.cmd run check` runs the configured frontend formatting and lint checks.
The TypeScript command uses `tsc --noEmit`. The tests use the in-memory SQLite
connection configured in `phpunit.xml`; they do not use the development
database.

## Wikidata integration and fallback behavior

`app/Services/WikidataService.php` queries the Wikidata Query Service at
`https://query.wikidata.org/sparql`. Each category query returns at most 50
entries, which the service then caches. The Creatures query currently matches
direct instances of the Wikidata mythical-creature class `Q2239243`; it does
not walk the subclass hierarchy, so entries classified only under a subclass
may be omitted. This narrower query avoids the slow, unbounded hierarchy
traversal.
Entry detail requests accept Wikidata IDs in the `Q` followed by digits
format.

Archive search runs on the server against the fetched category dataset before
pagination. It matches every whitespace-separated query term against the
combined name, culture, and description fields, without case or accent
sensitivity. Since a category query is limited to 50 entries, search covers
those fetched entries, not every item in Wikidata. Archives use server-side
pagination with 9 entries per page. Out-of-range pages redirect to the last
valid page while preserving the other query parameters.

Successful category responses and individual entry lookups are cached for 24
hours. A successful category response also becomes a last-known-good snapshot
kept for 30 days. Failed, empty, or malformed responses do not replace either
valid cache. If a category request fails, the service uses its valid
last-known-good snapshot; if no snapshot exists, it uses the curated data in
`database/seeders/data/mythology.php`. That file currently contains only 3
curated entries per category, each with a Wikidata ID and source URL, so a
first-time or expired-cache outage can show fewer than 9 entries and no
pagination. The project does not treat the frontend demo entries as curated
fallback records because they do not have valid Wikidata IDs or source links.

For an individual detail request, a valid 24-hour entry cache is checked
first. On an unsuccessful lookup, the service checks the curated entries and
then cached category snapshots for a matching ID. If no entry is available
from those sources, the detail route returns not found. Category requests use
a 3-second connection timeout and an 8-second total timeout. Raw
external-service errors are not shown to users.

### Commons thumbnails

`app/Services/WikimediaThumbnailService.php` requests 480-pixel thumbnails
through Wikimedia Commons `imageinfo` for eight allowlisted files:

- `Phorkys Mosaic Bardo.jpg`
- `A woman makes a cursing ritual ceremony.jpg`
- `The Wolves Pursuing Sol and Mani.jpg`
- `Tyr-brakteaten från Naglum, Trollhättan (SHM 1164) tecknad.jpg`
- `Asmodaeus.png`
- `Cerberus-Blake.jpeg`
- `George Frederic Watts - The Minotaur - Google Art Project.jpg`
- `Medusa by Carvaggio.jpg`

Matching images on archive cards are resolved in a batched request. Successful
thumbnail URLs are cached for 7 days and failed lookups for 15 minutes. This
coverage is limited to those files: other Commons images, non-Commons images,
and failed thumbnail lookups continue to use the original image URL. The
original image field remains available to entry details, and the Wikidata
source link is preserved for attribution.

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

The team members are listed below. Individual contributions are not specified.

| Team member | Contributions not specified |
| ----------- | --------------------------- |
| BISO        | Not specified               |
| CUBILLAS    | Not specified               |
| ESTREMOS    | Not specified               |
| DUMANON     | Not specified               |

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
