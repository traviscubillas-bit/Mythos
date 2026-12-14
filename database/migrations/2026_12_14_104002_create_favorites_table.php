
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('wikidata_id');
            $table->string('name');
            $table->string('category');
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->string('culture')->nullable();
            $table->text('source_url')->nullable();
            $table->text('personal_note')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'wikidata_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favorites');
    }
};
