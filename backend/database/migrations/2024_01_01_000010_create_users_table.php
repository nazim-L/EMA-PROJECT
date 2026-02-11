<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            
            // RBAC
            $table->foreignId('role_id')->constrained('roles')->onDelete('restrict');

            // Scopes (Nullable)
            $table->foreignId('dg_id')->nullable()->constrained('dg');
            $table->foreignId('zone_id')->nullable()->constrained('zones');
            $table->foreignId('unite_id')->nullable()->constrained('unites');
            $table->foreignId('centre_id')->nullable()->constrained('centres');
            $table->foreignId('centre_sr_id')->nullable()->constrained('centre_sr');
            
            $table->boolean('is_active')->default(true);
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
