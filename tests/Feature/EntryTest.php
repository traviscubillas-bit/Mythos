<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\WikidataService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\Client\Response as ClientResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class EntryTest extends TestCase
{
    use RefreshDatabase;

    private function mockArchiveEntries(int $count = 11): void
    {
        $entries = [];

        for ($index = 1; $index <= $count; $index++) {
            $category = 'creatures';
            $entries[] = [
                'id' => "Q{$index}",
                'name' => $index === 1 ? 'Hérmes' : "Creature {$index}",
                'description' => 'A test mythology entry.',
                'image' => null,
                'category' => $category,
                'culture' => $index <= 7 ? 'Greek' : 'Norse',
                'source_url' => "https://www.wikidata.org/wiki/Q{$index}",
            ];
        }

        $service = $this->createMock(WikidataService::class);
        $service->method('getEntries')
            ->willReturnCallback(fn (string $category): array => array_map(
                fn (array $entry) => [...$entry, 'category' => $category],
                $entries,
            ));

        $this->app->instance(WikidataService::class, $service);
    }

    /**
     * @param  array<int, array<string, mixed>>  $entries
     */
    private function mockArchiveEntriesWith(array $entries): void
    {
        $service = $this->createMock(WikidataService::class);
        $service->method('getEntries')
            ->willReturnCallback(fn (string $category): array => array_map(
                fn (array $entry): array => [...$entry, 'category' => $category],
                $entries,
            ));

        $this->app->instance(WikidataService::class, $service);
    }

    /**
     * @return array<int, array{id: string, name: string, description: string, image: string, category: string, culture: null, source_url: string}>
     */
    private function targetedThumbnailEntries(): array
    {
        $fileNames = [
            'Phorkys Mosaic Bardo.jpg',
            'A woman makes a cursing ritual ceremony.jpg',
            'The Wolves Pursuing Sol and Mani.jpg',
            'Tyr-brakteaten från Naglum, Trollhättan (SHM 1164) tecknad.jpg',
            'Asmodaeus.png',
        ];

        return array_map(
            static fn (string $fileName, int $index): array => [
                'id' => 'Q'.($index + 1),
                'name' => pathinfo($fileName, PATHINFO_FILENAME),
                'description' => 'A test mythology entry.',
                'image' => 'https://commons.wikimedia.org/wiki/Special:FilePath/'.rawurlencode($fileName),
                'category' => 'creatures',
                'culture' => null,
                'source_url' => 'https://www.wikidata.org/wiki/Q'.($index + 1),
            ],
            $fileNames,
            array_keys($fileNames),
        );
    }

    /**
     * @param  array<int, string>  $fileNames
     */
    private function forgetThumbnailCache(array $fileNames): void
    {
        foreach ($fileNames as $fileName) {
            Cache::forget('wikimedia.thumbnail.480.'.sha1($fileName));
        }
    }

    private function commonsApiRequestCount(): int
    {
        return Http::recorded(
            static fn (ClientRequest $request, ?ClientResponse $response): bool => str_starts_with(
                $request->url(),
                'https://commons.wikimedia.org/w/api.php',
            ),
        )->count();
    }

    public function test_archive_initial_page_and_pagination_metadata(): void
    {
        $this->mockArchiveEntries();

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('creatures/index')
                ->has('entries.data', 9)
                ->where('entries.meta.current_page', 1)
                ->where('entries.meta.last_page', 2)
                ->where('entries.meta.total', 11)
                ->where('entries.links.next', 'http://localhost:8000/creatures?page=2')
            );
    }

    public function test_archive_navigates_to_final_page_and_handles_last_page_links(): void
    {
        $this->mockArchiveEntries();

        $this->get('/creatures?page=2')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 2)
                ->where('entries.meta.current_page', 2)
                ->where('entries.meta.last_page', 2)
                ->where('entries.links.next', null)
                ->where('entries.links.prev', 'http://localhost:8000/creatures?page=1')
            );
    }

    public function test_archive_clamps_out_of_range_pages_to_the_last_page(): void
    {
        $this->mockArchiveEntries();

        $response = $this->get('/creatures?page=99');

        $response->assertRedirect('http://localhost:8000/creatures?page=2');

        $this->get($response->headers->get('Location'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 2)
                ->where('entries.meta.current_page', 2)
                ->where('entries.meta.last_page', 2)
                ->where('entries.links.next', null)
            );
    }

    public function test_archive_clamps_filtered_pages_and_preserves_search_in_links(): void
    {
        $this->mockArchiveEntries();

        $response = $this->get('/creatures?page=2&search=Greek');

        $response->assertRedirect('http://localhost:8000/creatures?page=1&search=Greek');

        $this->get($response->headers->get('Location'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 7)
                ->where('entries.meta.current_page', 1)
                ->where('entries.meta.last_page', 1)
                ->where('entries.meta.total', 7)
                ->where('entries.links.first', 'http://localhost:8000/creatures?search=Greek&page=1')
                ->where('search', 'Greek')
            );
    }

    public function test_archive_redirects_empty_search_pages_to_page_one_and_preserves_search(): void
    {
        $this->mockArchiveEntries();

        $response = $this->get('/creatures?page=2&search=no-such-entry');

        $response->assertRedirect('http://localhost:8000/creatures?page=1&search=no-such-entry');

        $this->get($response->headers->get('Location'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 0)
                ->where('entries.meta.current_page', 1)
                ->where('entries.meta.last_page', 1)
                ->where('entries.meta.total', 0)
                ->where('search', 'no-such-entry')
            );
    }

    public function test_archive_search_matches_accent_insensitively_and_handles_empty_results(): void
    {
        $this->mockArchiveEntries();

        $this->get('/creatures?search=Hermes')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 1)
                ->where('entries.data.0.name', 'Hérmes')
                ->where('entries.meta.total', 1)
                ->where('search', 'Hermes')
            );

        $this->get('/creatures?search=no-such-entry')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 0)
                ->where('entries.meta.current_page', 1)
                ->where('entries.meta.total', 0)
                ->where('entries.meta.last_page', 1)
            );
    }

    public function test_archive_categories_keep_their_category_and_routes_are_independent(): void
    {
        $this->mockArchiveEntries();

        foreach ([
            '/creatures' => 'creatures',
            '/deities' => 'deities',
            '/heroes' => 'heroes',
        ] as $route => $category) {
            $this->get($route)
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->component("{$category}/index")
                    ->where('entries.data.0.category', $category)
                );
        }
    }

    public function test_archive_resolves_targeted_commons_thumbnails_in_one_batch_and_keeps_originals(): void
    {
        $entries = $this->targetedThumbnailEntries();
        $fileNames = array_map(
            static fn (array $entry): string => rawurldecode(basename((string) parse_url($entry['image'], PHP_URL_PATH))),
            $entries,
        );
        $this->forgetThumbnailCache($fileNames);
        $this->mockArchiveEntriesWith($entries);

        $thumbnailUrls = [];
        $pages = [];

        foreach ($fileNames as $index => $fileName) {
            $thumbnailUrls[$fileName] = "https://thumb.wikimedia.org/wikipedia/commons/thumb/test/480px-{$index}.jpg";
        }

        foreach (array_reverse($fileNames) as $fileName) {
            $pages[] = [
                'title' => "File:{$fileName}",
                'imageinfo' => [
                    ['thumburl' => $thumbnailUrls[$fileName]],
                ],
            ];
        }

        Http::fake([
            'commons.wikimedia.org/w/api.php*' => Http::response([
                'query' => ['pages' => $pages],
            ]),
        ]);

        $response = $this->get('/creatures');

        $response
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 5)
                ->where('entries.data.0.thumbnail_url', $thumbnailUrls[$fileNames[0]])
                ->where('entries.data.0.image', $entries[0]['image'])
                ->where('entries.data.0.source_url', $entries[0]['source_url'])
                ->where('entries.data.1.thumbnail_url', $thumbnailUrls[$fileNames[1]])
                ->where('entries.data.2.thumbnail_url', $thumbnailUrls[$fileNames[2]])
                ->where('entries.data.3.thumbnail_url', $thumbnailUrls[$fileNames[3]])
                ->where('entries.data.4.thumbnail_url', $thumbnailUrls[$fileNames[4]])
            );

        $this->assertSame(1, $this->commonsApiRequestCount());
        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['iiurlwidth'] ?? null) === '480'
                && str_contains($query['titles'] ?? '', 'File:Phorkys Mosaic Bardo.jpg')
                && str_contains($query['titles'] ?? '', 'File:Asmodaeus.png');
        });
    }

    public function test_curated_creature_fallback_images_are_passed_to_the_archive_frontend(): void
    {
        $curatedEntries = require database_path('seeders/data/mythology.php');
        $entries = $curatedEntries['creatures'];
        $fileNames = [
            'Cerberus-Blake.jpeg',
            'George Frederic Watts - The Minotaur - Google Art Project.jpg',
            'Medusa by Carvaggio.jpg',
        ];
        $thumbnailUrls = [
            'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Cerberus-Blake.jpeg/500px-Cerberus-Blake.jpeg',
            'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/George_Frederic_Watts_-_The_Minotaur_-_Google_Art_Project.jpg/500px-George_Frederic_Watts_-_The_Minotaur_-_Google_Art_Project.jpg',
            'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Medusa_by_Carvaggio.jpg/500px-Medusa_by_Carvaggio.jpg',
        ];
        $pages = [];

        foreach ($entries as $index => $entry) {
            $this->assertSame(
                'https://commons.wikimedia.org/wiki/Special:FilePath/'.rawurlencode($fileNames[$index]),
                $entry['image'],
            );
            Cache::forget('wikimedia.thumbnail.480.'.sha1($fileNames[$index]));
            $pages[] = [
                'title' => "File:{$fileNames[$index]}",
                'imageinfo' => [
                    ['thumburl' => $thumbnailUrls[$index]],
                ],
            ];
        }

        Cache::forget('wikidata.entries.creatures');
        Cache::forget('wikidata.entries.last-good.creatures');

        Http::fake([
            'query.wikidata.org/*' => Http::response([], 503),
            'commons.wikimedia.org/w/api.php*' => Http::response([
                'query' => ['pages' => $pages],
            ]),
        ]);

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('entries.data', 3)
                ->where('entries.data.0.id', 'Q83496')
                ->where('entries.data.0.image', $entries[0]['image'])
                ->where('entries.data.0.thumbnail_url', $thumbnailUrls[0])
                ->where('entries.data.0.source_url', $entries[0]['source_url'])
                ->where('entries.data.1.id', 'Q187659')
                ->where('entries.data.1.image', $entries[1]['image'])
                ->where('entries.data.1.thumbnail_url', $thumbnailUrls[1])
                ->where('entries.data.1.source_url', $entries[1]['source_url'])
                ->where('entries.data.2.id', 'Q165038')
                ->where('entries.data.2.image', $entries[2]['image'])
                ->where('entries.data.2.thumbnail_url', $thumbnailUrls[2])
                ->where('entries.data.2.source_url', $entries[2]['source_url'])
            );

        $this->assertSame(1, $this->commonsApiRequestCount());
        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['iiurlwidth'] ?? null) === '480'
                && str_contains($query['titles'] ?? '', 'File:Cerberus-Blake.jpeg')
                && str_contains($query['titles'] ?? '', 'File:George Frederic Watts - The Minotaur - Google Art Project.jpg')
                && str_contains($query['titles'] ?? '', 'File:Medusa by Carvaggio.jpg');
        });
    }

    public function test_commons_thumbnail_urls_are_cached_between_archive_requests(): void
    {
        $entry = $this->targetedThumbnailEntries()[0];
        $fileName = rawurldecode(basename((string) parse_url($entry['image'], PHP_URL_PATH)));
        $this->forgetThumbnailCache([$fileName]);
        $this->mockArchiveEntriesWith([$entry]);

        Http::fake([
            'commons.wikimedia.org/w/api.php*' => Http::response([
                'query' => [
                    'pages' => [
                        [
                            'title' => "File:{$fileName}",
                            'imageinfo' => [
                                ['thumburl' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/test/500px-phorkys.jpg'],
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $this->get('/creatures')->assertOk();
        $this->get('/creatures')->assertOk();

        $this->assertSame(1, $this->commonsApiRequestCount());
    }

    public function test_invalid_commons_thumbnail_response_falls_back_to_the_original_image(): void
    {
        $entry = $this->targetedThumbnailEntries()[0];
        $fileName = rawurldecode(basename((string) parse_url($entry['image'], PHP_URL_PATH)));
        $this->forgetThumbnailCache([$fileName]);
        $this->mockArchiveEntriesWith([$entry]);

        Http::fake([
            'commons.wikimedia.org/w/api.php*' => Http::response([], 503),
        ]);

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('entries.data.0.thumbnail_url', null)
                ->where('entries.data.0.image', $entry['image'])
            );

        $this->get('/creatures')->assertOk();

        $this->assertSame(1, $this->commonsApiRequestCount());
    }

    public function test_invalid_thumbnail_hosts_are_rejected(): void
    {
        $entry = $this->targetedThumbnailEntries()[0];
        $fileName = rawurldecode(basename((string) parse_url($entry['image'], PHP_URL_PATH)));
        $this->forgetThumbnailCache([$fileName]);
        $this->mockArchiveEntriesWith([$entry]);

        Http::fake([
            'commons.wikimedia.org/w/api.php*' => Http::response([
                'query' => [
                    'pages' => [
                        [
                            'title' => "File:{$fileName}",
                            'imageinfo' => [
                                ['thumburl' => 'https://images.example.test/phorkys.jpg'],
                            ],
                        ],
                    ],
                ],
            ]),
        ]);

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('entries.data.0.thumbnail_url', null)
                ->where('entries.data.0.image', $entry['image'])
            );
    }

    public function test_non_commons_images_keep_their_original_url_without_api_requests(): void
    {
        $entry = $this->targetedThumbnailEntries()[0];
        $entry['image'] = 'https://images.example.test/Phorkys-Mosaic.jpg';
        $this->mockArchiveEntriesWith([$entry]);
        Http::fake();

        $this->get('/creatures')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('entries.data.0.thumbnail_url', null)
                ->where('entries.data.0.image', $entry['image'])
            );

        $this->assertSame(0, $this->commonsApiRequestCount());
    }

    private function fakeValidEntryResponse(): void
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
                                'value' => 'Test Deity',
                            ],
                            'description' => [
                                'value' => 'A test mythology entry.',
                            ],
                            'categoryType' => [
                                'value' => 'http://www.wikidata.org/entity/Q178885',
                            ],
                        ],
                    ],
                ],
            ]),
        ]);
    }

    public function test_valid_entries_return_an_unsaved_state_for_authenticated_users(): void
    {
        $this->fakeValidEntryResponse();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/entries/Q123')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('entries/show')
                ->where('id', 'Q123')
                ->where('entry.id', 'Q123')
                ->where('isSaved', false)
            );
    }

    public function test_saving_an_entry_updates_its_saved_state(): void
    {
        $this->fakeValidEntryResponse();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from('/entries/Q123')
            ->post('/collection', [
                'wikidata_id' => 'Q123',
                'name' => 'Test Deity',
                'category' => 'deities',
                'description' => 'A test mythology entry.',
                'source_url' => 'https://www.wikidata.org/wiki/Q123',
            ])
            ->assertRedirect('/entries/Q123');

        $this->actingAs($user)
            ->get('/entries/Q123')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('entries/show')
                ->where('isSaved', true)
            );
    }

    public function test_saved_state_is_scoped_to_the_current_user_and_exposes_no_collection_data(): void
    {
        $this->fakeValidEntryResponse();
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $owner->favorites()->create([
            'wikidata_id' => 'Q123',
            'name' => 'Test Deity',
            'category' => 'deities',
            'personal_note' => 'private-note-marker',
        ]);

        $this->actingAs($owner)
            ->get('/entries/Q123')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('isSaved', true)
                ->missing('favorites')
            );

        $otherUserResponse = $this->actingAs($anotherUser)->get('/entries/Q123');

        $otherUserResponse
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('isSaved', false)
                ->missing('favorites')
            )
            ->assertDontSee('private-note-marker');

        Auth::logout();

        $this->get('/entries/Q123')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('isSaved', false)
                ->missing('favorites')
            );
    }

    public function test_malformed_entry_identifiers_return_the_friendly_page_with_a_404(): void
    {
        $response = $this->get('/entries/not-a-qid');

        $response
            ->assertNotFound()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('entries/show')
                ->where('id', 'not-a-qid')
                ->where('entry', null)
                ->where('isSaved', false)
            );

        $page = $response->viewData('page');
        $version = \is_array($page) && \is_string($page['version'] ?? null)
            ? $page['version']
            : null;
        $inertiaHeaders = ['X-Inertia' => 'true'];

        if ($version !== null) {
            $inertiaHeaders['X-Inertia-Version'] = $version;
        }

        $this->withHeaders($inertiaHeaders)
            ->get('/entries/not-a-qid')
            ->assertNotFound()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'entries/show')
            ->assertJsonPath('props.entry', null);
    }

    public function test_unknown_valid_looking_identifiers_return_the_friendly_page_with_a_404(): void
    {
        Http::fake([
            'query.wikidata.org/*' => Http::response([
                'results' => [
                    'bindings' => [],
                ],
            ]),
        ]);

        $this->get('/entries/Q9999999999999999')
            ->assertNotFound()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('entries/show')
                ->where('id', 'Q9999999999999999')
                ->where('entry', null)
                ->where('isSaved', false)
            );
    }
}
