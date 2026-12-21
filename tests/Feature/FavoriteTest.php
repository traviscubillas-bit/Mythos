<?php

namespace Tests\Feature;

use App\Models\Favorite;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FavoriteTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_save_a_favorite(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/collection', [
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
            'description' => 'Greek god of the sea.',
            'culture' => 'Greek',
            'source_url' => 'https://www.wikidata.org/wiki/Q35500',
            'personal_note' => 'Important sea deity.',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('favorites', [
            'user_id' => $user->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
        ]);
    }

    public function test_authenticated_user_cannot_save_a_favorite_with_an_invalid_wikidata_id(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/collection', [
            'wikidata_id' => 'wikidata-Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response->assertSessionHasErrors('wikidata_id');

        $this->assertDatabaseCount('favorites', 0);
    }

    public function test_user_cannot_save_the_same_favorite_twice(): void
    {
        $user = User::factory()->create();

        Favorite::create([
            'user_id' => $user->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response = $this->actingAs($user)->post('/collection', [
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response->assertSessionHasErrors('wikidata_id');

        $this->assertDatabaseCount('favorites', 1);
    }

    public function test_user_can_update_their_personal_note(): void
    {
        $user = User::factory()->create();

        $favorite = Favorite::create([
            'user_id' => $user->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response = $this->actingAs($user)->patch(
            "/collection/{$favorite->id}",
            ['personal_note' => 'God of the sea.']
        );

        $response->assertRedirect();

        $this->assertDatabaseHas('favorites', [
            'id' => $favorite->id,
            'personal_note' => 'God of the sea.',
        ]);
    }

    public function test_user_can_delete_their_favorite(): void
    {
        $user = User::factory()->create();

        $favorite = Favorite::create([
            'user_id' => $user->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response = $this->actingAs($user)->delete(
            "/collection/{$favorite->id}"
        );

        $response->assertRedirect();

        $this->assertDatabaseMissing('favorites', [
            'id' => $favorite->id,
        ]);
    }

    public function test_user_cannot_update_another_users_favorite(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $favorite = Favorite::create([
            'user_id' => $owner->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response = $this->actingAs($anotherUser)->patch(
            "/collection/{$favorite->id}",
            ['personal_note' => 'Unauthorized edit.']
        );

        $response->assertForbidden();

        $this->assertDatabaseHas('favorites', [
            'id' => $favorite->id,
            'personal_note' => null,
        ]);
    }

    public function test_user_cannot_delete_another_users_favorite(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $favorite = Favorite::create([
            'user_id' => $owner->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
        ]);

        $response = $this->actingAs($anotherUser)->delete(
            "/collection/{$favorite->id}"
        );

        $response->assertForbidden();

        $this->assertDatabaseHas('favorites', [
            'id' => $favorite->id,
        ]);
    }

    public function test_guest_cannot_access_collection(): void
    {
        $response = $this->get('/collection');

        $response->assertRedirect('/login');
    }

    public function test_collection_returns_favorites_in_frontend_format(): void
    {
        $user = User::factory()->create();

        Favorite::create([
            'user_id' => $user->id,
            'wikidata_id' => 'Q35500',
            'name' => 'Poseidon',
            'category' => 'deities',
            'description' => 'Greek god of the sea.',
            'image_url' => 'https://example.com/poseidon.jpg',
            'culture' => 'Greek',
            'source_url' => 'https://www.wikidata.org/wiki/Q35500',
            'personal_note' => 'My favorite sea deity.',
        ]);

        $response = $this->actingAs($user)->get('/collection');

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('collection/index')
                ->has('favorites', 1)
                ->where('favorites.0.favorite_id', Favorite::first()->id)
                ->where('favorites.0.wikidata_id', 'Q35500')
                ->where('favorites.0.name', 'Poseidon')
                ->where('favorites.0.image', 'https://example.com/poseidon.jpg')
                ->where('favorites.0.personal_note', 'My favorite sea deity.')
            );
    }
}
