<?php

namespace Tests\Feature;

use App\Jobs\RefreshMythologyCategory;
use App\Services\WikidataService;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class WikidataServiceTest extends TestCase
{
    private function runCategoryRefresh(string $category): void
    {
        (new RefreshMythologyCategory($category))->handle(new WikidataService);
    }

    /**
     * @return array<int, array{id: string, name: string, description: string, image: null, category: string, culture: null, source_url: string}>
     */
    private function lastKnownGoodEntries(string $category, int $count = 11): array
    {
        $categoryOffset = match ($category) {
            'creatures' => 1,
            'deities' => 2,
            'heroes' => 3,
            default => 0,
        };
        $entries = [];

        for ($index = 1; $index <= $count; $index++) {
            $id = 'Q'.(90000000 + $categoryOffset * 100 + $index);
            $entries[] = [
                'id' => $id,
                'name' => 'Cached '.ucfirst($category).' '.$index,
                'description' => 'A last-known-good test entry.',
                'image' => null,
                'category' => $category,
                'culture' => null,
                'source_url' => "https://www.wikidata.org/wiki/{$id}",
            ];
        }

        return $entries;
    }

    private function fakeCategoryFailure(string $failureMode): void
    {
        $response = match ($failureMode) {
            'timeout' => Http::failedConnection('The test simulates a timeout.'),
            'unsuccessful' => Http::response([], 503),
            'empty' => Http::response([
                'results' => ['bindings' => []],
            ]),
            'malformed' => Http::response([
                'results' => ['bindings' => 'not-an-array'],
            ]),
            default => throw new \InvalidArgumentException("Unknown failure mode [{$failureMode}]."),
        };

        Http::fake([
            'query.wikidata.org/*' => $response,
        ]);
    }

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        Queue::fake();
    }

    public function test_it_preserves_last_known_good_entries_for_all_categories_and_failure_modes(): void
    {
        foreach (['creatures', 'deities', 'heroes'] as $category) {
            foreach (['timeout', 'unsuccessful', 'empty', 'malformed'] as $failureMode) {
                $entries = $this->lastKnownGoodEntries($category);
                $freshCacheKey = "wikidata.entries.{$category}";
                $lastKnownGoodCacheKey = "wikidata.entries.last-good.{$category}";

                Cache::forget($freshCacheKey);
                Cache::put($lastKnownGoodCacheKey, $entries, 30 * 24 * 60 * 60);
                $this->fakeCategoryFailure($failureMode);

                $this->assertSame(
                    $entries,
                    (new WikidataService)->getEntries($category),
                    "{$category} should retain its last-known-good entries after a {$failureMode} response.",
                );
                $this->runCategoryRefresh($category);

                $this->assertSame($entries, Cache::get($lastKnownGoodCacheKey));
                $this->assertFalse(Cache::has($freshCacheKey));
                $this->assertFalse(Cache::has("wikidata.entries.refresh-pending.{$category}"));
            }
        }
    }

    public function test_it_uses_curated_entries_for_every_category_when_no_last_known_good_data_exists(): void
    {
        $curatedEntries = require database_path('seeders/data/mythology.php');

        foreach (['creatures', 'deities', 'heroes'] as $category) {
            foreach (['timeout', 'unsuccessful', 'empty', 'malformed'] as $failureMode) {
                Cache::flush();
                $this->fakeCategoryFailure($failureMode);

                $this->assertSame(
                    $curatedEntries[$category],
                    (new WikidataService)->getEntries($category),
                    "{$category} should use only curated entries when no cached snapshot exists.",
                );
                $this->runCategoryRefresh($category);

                $this->assertFalse(Cache::has("wikidata.entries.{$category}"));
                $this->assertFalse(Cache::has("wikidata.entries.last-good.{$category}"));
                $this->assertFalse(Cache::has("wikidata.entries.refresh-pending.{$category}"));
            }
        }
    }

    public function test_creature_archive_uses_only_curated_entries_during_a_cold_cache_outage(): void
    {
        $wikidataRequestCount = 0;

        Http::fake([
            'query.wikidata.org/*' => function (ClientRequest $request, array $options) use (&$wikidataRequestCount) {
                $wikidataRequestCount++;

                return Http::failedConnection('The test simulates a timeout.');
            },
            '*' => Http::response([]),
        ]);

        $response = $this->get('/creatures');

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('creatures/index')
                ->has('entries.data', 3)
                ->where('entries.data.0.id', 'Q83496')
                ->where('entries.data.0.name', 'Cerberus')
                ->where('entries.data.0.source_url', 'https://www.wikidata.org/wiki/Q83496')
                ->where('entries.data.1.id', 'Q187659')
                ->where('entries.data.1.name', 'Minotaur')
                ->where('entries.data.1.source_url', 'https://www.wikidata.org/wiki/Q187659')
                ->where('entries.data.2.id', 'Q165038')
                ->where('entries.data.2.name', 'Medusa')
                ->where('entries.data.2.source_url', 'https://www.wikidata.org/wiki/Q165038')
                ->where('entries.meta.current_page', 1)
                ->where('entries.meta.last_page', 1)
                ->where('entries.meta.total', 3)
                ->where('entries.links.next', null)
            );

        $this->assertFalse(Cache::has('wikidata.entries.creatures'));
        $this->assertFalse(Cache::has('wikidata.entries.last-good.creatures'));
        $this->assertSame(0, $wikidataRequestCount);
        $this->assertTrue(Cache::has('wikidata.entries.refresh-pending.creatures'));
        Queue::assertPushed(RefreshMythologyCategory::class, fn (RefreshMythologyCategory $job): bool => $job->category === 'creatures'
            && $job->connection === 'database');
    }

    public function test_archive_returns_last_known_good_entries_and_queues_one_database_refresh(): void
    {
        $entries = $this->lastKnownGoodEntries('creatures');
        Cache::put('wikidata.entries.last-good.creatures', $entries, 30 * 24 * 60 * 60);
        $wikidataRequestCount = 0;

        Http::fake([
            'query.wikidata.org/*' => function (ClientRequest $request, array $options) use (&$wikidataRequestCount) {
                $wikidataRequestCount++;

                return Http::response([
                    'results' => [
                        'bindings' => [
                            [
                                'item' => [
                                    'value' => 'http://www.wikidata.org/entity/Q987654321',
                                ],
                                'itemLabel' => [
                                    'value' => 'Refreshed Legend',
                                ],
                            ],
                        ],
                    ],
                ]);
            },
            '*' => Http::response([]),
        ]);

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('entries.data.0.id', $entries[0]['id'])
                ->where('entries.data.0.name', $entries[0]['name'])
                ->where('entries.meta.total', count($entries))
            );

        $this->assertSame(0, $wikidataRequestCount);
        Queue::assertPushedTimes(RefreshMythologyCategory::class, 1);

        $this->get('/creatures')->assertOk();

        $this->assertSame(0, $wikidataRequestCount);
        Queue::assertPushedTimes(RefreshMythologyCategory::class, 1);
        Queue::assertPushed(RefreshMythologyCategory::class, fn (RefreshMythologyCategory $job): bool => $job->category === 'creatures'
            && $job->connection === 'database');

        $this->runCategoryRefresh('creatures');

        $this->assertSame(1, $wikidataRequestCount);
        $this->assertSame('Refreshed Legend', Cache::get('wikidata.entries.creatures')[0]['name']);
        $this->assertSame(Cache::get('wikidata.entries.creatures'), Cache::get('wikidata.entries.last-good.creatures'));
        $this->assertFalse(Cache::has('wikidata.entries.refresh-pending.creatures'));
    }

    public function test_archives_render_and_paginate_from_last_known_good_data_during_wikidata_outages(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        foreach (['creatures', 'deities', 'heroes'] as $category) {
            Cache::put(
                "wikidata.entries.last-good.{$category}",
                $this->lastKnownGoodEntries($category),
                30 * 24 * 60 * 60,
            );

            $this->get("/{$category}")
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->component("{$category}/index")
                    ->has('entries.data', 9)
                    ->where('entries.meta.current_page', 1)
                    ->where('entries.meta.last_page', 2)
                    ->where('entries.meta.total', 11)
                    ->where('entries.data.0.category', $category)
                );

            $this->get("/{$category}?page=2")
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->has('entries.data', 2)
                    ->where('entries.meta.current_page', 2)
                    ->where('entries.meta.last_page', 2)
                    ->where('entries.meta.total', 11)
                    ->where('entries.data.0.category', $category)
                );
        }
    }

    public function test_individual_entry_lookup_uses_the_last_known_good_category_snapshot(): void
    {
        $entries = $this->lastKnownGoodEntries('creatures');
        Cache::put('wikidata.entries.last-good.creatures', $entries, 30 * 24 * 60 * 60);
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $entry = (new WikidataService)->getEntry($entries[0]['id']);

        $this->assertSame($entries[0], $entry);
    }

    public function test_it_returns_fallback_data_when_wikidata_request_fails(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $service = new WikidataService;

        $entries = $service->getEntries('creatures');
        $this->runCategoryRefresh('creatures');

        $this->assertNotEmpty($entries);
        $this->assertEquals('creatures', $entries[0]['category']);
    }

    public function test_it_returns_fallback_data_when_wikidata_returns_no_results(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => ['bindings' => []],
            ]),
        ]);

        $service = new WikidataService;

        $entries = $service->getEntries('deities');
        $this->runCategoryRefresh('deities');

        $this->assertNotEmpty($entries);
        $this->assertEquals('deities', $entries[0]['category']);
    }

    public function test_it_returns_empty_array_for_invalid_category(): void
    {
        $service = new WikidataService;

        $this->assertSame([], $service->getEntries('invalid'));
    }

    public function test_it_removes_duplicate_wikidata_entries(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q123',
                            ],
                            'itemLabel' => [
                                'value' => 'Test Creature',
                            ],
                        ],
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q123',
                            ],
                            'itemLabel' => [
                                'value' => 'Test Creature',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $service->getEntries('creatures');
        $this->runCategoryRefresh('creatures');
        $entries = Cache::get('wikidata.entries.creatures');

        $this->assertCount(1, $entries);
        $this->assertSame('Q123', $entries[0]['id']);
    }

    public function test_it_returns_a_single_entry_by_wikidata_id(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q37122',
                            ],
                            'itemLabel' => [
                                'value' => 'Zeus',
                            ],
                            'description' => [
                                'value' => 'Greek god of the sky',
                            ],
                            'categoryType' => [
                                'value' => 'http://www.wikidata.org/entity/Q178885',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $entry = $service->getEntry('Q37122');

        $this->assertNotNull($entry);
        $this->assertSame('Q37122', $entry['id']);
        $this->assertSame('Zeus', $entry['name']);
        $this->assertSame('Greek god of the sky', $entry['description']);
        $this->assertSame('deities', $entry['category']);
        $this->assertSame($entry, $service->getEntry('Q37122'));
        $this->assertSame($entry, Cache::get('wikidata.entry.Q37122'));

        Http::assertSent(function ($request) {
            return str_contains(
                $request['query'],
                'VALUES ?item { wd:Q37122 }'
            );
        });
        Http::assertSentCount(1);
    }

    public function test_it_returns_cached_category_data_when_an_individual_lookup_fails(): void
    {
        $cachedEntry = [
            'id' => 'Q987654321',
            'name' => 'Cached Legend',
            'description' => 'A legend from cached category results.',
            'image' => null,
            'category' => 'creatures',
            'culture' => null,
            'source_url' => 'https://www.wikidata.org/wiki/Q987654321',
        ];

        Cache::put('wikidata.entries.creatures', [$cachedEntry], 86400);
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $entry = (new WikidataService)->getEntry('Q987654321');

        $this->assertSame($cachedEntry, $entry);
        $this->assertFalse(Cache::has('wikidata.entry.Q987654321'));
        Http::assertSentCount(1);
    }

    public function test_it_uses_cached_category_data_when_wikidata_has_no_usable_result(): void
    {
        $cachedEntry = [
            'id' => 'Q987654321',
            'name' => 'Cached Legend',
            'description' => 'A legend from cached category results.',
            'image' => null,
            'category' => 'creatures',
            'culture' => null,
            'source_url' => 'https://www.wikidata.org/wiki/Q987654321',
        ];

        Cache::put('wikidata.entries.creatures', [$cachedEntry], 86400);
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [],
                ],
            ]),
        ]);

        $entry = (new WikidataService)->getEntry('Q987654321');

        $this->assertSame($cachedEntry, $entry);
        $this->assertFalse(Cache::has('wikidata.entry.Q987654321'));
        Http::assertSentCount(1);
    }

    public function test_it_returns_curated_entry_when_wikidata_is_unavailable(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $entry = (new WikidataService)->getEntry('Q83496');

        $this->assertNotNull($entry);
        $this->assertSame('Q83496', $entry['id']);
        $this->assertSame('Cerberus', $entry['name']);
        $this->assertFalse(Cache::has('wikidata.entry.Q83496'));
    }

    public function test_it_caches_category_results_after_a_successful_request(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q987654321',
                            ],
                            'itemLabel' => [
                                'value' => 'Cached Legend',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $entries = $service->getEntries('creatures');
        $curatedEntries = require database_path('seeders/data/mythology.php');

        $this->assertSame(
            $curatedEntries['creatures'],
            $entries,
        );
        Http::assertNothingSent();
        Queue::assertPushed(RefreshMythologyCategory::class, fn (RefreshMythologyCategory $job): bool => $job->category === 'creatures'
            && $job->connection === 'database');

        $this->runCategoryRefresh('creatures');

        $entries = Cache::get('wikidata.entries.creatures');

        $this->assertSame($entries, $service->getEntries('creatures'));
        $this->assertSame($entries, Cache::get('wikidata.entries.creatures'));
        $this->assertSame($entries, Cache::get('wikidata.entries.last-good.creatures'));
        $this->assertFalse(Cache::has('wikidata.entries.refresh-pending.creatures'));
        Http::assertSentCount(1);
    }

    public function test_failed_queued_refresh_preserves_last_known_good_entries_and_releases_guard(): void
    {
        $entries = $this->lastKnownGoodEntries('creatures');
        Cache::put('wikidata.entries.last-good.creatures', $entries, 30 * 24 * 60 * 60);

        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => ['bindings' => []],
            ]),
        ]);

        $this->assertSame($entries, (new WikidataService)->getEntries('creatures'));
        Http::assertNothingSent();
        Queue::assertPushed(RefreshMythologyCategory::class, fn (RefreshMythologyCategory $job): bool => $job->category === 'creatures');

        $this->runCategoryRefresh('creatures');

        Http::assertSentCount(1);
        $this->assertSame($entries, Cache::get('wikidata.entries.last-good.creatures'));
        $this->assertFalse(Cache::has('wikidata.entries.creatures'));
        $this->assertFalse(Cache::has('wikidata.entries.refresh-pending.creatures'));
    }

    public function test_it_normalizes_http_image_urls_to_https(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q83496',
                            ],
                            'itemLabel' => [
                                'value' => 'Cerberus',
                            ],
                            'description' => [
                                'value' => 'Three-headed dog in Greek mythology',
                            ],
                            'image' => [
                                'value' => 'http://commons.wikimedia.org/wiki/Special:FilePath/Cerberus-Blake.jpeg',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $service->getEntries('creatures');
        $this->runCategoryRefresh('creatures');
        $entries = Cache::get('wikidata.entries.creatures');

        $cerberus = collect($entries)->firstWhere('id', 'Q83496');

        $this->assertNotNull($cerberus);
        $this->assertSame(
            'https://commons.wikimedia.org/wiki/Special:FilePath/Cerberus-Blake.jpeg',
            $cerberus['image']
        );
    }

    public function test_it_rejects_invalid_image_urls(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [
                        [
                            'item' => [
                                'value' => 'http://www.wikidata.org/entity/Q123',
                            ],
                            'itemLabel' => [
                                'value' => 'Test Creature',
                            ],
                            'image' => [
                                'value' => 'javascript:alert(1)',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $service->getEntries('creatures');
        $this->runCategoryRefresh('creatures');
        $entries = Cache::get('wikidata.entries.creatures');

        $this->assertSame(
            null,
            $entries[0]['image']
        );
    }

    public function test_it_returns_null_for_an_invalid_wikidata_id(): void
    {
        Http::fake();

        $service = new WikidataService;

        $this->assertNull($service->getEntry('invalid'));
        Http::assertNothingSent();
    }

    public function test_it_returns_null_when_wikidata_entry_does_not_exist(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [],
                ],
            ]),
        ]);

        $service = new WikidataService;

        $entry = $service->getEntry('Q999999999');

        $this->assertNull($entry);
        $this->assertFalse(Cache::has('wikidata.entry.Q999999999'));
    }

    public function test_it_returns_null_for_unknown_entry_when_wikidata_is_unavailable(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $entry = (new WikidataService)->getEntry('Q9999999999999999');

        $this->assertNull($entry);
        $this->assertFalse(Cache::has('wikidata.entry.Q9999999999999999'));
        Http::assertSentCount(1);
    }
}
