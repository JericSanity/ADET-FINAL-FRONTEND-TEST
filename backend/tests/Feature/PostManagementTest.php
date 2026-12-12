<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_post_details_reports_whether_the_authenticated_user_can_manage_it(): void
    {
        $owner = User::factory()->create();
        $post = Post::create([
            'user_id' => $owner->id,
            'title' => 'Original title',
            'description' => 'Original description',
        ]);

        $this->actingAs($owner, 'sanctum')
            ->getJson("/api/post/{$post->id}")
            ->assertOk()
            ->assertJsonPath('post.title', 'Original title')
            ->assertJsonPath('can_manage', true);
    }

    public function test_owner_can_update_their_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::create([
            'user_id' => $owner->id,
            'title' => 'Original title',
            'description' => 'Original description',
        ]);

        $this->actingAs($owner, 'sanctum')
            ->putJson("/api/post/{$post->id}", [
                'title' => 'Updated title',
                'description' => 'Updated description',
            ])
            ->assertOk()
            ->assertJsonPath('post.title', 'Updated title')
            ->assertJsonPath('post.description', 'Updated description');
    }

    public function test_non_owner_cannot_update_or_delete_a_post(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $post = Post::create([
            'user_id' => $owner->id,
            'title' => 'Original title',
            'description' => 'Original description',
        ]);

        $this->actingAs($otherUser, 'sanctum')
            ->putJson("/api/post/{$post->id}", ['title' => 'Unauthorized change'])
            ->assertForbidden();

        $this->deleteJson("/api/post/{$post->id}")->assertForbidden();

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Original title',
        ]);
    }

    public function test_owner_can_delete_their_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::create([
            'user_id' => $owner->id,
            'title' => 'Post to delete',
            'description' => 'Post description',
        ]);

        $this->actingAs($owner, 'sanctum')
            ->deleteJson("/api/post/{$post->id}")
            ->assertOk()
            ->assertJsonPath('message', 'Post deleted successfully');

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }
}
