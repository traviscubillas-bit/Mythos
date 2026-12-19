<?php

namespace Tests\Feature;

use App\Services\WikidataService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WikidataServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
    }

    public function test_it_returns_fallback_data_when_wikidata_request_fails(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
        ]);

        $service = new WikidataService;

        $entries = $service->getEntries('creatures');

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

        $entries = $service->getEntries('creatures');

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

        $this->assertSame($entries, $service->getEntries('creatures'));
        $this->assertSame($entries, Cache::get('wikidata.entries.creatures'));
        Http::assertSentCount(1);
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

        $entries = $service->getEntries('creatures');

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

        $entries = $service->getEntries('creatures');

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
