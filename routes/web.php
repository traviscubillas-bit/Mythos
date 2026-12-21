
<?php

use App\Http\Controllers\ArchiveController;
use App\Http\Controllers\FavoriteController;
use App\Services\WikidataService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

Route::inertia('/', 'welcome')->name('home');

Route::inertia('/login', 'auth/login')->name('login');
Route::inertia('/register', 'auth/register')->name('register');

Route::get('/creatures', [ArchiveController::class, 'creatures'])
    ->name('creatures.index');

Route::get('/deities', [ArchiveController::class, 'deities'])
    ->name('deities.index');

Route::get('/heroes', [ArchiveController::class, 'heroes'])
    ->name('heroes.index');

Route::get('/entries/{id}', function (
    string $id,
    Request $request,
    WikidataService $wikidata,
): SymfonyResponse {
    $entry = $wikidata->getEntry($id);
    $isSaved = $entry !== null
        && $request->user()?->favorites()
            ->where('wikidata_id', $entry['id'])
            ->exists() === true;

    $response = Inertia::render('entries/show', [
        'id' => $id,
        'entry' => $entry,
        'isSaved' => $isSaved,
    ])->toResponse($request);

    if ($entry === null) {
        $response->setStatusCode(404);
    }

    return $response;
})->name('entries.show');

Route::middleware(['auth'])->group(function () {
    Route::get('/collection', [FavoriteController::class, 'index'])
        ->name('collection.index');

    Route::post('/collection', [FavoriteController::class, 'store'])
        ->name('collection.store');

    Route::patch('/collection/{favorite}', [FavoriteController::class, 'update'])
        ->name('collection.update');

    Route::delete('/collection/{favorite}', [FavoriteController::class, 'destroy'])
        ->name('collection.destroy');
});
