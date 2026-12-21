<?php

namespace App\Jobs;

use App\Services\WikidataService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use RuntimeException;

class RefreshMythologyCategory implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $category) {}

    public function handle(WikidataService $wikidata): void
    {
        if (! $wikidata->refreshCategory($this->category)) {
            throw new RuntimeException(
                "Wikidata refresh failed for category [{$this->category}].",
            );
        }
    }
}
