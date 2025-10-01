<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        $conversations = $request->user()
            ->conversations()
            ->with(['participants' => function ($query) use ($request) {
                $query->where('user_id', '!=', $request->user()->id);
            }, 'lastMessage.user'])
            ->get()
            ->map(function ($conversation) {
                return [
                    'id' => $conversation->id,
                    'participant' => $conversation->participants->first(),
                    'last_message' => $conversation->lastMessage,
                    'created_at' => $conversation->created_at,
                    'updated_at' => $conversation->updated_at,
                ];
            });

        return response()->json([
            'conversations' => $conversations
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id'
        ]);

        $targetUserId = $request->user_id;
        $currentUserId = $request->user()->id;

        // Check if conversation already exists between these two users
        $existingConversation = Conversation::whereHas('participants', function ($query) use ($currentUserId) {
            $query->where('user_id', $currentUserId);
        })->whereHas('participants', function ($query) use ($targetUserId) {
            $query->where('user_id', $targetUserId);
        })->first();

        if ($existingConversation) {
            return response()->json([
                'conversation' => $existingConversation,
                'message' => 'Conversation already exists'
            ]);
        }

        // Create new conversation
        $conversation = DB::transaction(function () use ($currentUserId, $targetUserId) {
            $conversation = Conversation::create();
            
            $conversation->participants()->attach([
                $currentUserId,
                $targetUserId
            ]);

            return $conversation;
        });

        $conversation->load(['participants' => function ($query) use ($currentUserId) {
            $query->where('user_id', '!=', $currentUserId);
        }]);

        return response()->json([
            'conversation' => [
                'id' => $conversation->id,
                'participant' => $conversation->participants->first(),
                'created_at' => $conversation->created_at,
            ],
            'message' => 'Conversation created successfully'
        ], 201);
    }
}
