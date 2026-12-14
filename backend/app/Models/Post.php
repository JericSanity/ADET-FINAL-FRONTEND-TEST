<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property string $description
 * @property string|null $image
 */
class Post extends Model
{
    // Only these fields may be set by mass assignment.
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'image',
    ];

    // One post belongs to exactly one user.
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
