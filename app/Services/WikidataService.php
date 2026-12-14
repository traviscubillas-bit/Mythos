<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class WikidataService
{
    protected string $endpoint = 'https://query.wikidata.org/sparql';

    /**
     * Fetch mythology entries by category.
     *
     * @return list<array{
     *     id: string|null,
     *     name: string,
     *     description: string|null,
     *     image: string|null,
     *     category: string,
     *     culture: string|null,
     *     source_url: string|null
     * }>
     */
    public function getEntries(string $category): array
    {
        $queries = [
            'creatures' => '
                SELECT ?item ?itemLabel ?description ?image WHERE {
                    ?item wdt:P31/wdt:P279* wd:Q2239243.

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
                LIMIT 50
            ',

            'deities' => '
                SELECT ?item ?itemLabel ?description ?image WHERE {
                    ?item wdt:P31/wdt:P279* wd:Q178885.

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
                LIMIT 50
            ',

            'heroes' => '
                SELECT DISTINCT ?item ?itemLabel ?description ?image WHERE {
                    ?item wdt:P31/wdt:P279* wd:Q22988604.

                    ?item schema:description ?description.
                    FILTER(LANG(?description) = "en")
                    FILTER(
                        CONTAINS(LCASE(STR(?description)), "hero") ||
                        CONTAINS(LCASE(STR(?description)), "culture hero")
                    )

                    OPTIONAL {
                        ?item wdt:P18 ?image.
                    }

                    SERVICE wikibase:label {
                        bd:serviceParam wikibase:language "en".
                    }
                }
                LIMIT 50
            ',
        ];

        if (! isset($queries[$category])) {
            return [];
        }

        return Cache::remember(
            "wikidata.entries.{$category}",
            now()->addHours(24),
            function () use ($queries, $category) {
                $fallbackData = require database_path(
                    'seeders/data/mythology.php'
                );

                try {
                    $response = Http::withHeaders([
                        'Accept' => 'application/sparql-results+json',
                        'User-Agent' => 'Mythos/1.0 (Laravel mythology archive)',
                    ])->timeout(90)->get($this->endpoint, [
                        'query' => $queries[$category],
                    ]);

                    if (! $response->successful()) {
                        return $fallbackData[$category] ?? [];
                    }

                    $results = $response->json('results.bindings', []);

                    if (empty($results)) {
                        return $fallbackData[$category] ?? [];
                    }

                    $entries = array_map(function ($item) use ($category) {
                        $wikidataUrl = $item['item']['value'] ?? '';
                        preg_match('/Q\d+$/', $wikidataUrl, $matches);

                        $id = $matches[0] ?? null;

                        return [
                            'id' => $id,
                            'name' => $item['itemLabel']['value'] ?? 'Unknown',
                            'description' => $item['description']['value'] ?? null,
                            'image' => $item['image']['value'] ?? null,
                            'category' => $category,
                            'culture' => null,
                            'source_url' => $id
                                ? "https://www.wikidata.org/wiki/{$id}"
                                : null,
                        ];
                    }, $results);

                    // Remove duplicate entries using Wikidata IDs.
                    $uniqueEntries = [];

                    foreach ($entries as $entry) {
                        if (
                            $entry['id'] !== null &&
                            ! isset($uniqueEntries[$entry['id']])
                        ) {
                            $uniqueEntries[$entry['id']] = $entry;
                        }
                    }

                    return array_values($uniqueEntries);

                } catch (Throwable $exception) {
                    return $fallbackData[$category] ?? [];
                }
            }
        );
    }

    /**
     * Fetch a single mythology entry by Wikidata ID.
     *
     * @return array{
     *     id: string|null,
     *     name: string,
     *     description: string|null,
     *     image: string|null,
     *     category: string,
     *     culture: string|null,
     *     source_url: string|null
     * }|null
     */
    public function getEntry(string $wikidataId): ?array
    {
        foreach (['creatures', 'deities', 'heroes'] as $category) {
            $entries = $this->getEntries($category);

            foreach ($entries as $entry) {
                if ($entry['id'] === $wikidataId) {
                    return $entry;
                }
            }
        }

        return null;
    }
}
