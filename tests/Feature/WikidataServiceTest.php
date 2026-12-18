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

        Http::assertSent(function ($request) {
            return str_contains(
                $request['query'],
                'VALUES ?item { wd:Q37122 }'
            );
        });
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
        $service = new WikidataService;

        $this->assertNull($service->getEntry('invalid'));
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
    }
}
