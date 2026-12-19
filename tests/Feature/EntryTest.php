<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class EntryTest extends TestCase
{
    use RefreshDatabase;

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
