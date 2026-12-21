<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class FavoriteController extends Controller
{
    /**
     * Display the authenticated user's favorites.
     */
    public function index(Request $request): InertiaResponse
    {
        $favorites = $request->user()
            ->favorites()
            ->latest()
            ->get()
            ->map(fn (Favorite $favorite) => [
                'favorite_id' => $favorite->id,
                'wikidata_id' => $favorite->wikidata_id,
                'name' => $favorite->name,
                'category' => $favorite->category,
                'description' => $favorite->description,
                'image' => $favorite->image_url,
                'culture' => $favorite->culture,
                'source_url' => $favorite->source_url,
                'personal_note' => $favorite->personal_note,
            ]);

        return Inertia::render('collection/index', [
            'favorites' => $favorites,
        ]);
    }

    /**
     * Store a new favorite.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'wikidata_id' => [
                'required',
                'string',
                'regex:/^Q\d+$/',
                'max:255',
                Rule::unique('favorites', 'wikidata_id')
                    ->where('user_id', $request->user()->id),
            ],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in([
                'creatures',
                'deities',
                'heroes',
            ])],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'culture' => ['nullable', 'string', 'max:255'],
            'source_url' => ['nullable', 'url', 'max:2048'],
            'personal_note' => ['nullable', 'string', 'max:5000'],
        ]);

        $request->user()->favorites()->create($validated);

        return back()->with('success', 'Favorite saved successfully.');
    }

    /**
     * Update a favorite's personal note.
     */
    public function update(Request $request, Favorite $favorite): RedirectResponse
    {
        abort_unless($favorite->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'personal_note' => ['nullable', 'string', 'max:5000'],
        ]);

        $favorite->update($validated);

        return back()->with('success', 'Personal note updated.');
    }

    /**
     * Delete a favorite.
     */
    public function destroy(Request $request, Favorite $favorite): RedirectResponse
    {
        abort_unless($favorite->user_id === $request->user()->id, 403);

        $favorite->delete();

        return back()->with('success', 'Favorite removed successfully.');
    }
}
