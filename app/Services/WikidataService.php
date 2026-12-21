<?php

namespace App\Services;

use App\Jobs\RefreshMythologyCategory;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * @phpstan-type MythologyEntry array{
 *     id: string,
 *     name: string,
 *     description: string|null,
 *     image: string|null,
 *     category: string,
 *     culture: string|null,
 *     source_url: string
 * }
 */
class WikidataService
{
    private const ENDPOINT = 'https://query.wikidata.org/sparql';

    private const CACHE_TTL = 86400;

    private const LAST_KNOWN_GOOD_CACHE_TTL = 2592000;

    private const REFRESH_PENDING_TTL = 120;

    private const CONNECT_TIMEOUT = 3;

    private const REQUEST_TIMEOUT = 8;

    private const CATEGORY_CLASSES = [
        'creatures' => 'Q2239243',
        'deities' => 'Q178885',
        'heroes' => 'Q162244',
    ];

    /**
     * Retrieve entries for a mythology category.
     *
     * @return array<int, MythologyEntry>
     */
    public function getEntries(string $category): array
    {
        if (! array_key_exists($category, self::CATEGORY_CLASSES)) {
            return [];
        }

        $cacheKey = $this->categoryCacheKey($category);

        $cachedEntries = $this->normalizeCachedEntries(Cache::get($cacheKey), $category);

        if ($cachedEntries !== null) {
            $this->cacheLastKnownGoodEntries($category, $cachedEntries);

            return $cachedEntries;
        }

        $this->scheduleCategoryRefresh($category);

        return $this->getReliableFallbackEntries($category);
    }

    /**
     * Refresh a category cache without replacing reliable data with an invalid result.
     */
    public function refreshCategory(string $category): bool
    {
        try {
            if (! array_key_exists($category, self::CATEGORY_CLASSES)) {
                Log::warning('Wikidata category refresh requested for an unsupported category.', [
                    'category' => $category,
                ]);

                return false;
            }

            $query = $this->buildCategoryQuery($category);

            $response = $this->sendQuery($query);

            if (! $response->successful()) {
                Log::warning('Wikidata category refresh returned an unsuccessful HTTP response.', [
                    'category' => $category,
                    'status' => $response->status(),
                ]);

                return false;
            }

            $responseData = $response->json();
            $bindings = is_array($responseData) && is_array($responseData['results'] ?? null)
                ? ($responseData['results']['bindings'] ?? null)
                : null;

            if (! is_array($bindings) || ! array_is_list($bindings)) {
                Log::warning('Wikidata category refresh returned malformed SPARQL bindings.', [
                    'category' => $category,
                ]);

                return false;
            }

            if ($bindings === []) {
                Log::warning('Wikidata category refresh returned an empty result set.', [
                    'category' => $category,
                    'entry_count' => 0,
                ]);

                return false;
            }

            $entries = [];

            foreach ($bindings as $index => $item) {
                if (! is_array($item)) {
                    Log::warning('Wikidata category refresh contained a malformed binding.', [
                        'category' => $category,
                        'binding_index' => $index,
                    ]);

                    return false;
                }

                $entry = $this->normalizeEntry($item, $category);

                if ($entry === null) {
                    Log::warning('Wikidata category refresh contained an invalid entry binding.', [
                        'category' => $category,
                        'binding_index' => $index,
                    ]);

                    return false;
                }

                $entries[] = $entry;
            }

            $entries = collect($entries)
                ->unique('id')
                ->values()
                ->all();

            if ($entries === []) {
                Log::warning('Wikidata category refresh produced no valid entries.', [
                    'category' => $category,
                    'entry_count' => 0,
                ]);

                return false;
            }

            /** @var array<int, MythologyEntry> $entries */
            $cacheKey = $this->categoryCacheKey($category);
            Cache::put($cacheKey, $entries, self::CACHE_TTL);
            $this->cacheLastKnownGoodEntries($category, $entries);

            Log::info('Wikidata category refresh completed.', [
                'category' => $category,
                'entry_count' => count($entries),
            ]);

            return true;
        } catch (ConnectionException $exception) {
            Log::warning('Wikidata category refresh could not connect or timed out.', [
                'category' => $category,
                'exception_class' => $exception::class,
            ]);

            return false;
        } catch (Throwable $exception) {
            Log::error('Wikidata category refresh failed unexpectedly.', [
                'category' => $category,
                'exception_class' => $exception::class,
            ]);

            return false;
        } finally {
            Cache::forget($this->refreshPendingCacheKey($category));
        }
    }

    /**
     * Retrieve one Wikidata entry by its QID.
     *
     * @return MythologyEntry|null
     */
    public function getEntry(string $wikidataId): ?array
    {
        if (! preg_match('/^Q\d+$/', $wikidataId)) {
            return null;
        }

        $cacheKey = "wikidata.entry.{$wikidataId}";
        $cachedEntry = $this->normalizeCachedEntry(
            Cache::get($cacheKey),
            $wikidataId,
        );

        if ($cachedEntry !== null) {
            return $cachedEntry;
        }

        try {
            $query = '
                SELECT ?item ?itemLabel ?description ?image ?categoryType
                WHERE {
                    VALUES ?item { wd:'.$wikidataId.' }

                    VALUES (?categoryType) {
                        (wd:Q2239243)
                        (wd:Q178885)
                        (wd:Q162244)
                    }

                    ?item wdt:P31/wdt:P279* ?categoryType.

                    OPTIONAL {
                        ?item schema:description ?description.
                        FILTER(LANG(?description) = "en")
                    }

                    OPTIONAL {
                        ?item wdt:P18 ?image.
                    }

                    SERVICE wikibase:label {
                        bd:serviceParam wikibase:language "en".
                    }
                }
                LIMIT 1
            ';

            $response = $this->sendQuery($query);

            if (! $response->successful()) {
                return $this->findEntryFallback($wikidataId);
            }

            $binding = $response->json('results.bindings.0');

            if (! is_array($binding)) {
                return $this->findEntryFallback($wikidataId);
            }

            /** @var array<string, mixed> $binding */
            $categoryId = basename(
                $binding['categoryType']['value'] ?? ''
            );

            $category = match ($categoryId) {
                'Q2239243' => 'creatures',
                'Q178885' => 'deities',
                'Q162244' => 'heroes',
                default => null,
            };

            if ($category === null) {
                return $this->findEntryFallback($wikidataId);
            }

            $entry = $this->normalizeEntry($binding, $category);

            if ($entry === null || $entry['id'] !== $wikidataId) {
                return $this->findEntryFallback($wikidataId);
            }

            Cache::put($cacheKey, $entry, self::CACHE_TTL);

            return $entry;
        } catch (Throwable $exception) {
            report($exception);

            return $this->findEntryFallback($wikidataId);
        }
    }

    /**
     * Build the SPARQL query for a category.
     */
    private function buildCategoryQuery(string $category): string
    {
        $categoryClass = self::CATEGORY_CLASSES[$category];
        $categoryPattern = $category === 'creatures'
            ? '?item wdt:P31 wd:'.$categoryClass.'.'
            : '?item wdt:P31/wdt:P279* wd:'.$categoryClass.'.';

        $exclusions = match ($category) {
            'deities' => '
                FILTER NOT EXISTS {
                    ?item wdt:P31 ?directClass.

                    VALUES ?directClass {
                        wd:Q12661150
                        wd:Q3395121
                    }
                }
            ',

            'creatures' => '
                FILTER NOT EXISTS {
                    ?item wdt:P31 wd:Q178885.
                }
            ',

            'heroes' => '
                FILTER NOT EXISTS {
                    ?item wdt:P31 wd:Q5.
                }

                FILTER NOT EXISTS {
                    ?item wdt:P31/wdt:P279* wd:Q178885.
                }
            ',

            default => '',
        };

        return '
            SELECT DISTINCT ?item ?itemLabel ?description ?image
            WHERE {
                '.$categoryPattern.'

                '.$exclusions.'

                OPTIONAL {
                    ?item schema:description ?description.
                    FILTER(LANG(?description) = "en")
                }

                OPTIONAL {
                    ?item wdt:P18 ?image.
                }

                SERVICE wikibase:label {
                    bd:serviceParam wikibase:language "en".
                }

                FILTER(
                    !BOUND(?description) ||
                    !REGEX(
                        LCASE(STR(?description)),
                        "video game|anime|manga|comic book|television series|tv series|virtual youtuber|vtuber|ultraman|fakelore"
                    )
                )
            }
            LIMIT 50
        ';
    }

    /**
     * Send a SPARQL query to Wikidata.
     */
    private function sendQuery(string $query): Response
    {
        return Http::withHeaders([
            'Accept' => 'application/sparql-results+json',
            'User-Agent' => 'Mythos/1.0 (Laravel mythology archive)',
        ])
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::REQUEST_TIMEOUT)
            ->get(self::ENDPOINT, [
                'query' => $query,
            ]);
    }

    /**
     * Find a fallback entry in curated data, then cached category results.
     *
     * @return MythologyEntry|null
     */
    private function findEntryFallback(string $wikidataId): ?array
    {
        return $this->findFallbackEntry($wikidataId)
            ?? $this->findCachedEntry($wikidataId);
    }

    /**
     * Find an entry in the cached results for any mythology category.
     *
     * @return MythologyEntry|null
     */
    private function findCachedEntry(string $wikidataId): ?array
    {
        foreach (array_keys(self::CATEGORY_CLASSES) as $category) {
            foreach ([
                $this->categoryCacheKey($category),
                $this->lastKnownGoodCacheKey($category),
            ] as $cacheKey) {
                $cachedEntries = Cache::get($cacheKey);

                if (! is_array($cachedEntries)) {
                    continue;
                }

                foreach ($cachedEntries as $entry) {
                    $cachedEntry = $this->normalizeCachedEntry($entry, $wikidataId);

                    if ($cachedEntry !== null && $cachedEntry['category'] === $category) {
                        return $cachedEntry;
                    }
                }
            }
        }

        return null;
    }

    /**
     * @param  array<int, MythologyEntry>  $entries
     */
    private function cacheLastKnownGoodEntries(string $category, array $entries): void
    {
        Cache::put(
            $this->lastKnownGoodCacheKey($category),
            $entries,
            self::LAST_KNOWN_GOOD_CACHE_TTL,
        );
    }

    private function scheduleCategoryRefresh(string $category): void
    {
        $pendingKey = $this->refreshPendingCacheKey($category);

        if (! Cache::add($pendingKey, true, self::REFRESH_PENDING_TTL)) {
            return;
        }

        try {
            RefreshMythologyCategory::dispatch($category)->onConnection('database');
        } catch (Throwable $exception) {
            Cache::forget($pendingKey);
            report($exception);
        }
    }

    private function refreshPendingCacheKey(string $category): string
    {
        return "wikidata.entries.refresh-pending.{$category}";
    }

    /**
     * @return array<int, MythologyEntry>
     */
    private function getReliableFallbackEntries(string $category): array
    {
        $lastKnownGoodEntries = $this->normalizeCachedEntries(
            Cache::get($this->lastKnownGoodCacheKey($category)),
            $category,
        );

        return $lastKnownGoodEntries ?? $this->getFallbackEntries($category);
    }

    /**
     * @return array<int, MythologyEntry>|null
     */
    private function normalizeCachedEntries(mixed $entries, string $category): ?array
    {
        if (! is_array($entries) || $entries === []) {
            return null;
        }

        $normalizedEntries = [];

        foreach ($entries as $entry) {
            if (! is_array($entry) || ! is_string($entry['id'] ?? null)) {
                return null;
            }

            $normalizedEntry = $this->normalizeCachedEntry($entry, $entry['id']);

            if ($normalizedEntry === null || $normalizedEntry['category'] !== $category) {
                return null;
            }

            $normalizedEntries[] = $normalizedEntry;
        }

        return $normalizedEntries;
    }

    private function categoryCacheKey(string $category): string
    {
        return "wikidata.entries.{$category}";
    }

    private function lastKnownGoodCacheKey(string $category): string
    {
        return "wikidata.entries.last-good.{$category}";
    }

    /**
     * Validate the shape of an entry read from the cache.
     *
     * @return MythologyEntry|null
     */
    private function normalizeCachedEntry(mixed $entry, string $wikidataId): ?array
    {
        if (! is_array($entry)) {
            return null;
        }

        $id = $entry['id'] ?? null;
        $name = $entry['name'] ?? null;
        $description = $entry['description'] ?? null;
        $image = $entry['image'] ?? null;
        $category = $entry['category'] ?? null;
        $culture = $entry['culture'] ?? null;
        $sourceUrl = $entry['source_url'] ?? null;

        if (
            $id !== $wikidataId ||
            ! is_string($name) ||
            ($description !== null && ! is_string($description)) ||
            ($image !== null && ! is_string($image)) ||
            ! is_string($category) ||
            ! array_key_exists($category, self::CATEGORY_CLASSES) ||
            ($culture !== null && ! is_string($culture)) ||
            ! is_string($sourceUrl)
        ) {
            return null;
        }

        return [
            'id' => $wikidataId,
            'name' => $name,
            'description' => $description,
            'image' => $image,
            'category' => $category,
            'culture' => $culture,
            'source_url' => $sourceUrl,
        ];
    }

    /**
     * Convert a Wikidata result into the application's entry format.
     *
     * @param  array<string, mixed>  $item
     * @return MythologyEntry|null
     */
    private function normalizeEntry(array $item, string $category): ?array
    {
        $itemUrl = $item['item']['value'] ?? null;

        if (! is_string($itemUrl)) {
            return null;
        }

        $wikidataId = basename($itemUrl);

        if (! preg_match('/^Q\d+$/', $wikidataId)) {
            return null;
        }

        $name = $item['itemLabel']['value'] ?? null;

        if (! is_string($name)) {
            return null;
        }

        $name = trim($name);

        if ($name === '' || preg_match('/^Q\d+$/i', $name)) {
            return null;
        }

        $description = $item['description']['value'] ?? null;

        if (! is_string($description) || trim($description) === '') {
            $description = null;
        } else {
            $description = trim($description);
        }

        $image = $item['image']['value'] ?? null;

        if (
            ! is_string($image) ||
            ! filter_var($image, FILTER_VALIDATE_URL) ||
            ! in_array(parse_url($image, PHP_URL_SCHEME), ['http', 'https'], true)
        ) {
            $image = null;
        } else {
            $image = preg_replace('/^http:/i', 'https:', $image);
        }

        return [
            'id' => $wikidataId,
            'name' => $name,
            'description' => $description,
            'image' => $image,
            'category' => $category,
            'culture' => null,
            'source_url' => "https://www.wikidata.org/wiki/{$wikidataId}",
        ];
    }

    /**
     * Return curated fallback entries for a category.
     *
     * @return array<int, MythologyEntry>
     */
    private function getFallbackEntries(string $category): array
    {
        $fallbackData = require database_path('seeders/data/mythology.php');

        /** @var array<string, array<int, MythologyEntry>> $fallbackData */
        return $fallbackData[$category] ?? [];
    }

    /**
     * Find one entry in the curated fallback data.
     *
     * @return MythologyEntry|null
     */
    private function findFallbackEntry(string $wikidataId): ?array
    {
        $fallbackData = require database_path('seeders/data/mythology.php');

        /** @var array<string, array<int, MythologyEntry>> $fallbackData */
        foreach ($fallbackData as $entries) {
            foreach ($entries as $entry) {
                if ($entry['id'] === $wikidataId) {
                    return $entry;
                }
            }
        }

        return null;
    }
}
