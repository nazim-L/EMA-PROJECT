<?php

namespace App\Models\Unite;

class U2SrStatique extends U2BaseModel
{
    protected $table = 'u2_sr_statique';

    protected $casts = [
        'annee_service'      => 'integer',
        'annee_transfert_ona' => 'integer',
        'p1_hmt'             => 'float',
        'p1_debit'           => 'float',
        'p1_puissance'       => 'float',
        'p2_hmt'             => 'float',
        'p2_debit'           => 'float',
        'p2_puissance'       => 'float',
        'p3_hmt'             => 'float',
        'p3_debit'           => 'float',
        'p3_puissance'       => 'float',
        'p4_hmt'             => 'float',
        'p4_debit'           => 'float',
        'p4_puissance'       => 'float',
        'hmt_m'              => 'float',
        'debit_nominal_ls'   => 'float',
        'puissance_installee_kw' => 'float',
    ];
}
