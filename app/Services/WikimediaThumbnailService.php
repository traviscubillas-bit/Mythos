<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class WikimediaThumbnailService
{
    private const API_ENDPOINT = 'https://commons.wikimedia.org/w/api.php';

    private const THUMBNAIL_WIDTH = 480;

    private const CACHE_TTL = 604800;

    private const FAILURE_CACHE_TTL = 900;

    private const REQUEST_TIMEOUT = 8;

    private const TARGET_FILES = [
        'Phorkys Mosaic Bardo.jpg',
        'A woman makes a cursing ritual ceremony.jpg',
        'The Wolves Pursuing Sol and Mani.jpg',
        'Tyr-brakteaten från Naglum, Trollhättan (SHM 1164) tecknad.jpg',
        'Asmodaeus.png',
        'Cerberus-Blake.jpeg',
        'George Frederic Watts - The Minotaur - Google Art Project.jpg',
        'Medusa by Carvaggio.jpg',
    ];

    /**
     * Resolve thumbnails for the targeted Commons images in one batched request.
     *
     * @param  array<int, mixed>  $entries
     * @return array<string, string>
     */
    public function thumbnailUrlsFor(array $entries): array
    {
        $entryFiles = [];
        $thumbnailsByFile = [];
        $pendingFiles = [];

        foreach ($entries as $entry) {
            if (
                ! is_array($entry)
                || ! is_string($entry['id'] ?? null)
                || ! is_string($entry['image'] ?? null)
            ) {
                continue;
            }

            $fileName = $this->targetFileName($entry['image']);

            if ($fileName === null) {
                continue;
            }

            $entryFiles[$entry['id']] = $fileName;
            $cached = Cache::get($this->cacheKey($fileName));

            if (
                is_array($cached)
                && array_key_exists('thumbnail_url', $cached)
                && (
                    $cached['thumbnail_url'] === null
                    || $this->isValidThumbnailUrl($cached['thumbnail_url'])
                )
            ) {
                $thumbnailsByFile[$fileName] = $cached['thumbnail_url'];

                continue;
            }

            $pendingFiles[$fileName] = true;
        }

        if ($pendingFiles !== []) {
            $resolved = $this->fetchThumbnailUrls(array_keys($pendingFiles));

            foreach (array_keys($pendingFiles) as $fileName) {
                $thumbnailUrl = $resolved[$fileName] ?? null;
                $thumbnailsByFile[$fileName] = $thumbnailUrl;

                Cache::put(
                    $this->cacheKey($fileName),
                    ['thumbnail_url' => $thumbnailUrl],
                    $thumbnailUrl === null ? self::FAILURE_CACHE_TTL : self::CACHE_TTL,
                );
            }
        }

        $thumbnailUrls = [];

        foreach ($entryFiles as $entryId => $fileName) {
            $thumbnailUrl = $thumbnailsByFile[$fileName] ?? null;

            if (is_string($thumbnailUrl)) {
                $thumbnailUrls[$entryId] = $thumbnailUrl;
            }
        }

        return $thumbnailUrls;
    }

    /**
     * @param  array<int, string>  $fileNames
     * @return array<string, string>
     */
    private function fetchThumbnailUrls(array $fileNames): array
    {
        try {
            $response = Http::acceptJson()
                ->withUserAgent('Mythos/1.0 (Wikimedia thumbnail resolver)')
                ->timeout(self::REQUEST_TIMEOUT)
                ->get(self::API_ENDPOINT, [
                    'action' => 'query',
                    'format' => 'json',
                    'formatversion' => 2,
                    'prop' => 'imageinfo',
                    'iiprop' => 'url',
                    'iiurlwidth' => self::THUMBNAIL_WIDTH,
                    'titles' => implode('|', array_map(
                        static fn (string $fileName): string => "File:{$fileName}",
                        $fileNames,
                    )),
                ]);
        } catch (ConnectionException) {
            Log::warning('Wikimedia thumbnail request could not connect.', [
                'file_count' => count($fileNames),
            ]);

            return [];
        }

        if (! $response->successful()) {
            Log::warning('Wikimedia thumbnail request returned an unsuccessful status.', [
                'status' => $response->status(),
                'file_count' => count($fileNames),
            ]);

            return [];
        }

        $pages = $response->json('query.pages');

        if (! is_array($pages)) {
            Log::warning('Wikimedia thumbnail response did not contain page data.', [
                'file_count' => count($fileNames),
            ]);

            return [];
        }

        $wantedFiles = [];

        foreach ($fileNames as $fileName) {
            $wantedFiles[Str::lower($fileName)] = $fileName;
        }

        $thumbnailUrls = [];

        foreach ($pages as $page) {
            if (! is_array($page) || ! is_string($page['title'] ?? null)) {
                continue;
            }

            $fileName = $this->fileNameFromApiTitle($page['title']);
            $targetFileName = $wantedFiles[Str::lower($fileName)] ?? null;

            if ($targetFileName === null) {
                continue;
            }

            $imageInfo = $page['imageinfo'][0] ?? null;
            $thumbnailUrl = is_array($imageInfo) ? ($imageInfo['thumburl'] ?? null) : null;

            if ($this->isValidThumbnailUrl($thumbnailUrl)) {
                $thumbnailUrls[$targetFileName] = $thumbnailUrl;
            }
        }

        if (count($thumbnailUrls) !== count($fileNames)) {
            Log::warning('Wikimedia returned incomplete thumbnail data.', [
                'requested_count' => count($fileNames),
                'resolved_count' => count($thumbnailUrls),
            ]);
        }

        return $thumbnailUrls;
    }

    private function targetFileName(string $imageUrl): ?string
    {
        $parts = parse_url($imageUrl);

        if (
            ! is_array($parts)
            || strtolower($parts['host'] ?? '') !== 'commons.wikimedia.org'
            || ! is_string($parts['path'] ?? null)
            || ! str_starts_with($parts['path'], '/wiki/Special:FilePath/')
        ) {
            return null;
        }

        $fileName = rawurldecode(substr($parts['path'], strlen('/wiki/Special:FilePath/')));

        if ($fileName === '' || str_contains($fileName, '/')) {
            return null;
        }

        foreach (self::TARGET_FILES as $targetFileName) {
            if (Str::lower($fileName) === Str::lower($targetFileName)) {
                return $targetFileName;
            }
        }

        return null;
    }

    private function fileNameFromApiTitle(string $title): string
    {
        $fileName = preg_replace('/^File:/i', '', $title) ?? $title;

        return str_replace('_', ' ', $fileName);
    }

    private function isValidThumbnailUrl(mixed $url): bool
    {
        if (! is_string($url) || filter_var($url, FILTER_VALIDATE_URL) === false) {
            return false;
        }

        $parts = parse_url($url);

        return is_array($parts)
            && strtolower($parts['scheme'] ?? '') === 'https'
            && in_array(
                strtolower($parts['host'] ?? ''),
                ['thumb.wikimedia.org', 'upload.wikimedia.org'],
                true,
            );
    }

    private function cacheKey(string $fileName): string
    {
        return 'wikimedia.thumbnail.'.self::THUMBNAIL_WIDTH.'.'.sha1($fileName);
    }
}
