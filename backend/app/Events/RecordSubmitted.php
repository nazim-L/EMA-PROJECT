<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Database\Eloquent\Model;

class RecordSubmitted
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Model $record;
    public string $sourceLevel;

    /**
     * Create a new event instance.
     *
     * @param Model $record The L1 record submitted
     * @param string $sourceLevel 'centre' or 'centre_sr'
     */
    public function __construct(Model $record, string $sourceLevel)
    {
        $this->record = $record;
        $this->sourceLevel = $sourceLevel;
    }
}
