<?php

namespace App\Jobs;

use App\Services\WikidataService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class RefreshMythologyCategory implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $category) {}

    public function handle(WikidataService $wikidata): void
    {
        $wikidata->refreshCategory($this->category);
    }
}
