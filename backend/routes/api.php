<?php

// Import the controllers used by each API route.
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

// Public routes: anyone can create an account or log in.
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes: the user must have a valid Sanctum login token.
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Post endpoints for listing, viewing, creating, editing, and deleting.
    Route::get('/post', [PostController::class, 'getAllPost']);
    Route::get('/post/{id}', [PostController::class, 'getPost']);
    Route::post('/post', [PostController::class, 'createPost']);
    Route::put('/post/{id}', [PostController::class, 'updatePost']);
    Route::delete('/post/{id}', [PostController::class, 'deletePost']);
});
