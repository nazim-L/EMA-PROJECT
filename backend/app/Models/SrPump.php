<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SrPump extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function sr()
    {
        return $this->belongsTo(Sr::class);
    }
}
