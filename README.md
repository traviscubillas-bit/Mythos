# Mythos

Mythos is a mythology discovery platform for exploring legendary Creatures,
Deities, and Heroes. It retrieves public mythology data from Wikidata and
provides a small curated fallback dataset when the external service is
unavailable. Registered users can save entries to private collections and
write personal notes.

Repository: [traviscubillas-bit/Mythos](https://github.com/traviscubillas-bit/Mythos)

## Features

- Browse Creatures, Deities, and Heroes archives.
- Search the currently available category entries by name, culture, or
  description.
- View entry details and follow the Wikidata source link.
- Register, log in, and log out using Laravel Fortify's web/session guard.
- Save mythology entries to a private collection.
- Edit personal notes (up to 5,000 characters) and remove saved entries.
- Keep saved entries and notes scoped to their owner.
- Use cached, last-known-good, and curated data when Wikidata is unavailable.
- Resolve selected Wikimedia Commons images to smaller archive-card
  thumbnails.

## Technology stack

Versions below are verified from `composer.lock` and `package-lock.json`.

| Area | Technology |
| --- | --- |
| Backend | PHP `^8.4.1`; Laravel Framework 13.46.0 |
| Authentication | Laravel Fortify 1.45.0 |
| Server-side SPA adapter | Inertia Laravel 3.8.0 |
| Frontend | React 19.3.1; Inertia React 3.11.0; TypeScript 5.9.3 |
| CSS and build | Tailwind CSS 4.3.5; Vite Plus 1.8.0 |
| Route generation | Laravel Wayfinder 0.1.23 |
| Database | SQLite by default; PostgreSQL is configured as an alternative |
| Tests and analysis | Pest 5.4.0; Laravel Pint 1.32.3; Larastan 3.16.0; PHPStan 2.4.0 |

The Composer constraint `^8.4.1` requires PHP 8.4.1 or later within the
8.x series. Vite Plus requires Node.js `^22.18.0`, `^24.11.0`, or `>=26.0.0`.
The project uses npm and its committed `package-lock.json`; no separate npm
minimum is declared.

## Prerequisites

- PHP 8.4.1 or later and Composer.
- Node.js matching the Vite Plus versions above, with npm.
- PHP PDO SQLite for the default database.
- PostgreSQL and PHP `pdo_pgsql` only if you choose PostgreSQL.
- Git.
- Outbound HTTPS access to Wikidata and Wikimedia Commons for live data and
  thumbnail requests.

In PowerShell, check that the command-line PHP used by both Artisan and
Composer meets the requirement:

```powershell
Get-Command php
php -v
composer --version
node --version
npm.cmd --version
```

Composer or build tools may invoke a different PHP executable if PATH is
configured differently. Use a compatible PHP installation for all PHP
commands.

## Installation and setup

Clone the repository and install the locked dependencies from the project
root:

```powershell
git clone https://github.com/traviscubillas-bit/Mythos.git
Set-Location .\Mythos
composer install
npm.cmd ci
```

Create a local `.env` file from the example if needed. The example uses SQLite
by default. Create its database file only if it does not already exist:

```powershell
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}

if (-not (Test-Path .\database\database.sqlite)) {
    New-Item -ItemType File -Path .\database\database.sqlite | Out-Null
}
```

Generate the local application key and apply database migrations:

```powershell
php artisan key:generate
php artisan migrate
```

The `.env` file contains local settings and must not be committed. Do not copy
production credentials into this file or share them.

### Using PostgreSQL instead of SQLite

PostgreSQL is supported by `config/database.php`. Create an empty local
database, then check that PHP's PostgreSQL extension is enabled:

```powershell
php -m | Select-String pdo_pgsql
```

This check is only needed when using PostgreSQL. If it returns no result,
enable PHP's `pdo_pgsql` extension. Then set the following environment values
in your local `.env`. Use your own local database values for `DB_USERNAME`
and `DB_PASSWORD`; do not put credentials in this README.

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mythos
```

Apply migrations after choosing the database:

```powershell
php artisan migrate
```

Do not use real credentials in documentation or commit `.env`.

## Running the application

Run each command in its own PowerShell terminal from the repository root:

```powershell
php artisan serve
```

```powershell
npm.cmd run dev
```

Background Wikidata category refreshes use Laravel's database queue. Start a
third terminal and leave the worker running:

```powershell
php artisan queue:work database
```

Without a queue worker, refresh jobs remain queued. Workers are long-running
processes and do not reload application code automatically. After changing
application code, gracefully signal workers to restart; if a worker is not
managed by a process supervisor, start it again:

```powershell
php artisan queue:restart
```

Open the URL printed by `php artisan serve` (normally
`http://127.0.0.1:8000`). Stop the development server, frontend process, and
queue worker with `Ctrl+C`.

To build production frontend assets:

```powershell
npm.cmd run build
```

The build invokes Laravel Wayfinder through PHP, so ensure the PHP executable
on PATH meets the project requirement. For an HTTPS production deployment,
set `APP_DEBUG=false` and `SESSION_SECURE_COOKIE=true` in the deployment
environment. The session configuration reads the secure-cookie setting
explicitly.

## Database and seed data

The default connection is SQLite, using `database/database.sqlite` unless
`DB_DATABASE` is set. PostgreSQL is also configured. Migrations create the
users, sessions, password-reset tokens, cache, queue, and favorites tables.
The favorites table has a cascading foreign key to `users` and a unique
constraint on `(user_id, wikidata_id)`. User email addresses are unique.

Migrations can be applied without resetting existing data:

```powershell
php artisan migrate
```

`php artisan db:seed` is optional and runs `DatabaseSeeder`, which creates a
factory-generated example user. It does not insert mythology entries.
Curated fallback entries are stored separately in
`database/seeders/data/mythology.php` and are loaded by the application when
needed. That file currently provides three entries per category.

The automated test suite uses an in-memory SQLite database configured in
`phpunit.xml`; tests do not use the development database.

## Testing and quality checks

Run these commands from the repository root. Confirm `php -v` reports a
compatible PHP executable before running Composer, Artisan, or the build:

```powershell
php artisan test --compact
composer run lint:check
composer run types:check
npm.cmd run check
npm.cmd run types:check
npm.cmd run build
composer validate --strict
composer check-platform-reqs
```

- `php artisan test --compact` runs the Pest feature and unit test suites.
- `composer run lint:check` runs Laravel Pint in check mode.
- `composer run types:check` runs PHPStan through the configured script.
- `npm.cmd run check` runs Vite Plus formatting and lint checks.
- `npm.cmd run types:check` runs TypeScript with `tsc --noEmit`.
- `npm.cmd run build` creates the production frontend assets.

## Wikidata integration and fallback behavior

`app/Services/WikidataService.php` queries the Wikidata Query Service at
`https://query.wikidata.org/sparql`. The service supports Creatures, Deities,
and Heroes category queries and limits each category response to 50 entries.
English labels and descriptions are requested, with images included when
available.

The Creatures category query matches **direct instances** of the
mythical-creature class `Q2239243`. It does not traverse the subclass
hierarchy, so creatures classified only under a subclass may be omitted. This
is a deliberate, narrower query; the application does not claim to retrieve
every creature in Wikidata. Deities and Heroes use their configured category
classes and subclass query patterns.

Category query requests use a 3-second connection timeout and an 8-second
total timeout. On a category cache miss or expiry, the archive uses the
last-known-good snapshot or curated fallback and schedules a database queue
refresh rather than waiting for that category-data refresh in the page
request. Run the queue worker described above for background refreshes.

Successful category responses and individual entry lookups are cached for
24 hours. Successful category responses are also saved as last-known-good
snapshots for 30 days. Failed, empty, or malformed category responses do not
replace valid cached data. If no valid snapshot exists, the category archive
uses the curated records in `database/seeders/data/mythology.php`. Since there
are three curated entries per category, a first-time outage can show fewer
than nine entries and may not need pagination.

Archive search runs against the currently available category dataset before
pagination. It matches all whitespace-separated query terms against the
combined name, culture, and description fields, without case or accent
sensitivity. Search is limited to the entries returned by the category query
or fallback dataset. Archives display nine entries per page; an out-of-range
page redirects to the last valid page while preserving other query parameters.

Individual entry details first check a 24-hour entry cache. On a cache miss,
the service may query Wikidata during the detail request; if that lookup
fails, it checks curated records and cached category data for the requested
ID. If the ID is unavailable from those sources, the detail route returns
not found. Entry IDs must use Wikidata's `Q` followed by digits format.

## Wikimedia Commons thumbnails

`app/Services/WikimediaThumbnailService.php` requests thumbnails through the
Wikimedia Commons API (`https://commons.wikimedia.org/w/api.php`). It batches
matching image files used on the current archive page and requests a width of
480 pixels. Thumbnail lookup happens during the archive request, so an
uncached lookup can add external-service latency to that request.

Thumbnail optimization is limited to these eight allowlisted filenames:

- `Phorkys Mosaic Bardo.jpg`
- `A woman makes a cursing ritual ceremony.jpg`
- `The Wolves Pursuing Sol and Mani.jpg`
- `Tyr-brakteaten från Naglum, Trollhättan (SHM 1164) tecknad.jpg`
- `Asmodaeus.png`
- `Cerberus-Blake.jpeg`
- `George Frederic Watts - The Minotaur - Google Art Project.jpg`
- `Medusa by Carvaggio.jpg`

Successful thumbnail URLs are cached for seven days. Failed lookups are
cached for 15 minutes. Other images are not processed by this allowlist; when
thumbnail lookup fails or does not apply, archive cards use the original image
URL when available, with a visual fallback if that image also fails. Entry
records retain their source image URL.

## Project structure

| Path | Purpose |
| --- | --- |
| `app/Actions/Fortify/` | Registration, password, and profile actions |
| `app/Http/Controllers/` | Archive and collection request handling |
| `app/Models/` | User and favorite Eloquent models |
| `app/Services/` | Wikidata and Wikimedia requests, normalization, caching, and fallbacks |
| `app/Jobs/` | Background category refresh job |
| `database/migrations/` | Database schema |
| `database/seeders/` | Database seeder and curated mythology data |
| `resources/js/pages/` | React/Inertia pages |
| `resources/js/components/` | Shared React components |
| `resources/js/types/` | Frontend TypeScript types |
| `routes/web.php` | Archive, entry, authentication-view, and collection routes |
| `tests/Feature/` and `tests/Unit/` | Automated feature and unit tests |

## Team contributions

| Team member | Role and responsibilities |
| --- | --- |
| BISO | Project Lead and QA Lead |
| CUBILLAS | Technical Lead - Backend |
| ESTREMOS | Technical Lead - Frontend |
| DUMANON | Documentation and Styling Lead |

## Troubleshooting

- **Wrong PHP version:** Check `Get-Command php`, `php -v`, and
  `composer --version`. Ensure Composer and build tools use PHP 8.4.1 or
  later.
- **SQLite database file missing:** Create `database/database.sqlite` if it
  does not exist, then run `php artisan migrate`. Run migrations if tables are
  missing.
- **PostgreSQL connection error:** Confirm the local database exists,
  PostgreSQL is running, `.env` has the correct local settings, and verify
  `pdo_pgsql` with `php -m | Select-String pdo_pgsql`.
- **Background refresh is not running:** Start `php artisan queue:work
  database` in a separate terminal and confirm the worker uses the current
  PHP installation.
- **Frontend build cannot invoke Artisan:** Ensure PHP 8.4.1 or later is
  available on PATH; Wayfinder generates route types during the Vite build.
- **Wikidata is slow or unavailable:** Category pages continue using the last
  successful snapshot or the curated fallback while background refreshes
  fail. Check outbound HTTPS connectivity and ensure the database queue
  worker is running.
- **A thumbnail is missing:** Only the eight listed Commons files are
  optimized. Other entries use their original image URL where available; a
  card fallback is shown if no usable image loads.
- **Environment changes are not taking effect:** Confirm `.env` is in the
  project root and run `php artisan config:clear` in the local development
  environment.
