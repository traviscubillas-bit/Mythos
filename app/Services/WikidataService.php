<?php

namespace App\Services;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * @phpstan-type MythologyEntry array{
 *     id: string,
 *     name: string,
 *     description: string|null,
 *     image: string|null,
 *     category: string,
 *     culture: null,
 *     source_url: string
 * }
 */
class WikidataService
{
    private const ENDPOINT = 'https://query.wikidata.org/sparql';

    private const CACHE_TTL = 86400;

    private const REQUEST_TIMEOUT = 20;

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

        $cacheKey = "wikidata.entries.{$category}";

        $cachedEntries = Cache::get($cacheKey);

        if (is_array($cachedEntries) && $cachedEntries !== []) {
            /** @var array<int, MythologyEntry> $cachedEntries */
            return $cachedEntries;
        }

        try {
            $query = $this->buildCategoryQuery($category);

            $response = $this->sendQuery($query);

            if (! $response->successful()) {
                return $this->getFallbackEntries($category);
            }

            $bindings = $response->json('results.bindings', []);

            if (! is_array($bindings)) {
                return $this->getFallbackEntries($category);
            }

            /** @var array<int, array<string, mixed>> $bindings */
            $entries = collect($bindings)
                ->map(fn (array $item) => $this->normalizeEntry($item, $category))
                ->filter(fn (?array $entry) => $entry !== null)
                ->unique('id')
                ->values()
                ->all();

            if ($entries === []) {
                return $this->getFallbackEntries($category);
            }

            /** @var array<int, MythologyEntry> $entries */
            Cache::put($cacheKey, $entries, self::CACHE_TTL);

            return $entries;
        } catch (Throwable $exception) {
            report($exception);

            return $this->getFallbackEntries($category);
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
                    ?item wdt:P31/wdt:P279* wd:Q178885.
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
                ?item wdt:P31/wdt:P279* wd:'.$categoryClass.'.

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
            ORDER BY RAND()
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
            $cachedEntries = Cache::get("wikidata.entries.{$category}");

            if (! is_array($cachedEntries)) {
                continue;
            }

            foreach ($cachedEntries as $entry) {
                $cachedEntry = $this->normalizeCachedEntry($entry, $wikidataId);

                if ($cachedEntry !== null) {
                    return $cachedEntry;
                }
            }
        }

        return null;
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
            $culture !== null ||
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
            'culture' => null,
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
