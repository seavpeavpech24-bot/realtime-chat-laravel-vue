<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    public function index(Request $request, $conversationId)
    {
        $conversation = Conversation::findOrFail($conversationId);
        
        // Check if user is participant in this conversation
        if (!$conversation->participants()->where('user_id', $request->user()->id)->exists()) {
            return response()->json([
                'message' => 'Unauthorized access to conversation'
            ], 403);
        }

        $messages = Message::where('conversation_id', $conversationId)
            ->with('user:id,name')
            ->orderBy('created_at', 'asc')
            ->paginate(50);

        return response()->json([
            'messages' => $messages
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'conversation_id' => 'required|exists:conversations,id',
            'content' => 'required|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation errors',
                'errors' => $validator->errors()
            ], 422);
        }

        $conversation = Conversation::findOrFail($request->conversation_id);
        
        // Check if user is participant in this conversation
        if (!$conversation->participants()->where('user_id', $request->user()->id)->exists()) {
            return response()->json([
                'message' => 'Unauthorized access to conversation'
            ], 403);
        }

        $message = Message::create([
            'conversation_id' => $request->conversation_id,
            'user_id' => $request->user()->id,
            'content' => $request->content,
        ]);

        $message->load('user:id,name');

        // Broadcast the message
        broadcast(new MessageSent($message))->toOthers();

        return response()->json([
            'message' => $message,
            'status' => 'Message sent successfully'
        ], 201);
    }
}
