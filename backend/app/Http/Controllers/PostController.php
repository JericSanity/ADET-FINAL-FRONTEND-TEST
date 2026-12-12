<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PostController extends Controller
{
    // Get all posts
    public function getAllPost()
    {
        $posts = Post::with('user')
            ->latest()
            ->get();

        return response()->json([
            'posts' => $posts,
        ], 200);
    }

    // Get single post
    public function getPost(Request $request, $id)
    {
        $post = Post::with('user')->findOrFail($id);

        return response()->json([
            'post' => $post,
            'can_manage' => (int) $request->user()->id === (int) $post->user_id,
        ], 200);
    }

    // Create post
    public function createPost(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $imagePath = null;

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('posts', 'public');
        }

        $post = Post::create([
            'title' => $request->input('title'),
            'description' => $request->input('description'),
            'user_id' => $request->user()->id,
            'image' => $imagePath,
        ]);

        return response()->json([
            'message' => 'Post created successfully',
            'post' => $post->load('user'),
        ], 201);
    }

    // Update post
    public function updatePost(Request $request, $id)
    {
        $post = Post::findOrFail($id);
        abort_unless((int) $post->user_id === (int) $request->user()->id, 403);

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('image')) {
            if ($post->image) {
                Storage::disk('public')->delete($post->image);
            }

            $post->image = $request->file('image')->store('posts', 'public');
        }

        $post->update($request->only('title', 'description'));

        $post->save();

        return response()->json([
            'message' => 'Post updated successfully',
            'post' => $post->load('user'),
        ], 200);
    }

    // Delete post
    public function deletePost(Request $request, $id)
    {
        $post = Post::findOrFail($id);
        abort_unless((int) $post->user_id === (int) $request->user()->id, 403);

        if ($post->image) {
            Storage::disk('public')->delete($post->image);
        }

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully',
        ], 200);
    }
}
