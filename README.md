# Mythos

Our team built Mythos to help people explore legendary Creatures, Deities, and
Heroes. It uses public information from Wikidata and uses a small set
of curated entries when Wikidata is unavailable. Registered users can save
entries in a private collection and add personal notes.

Repository: [traviscubillas-bit/Mythos](https://github.com/traviscubillas-bit/Mythos)

## Features

- Browse the Creatures, Deities, and Heroes archives.
- Search available entries by name, culture, or description.
- Open an entry to read its details and visit its Wikidata source.
- Register, sign in, and sign out through Laravel Fortify.
- Save entries to a private collection.
- Edit notes of up to 5,000 characters or remove saved entries.
- Each user can only access their own saved entries and notes.
- Continue browsing cached, last-known-good, or curated data when Wikidata is
  unavailable.
- Show smaller archive-card thumbnails for selected Wikimedia Commons images.

## Technology stack

These versions come from the project's Composer and npm lockfiles.

| Area                    | Technology                                                      |
| ----------------------- | --------------------------------------------------------------- |
| Backend                 | PHP `^8.4.1`; Laravel Framework 13.46.0                         |
| Authentication          | Laravel Fortify 1.45.0                                          |
| Server-side SPA adapter | Inertia Laravel 3.8.0                                           |
| Frontend                | React 19.3.1; Inertia React 3.11.0; TypeScript 5.9.3            |
| CSS and build           | Tailwind CSS 4.3.5; Vite Plus 1.8.0                             |
| Route generation        | Laravel Wayfinder 0.1.23                                        |
| Database                | SQLite by default; PostgreSQL is configured as an alternative   |
| Tests and analysis      | Pest 5.4.0; Laravel Pint 1.32.3; Larastan 3.16.0; PHPStan 2.4.0 |

The Composer constraint `^8.4.1` means PHP 8.4.1 or later in the 8.x series.
Vite Plus supports Node.js `^22.18.0`, `^24.11.0`, or `>=26.0.0`. The project
uses npm with the committed `package-lock.json`; the package files do not set
a separate minimum npm version.

## Prerequisites

To run Mythos locally, you will need:

- PHP 8.4.1 or later and Composer.
- Node.js matching one of the Vite Plus versions above, plus npm.
- PHP PDO SQLite for the default database.
- PostgreSQL and PHP `pdo_pgsql` only if you plan to use PostgreSQL.
- Git.
- An outbound HTTPS connection to Wikidata and Wikimedia Commons for live
  data and thumbnail requests.

In PowerShell, check which PHP executable is on PATH and confirm its version:

```powershell
Get-Command php
php -v
composer --version
node --version
npm.cmd --version
```

Composer or a build tool can use a different PHP executable if its PATH is
configured differently. Make sure your PHP commands use a compatible
installation.

## Installation and setup

In PowerShell, clone the repository, move into the project folder, and install
the versions recorded in the lockfiles:

```powershell
git clone https://github.com/traviscubillas-bit/Mythos.git
Set-Location .\Mythos
composer install
npm.cmd ci
```

If you do not already have a local `.env`, copy the example. It is set up to
use SQLite. Create the SQLite file if it is not already there:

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

Your `.env` file is for local settings only. Do not commit it or put
production credentials in it.

### Using PostgreSQL instead of SQLite

You can use PostgreSQL instead of SQLite; it is configured in
`config/database.php`. First, create a local database and check that PHP's
PostgreSQL extension is enabled:

```powershell
php -m | Select-String pdo_pgsql
```

You only need this check for PostgreSQL. If it returns no result, enable
PHP's `pdo_pgsql` extension. Then add these settings to your local `.env`,
using your own local values for `DB_USERNAME` and `DB_PASSWORD`. Do not add
credentials to this README.

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mythos
```

Once the database settings are in place, run the migrations:

```powershell
php artisan migrate
```

Do not use real credentials in documentation or commit `.env`.

## Running the application

Start the app from the repository root. Run each command in its own
PowerShell terminal:

```powershell
php artisan serve
```

```powershell
npm.cmd run dev
```

Wikidata category refreshes run in the background on Laravel's database
queue. Open a third terminal and start the queue worker:

```powershell
php artisan queue:work database
```

If the worker is not running, refresh jobs will stay in the queue. Workers do
not reload code while they are running. After changing application code,
signal them to restart; if no process supervisor manages the worker, start it
again:

```powershell
php artisan queue:restart
```

Open the address printed by `php artisan serve` (usually
`http://127.0.0.1:8000`). Stop the development server, frontend process, and
queue worker with `Ctrl+C`.

To build production frontend assets:

```powershell
npm.cmd run build
```

The build calls Laravel Wayfinder through PHP, so make sure the PHP
executable on PATH meets the project requirement. For an HTTPS deployment,
set `APP_DEBUG=false` and `SESSION_SECURE_COOKIE=true` in the deployment
environment. The session configuration reads this secure-cookie setting.

## Database and seed data

Mythos uses SQLite by default, with the database at
`database/database.sqlite` unless `DB_DATABASE` points elsewhere.
PostgreSQL is also configured. Migrations create the users, sessions,
password-reset tokens, cache, queue, and favorites tables. The favorites
table links to `users` with a cascading foreign key and prevents duplicate
entries for the same `(user_id, wikidata_id)`. User email addresses must also
be unique.

To apply migrations without resetting existing data, run:

```powershell
php artisan migrate
```

Seeding is optional. `php artisan db:seed` runs `DatabaseSeeder` and creates a
factory-generated example user; it does not add mythology entries. The app
loads curated fallback entries from
`database/seeders/data/mythology.php` when needed. That file contains three
entries for each category.

Tests use the in-memory SQLite database configured in `phpunit.xml`, not your
development database.

## Testing and quality checks

Run these checks from the repository root. First, confirm that the PHP
version used by Composer and Artisan meets the project requirement:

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

- `php artisan test --compact` runs the Pest feature and unit tests.
- `composer run lint:check` checks PHP formatting with Laravel Pint.
- `composer run types:check` runs the configured PHPStan check.
- `npm.cmd run check` runs the Vite Plus formatting and lint checks.
- `npm.cmd run types:check` checks TypeScript with `tsc --noEmit`.
- `npm.cmd run build` builds the production frontend assets.

## Wikidata integration and fallback behavior

`app/Services/WikidataService.php` gets data from the Wikidata Query Service
at `https://query.wikidata.org/sparql`. It has queries for Creatures, Deities,
and Heroes, with a limit of 50 entries per category. The queries request
English labels and descriptions, and include images when they are available.

For Creatures, the query only matches **direct instances** of the
mythical-creature class `Q2239243`; it does not search through subclasses.
As a result, some creatures may not appear. This is a known limit, and Mythos
does not claim to include every creature in Wikidata. The Deities and Heroes
queries use their configured category classes and subclass patterns.

Category requests have a 3-second connection timeout and an 8-second total
timeout. When category data is missing or expired, the archive uses the most
recent successful snapshot or the curated fallback and queues a refresh in
the background. The page request does not wait for the category refresh. Keep
the queue worker running to process those jobs.

Successful category responses and individual entry lookups stay in the cache
for 24 hours. Successful category responses are also kept as last-known-good
snapshots for 30 days. A failed, empty, or malformed response does not replace
valid cached data. If there is no usable snapshot, the archive falls back to
the curated records in `database/seeders/data/mythology.php`. There are only
three curated entries per category, so the archive may show fewer than nine
entries if Wikidata has not been successfully loaded yet.

Search runs across the available category entries before pagination. Every
space-separated term must match text in the combined name, culture, and
description fields. Matching ignores letter case and accents, and only covers
entries from the current Wikidata response or fallback dataset.
Each archive page shows nine entries. If a requested page is out of range,
the app redirects to the last valid page and keeps the other query parameters.

For an individual entry, the app first checks the 24-hour entry cache. If the
entry is not cached, it may request it from Wikidata during the page request.
If that lookup fails, the app checks the curated records and cached category
data for the requested ID. If it cannot find the ID in any of these sources,
the detail page returns not found. Entry IDs must follow Wikidata's `Q`
followed by digits format.

## Wikimedia Commons thumbnails

`app/Services/WikimediaThumbnailService.php` uses the Wikimedia Commons API
(`https://commons.wikimedia.org/w/api.php`) to request thumbnails. It batches
matching image files on the current archive page and asks for 480-pixel-wide
versions. Since lookups happen while the archive is loading, a cache miss can
add time to the request.

Thumbnail optimization is limited to these eight allowlisted filenames:

- `Phorkys Mosaic Bardo.jpg`
- `A woman makes a cursing ritual ceremony.jpg`
- `The Wolves Pursuing Sol and Mani.jpg`
- `Tyr-brakteaten från Naglum, Trollhättan (SHM 1164) tecknad.jpg`
- `Asmodaeus.png`
- `Cerberus-Blake.jpeg`
- `George Frederic Watts - The Minotaur - Google Art Project.jpg`
- `Medusa by Carvaggio.jpg`

Successful thumbnail URLs are cached for seven days, and failed lookups for
15 minutes. The service only processes files on this allowlist. For other
images, or if a lookup fails, archive cards use the original image URL when
available. If that image also fails to load, the card shows a visual fallback.
Entry records keep their original image URL.

## Project structure

| Path                               | Purpose                                                               |
| ---------------------------------- | --------------------------------------------------------------------- |
| `app/Actions/Fortify/`             | Fortify actions for registration, passwords, and profiles             |
| `app/Http/Controllers/`            | Handles archive and collection requests                               |
| `app/Models/`                      | User and favorite models                                              |
| `app/Services/`                    | Wikidata and Wikimedia requests, data cleanup, caching, and fallbacks |
| `app/Jobs/`                        | Refreshes category data in the background                             |
| `database/migrations/`             | Defines the database tables and constraints                           |
| `database/seeders/`                | Database seeder and curated mythology data                            |
| `resources/js/pages/`              | React and Inertia pages                                               |
| `resources/js/components/`         | Shared React components                                               |
| `resources/js/types/`              | TypeScript types used by the frontend                                 |
| `routes/web.php`                   | Archive, entry, authentication-view, and collection routes            |
| `tests/Feature/` and `tests/Unit/` | Feature and unit tests                                                |

## Team contributions

| Team member | Role and responsibilities      |
| ----------- | ------------------------------ |
| BISO        | Project Lead and QA Lead       |
| CUBILLAS    | Technical Lead - Backend       |
| ESTREMOS    | Technical Lead - Frontend      |
| DUMANON     | Documentation and Styling Lead |

## Troubleshooting

- **Wrong PHP version:** Run `Get-Command php`, `php -v`, and
  `composer --version` to check which PHP installation is in use. Composer
  and build tools need PHP 8.4.1 or later.
- **SQLite database file missing:** Create `database/database.sqlite` if
  needed, then run `php artisan migrate`. Run migrations if expected tables
  are missing.
- **PostgreSQL connection error:** Check that PostgreSQL is running, the
  local database exists, and `.env` has the right local settings. You can
  check the PHP extension with `php -m | Select-String pdo_pgsql`.
- **Background refresh is not running:** Start
  `php artisan queue:work database` in another terminal. Check that the
  worker uses the PHP installation you expect.
- **Frontend build cannot invoke Artisan:** Check that PHP 8.4.1 or later is
  on PATH. Wayfinder generates route types during the Vite build.
- **Wikidata is slow or unavailable:** The archive uses the last successful
  snapshot or curated fallback while refreshes fail. Check your outbound
  HTTPS connection and make sure the database queue worker is running.
- **A thumbnail is missing:** Only the eight Commons files listed above are
  optimized. Other entries use their original image URL when available; the
  card shows a fallback if no image loads.
- **Environment changes are not taking effect:** Make sure `.env` is in the
  project root, then run `php artisan config:clear` in your local
  development environment.
