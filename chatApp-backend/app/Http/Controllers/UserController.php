<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::where('id', '!=', $request->user()->id)
                    ->select('id', 'name', 'email', 'online_status', 'last_seen')
                    ->get();

        return response()->json([
            'users' => $users
        ]);
    }
}
