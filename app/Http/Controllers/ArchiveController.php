<?php

namespace App\Http\Controllers;

use App\Services\WikidataService;
use App\Services\WikimediaThumbnailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ArchiveController extends Controller
{
    private const PER_PAGE = 9;

    public function creatures(
        Request $request,
        WikidataService $wikidata,
        WikimediaThumbnailService $thumbnails,
    ): InertiaResponse|RedirectResponse {
        return $this->index($request, $wikidata, $thumbnails, 'creatures', 'creatures/index');
    }

    public function deities(
        Request $request,
        WikidataService $wikidata,
        WikimediaThumbnailService $thumbnails,
    ): InertiaResponse|RedirectResponse {
        return $this->index($request, $wikidata, $thumbnails, 'deities', 'deities/index');
    }

    public function heroes(
        Request $request,
        WikidataService $wikidata,
        WikimediaThumbnailService $thumbnails,
    ): InertiaResponse|RedirectResponse {
        return $this->index($request, $wikidata, $thumbnails, 'heroes', 'heroes/index');
    }

    private function index(
        Request $request,
        WikidataService $wikidata,
        WikimediaThumbnailService $thumbnails,
        string $category,
        string $component,
    ): InertiaResponse|RedirectResponse {
        $search = trim((string) $request->query('search', ''));
        $entries = collect($wikidata->getEntries($category));

        if ($search !== '') {
            $terms = preg_split('/\s+/', Str::ascii(Str::lower($search)), -1, PREG_SPLIT_NO_EMPTY) ?: [];

            $entries = $entries->filter(function (array $entry) use ($terms): bool {
                $haystack = Str::ascii(Str::lower(implode(' ', [
                    $entry['name'],
                    $entry['culture'] ?? '',
                    $entry['description'] ?? '',
                ])));

                foreach ($terms as $term) {
                    if (! str_contains($haystack, $term)) {
                        return false;
                    }
                }

                return true;
            })->values();
        }

        $lastPage = max(1, (int) ceil($entries->count() / self::PER_PAGE));
        $page = max(1, (int) $request->query('page', 1));

        if ($page > $lastPage) {
            $query = $request->query();
            $query['page'] = $lastPage;

            return redirect()->route("{$category}.index", $query);
        }

        $paginator = new LengthAwarePaginator(
            $entries->forPage($page, self::PER_PAGE)->values()->all(),
            $entries->count(),
            self::PER_PAGE,
            $page,
            [
                'path' => $request->url(),
                'pageName' => 'page',
            ],
        );
        $paginator->appends($request->query());

        $pageEntries = $paginator->items();
        $thumbnailUrls = $thumbnails->thumbnailUrlsFor($pageEntries);
        $pageEntries = array_map(
            static fn (array $entry): array => [
                ...$entry,
                'thumbnail_url' => $thumbnailUrls[$entry['id']] ?? null,
            ],
            $pageEntries,
        );

        return Inertia::render($component, [
            'entries' => [
                'data' => $pageEntries,
                'links' => [
                    'first' => $paginator->url(1),
                    'last' => $paginator->url($paginator->lastPage()),
                    'prev' => $paginator->previousPageUrl(),
                    'next' => $paginator->nextPageUrl(),
                ],
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'total' => $paginator->total(),
                ],
            ],
            'search' => $search,
        ]);
    }
}
