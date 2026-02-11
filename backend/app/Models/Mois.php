<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mois extends Model
{
    use HasFactory;

    protected $guarded = ['id'];
    protected $table = 'mois'; // Plural is the same, but safe to specify
}
