
<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

// Authentication pages
Route::inertia('/login', 'auth/login')->name('login');

Route::inertia('/register', 'auth/register')->name('register');

// Mythos category pages
Route::inertia('/creatures', 'creatures/index')
    ->name('creatures.index');

Route::inertia('/deities', 'deities/index')
    ->name('deities.index');

Route::inertia('/heroes', 'heroes/index')
    ->name('heroes.index');

// Individual mythology entry page
Route::get('/entries/{id}', function (string $id) {
    return Inertia::render('entries/show', [
        'id' => $id,
    ]);
})->name('entries.show');

// User collection page
Route::middleware(['auth'])->group(function () {
    Route::inertia('/collection', 'collection/index')
        ->name('collection.index');
});
