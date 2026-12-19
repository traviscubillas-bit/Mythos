<?php

namespace Database\Factories;

use App\Models\Favorite;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Favorite>
 */
class FavoriteFactory extends Factory
{
    protected $model = Favorite::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'wikidata_id' => 'Q'.fake()->unique()->numberBetween(100, 999999),
            'name' => fake()->word(),
            'category' => fake()->randomElement([
                'creatures',
                'deities',
                'heroes',
            ]),
            'description' => fake()->sentence(),
            'image_url' => null,
            'culture' => null,
            'source_url' => null,
            'personal_note' => null,
        ];
    }
}
