<?php

namespace App\Listeners;

use App\Events\RecordSubmitted;
use App\Services\U2SubmissionService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class ConsolidateToUniteListener implements ShouldQueue
{
    use InteractsWithQueue;

    protected U2SubmissionService $submissionService;

    /**
     * Create the event listener.
     */
    public function __construct(U2SubmissionService $submissionService)
    {
        $this->submissionService = $submissionService;
    }

    /**
     * Handle the event.
     */
    public function handle(RecordSubmitted $event): void
    {
        $this->submissionService->consolidate(
            $event->record,
            $event->sourceLevel
        );
    }
}
