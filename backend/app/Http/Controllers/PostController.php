<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PostController extends Controller
{
    // Get every post, newest first, and include the author's name.
    public function getAllPost()
    {
        $posts = Post::with('user')
            ->latest()
            ->get();

        return response()->json([
            'posts' => $posts,
        ], 200);
    }

    // Get one post and tell the app whether it belongs to this user.
    public function getPost(Request $request, $id)
    {
        $post = Post::with('user')->findOrFail($id);

        return response()->json([
            'post' => $post,
            'can_manage' => (int) $request->user()->id === (int) $post->user_id,
        ], 200);
    }

    // Validate and create a post owned by the logged-in user.
    public function createPost(Request $request)
    {
        // Check the title, description, and optional image.
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // Start without an image, then save one when supplied.
        $imagePath = null;

        if ($request->hasFile('image')) {
            // Store the image publicly inside the posts folder.
            $imagePath = $request->file('image')->store('posts', 'public');
        }

        // Insert the post and link it to the current user.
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

    // Update a post only when the logged-in user owns it.
    public function updatePost(Request $request, $id)
    {
        // Find the requested post or return an error if it does not exist.
        $post = Post::findOrFail($id);
        // Stop before changing the post if ownership does not match.
        abort_unless((int) $post->user_id === (int) $request->user()->id, 403);

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // Replace the old image only when a new image is uploaded.
        if ($request->hasFile('image')) {
            if ($post->image) {
                // Remove the old public image file.
                Storage::disk('public')->delete($post->image);
            }

            $post->image = $request->file('image')->store('posts', 'public');
        }

        // Update only the text fields submitted by the app.
        $post->update($request->only('title', 'description'));

        // Persist the replaced image or any other model changes.
        $post->save();

        return response()->json([
            'message' => 'Post updated successfully',
            'post' => $post->load('user'),
        ], 200);
    }

    // Delete a post only when the logged-in user owns it.
    public function deletePost(Request $request, $id)
    {
        // Find the post and verify ownership before deletion.
        $post = Post::findOrFail($id);
        abort_unless((int) $post->user_id === (int) $request->user()->id, 403);

        if ($post->image) {
            // Delete the post image from public storage.
            Storage::disk('public')->delete($post->image);
        }

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully',
        ], 200);
    }
}
