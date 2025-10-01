# Chat Application

A real-time chat application built with Laravel (backend) and Vue.js (frontend) using Pusher for real-time features.

## Features

- User registration and authentication
- Real-time messaging
- User online status
- Typing indicators
- Private conversations
- Message history
- Responsive design

## Tech Stack

### Backend (Laravel 11+)
- Laravel Sanctum for API authentication
- MySQL/SQLite database
- Pusher for real-time broadcasting
- Eloquent ORM

### Frontend (Vue.js 3)
- Vue 3 with Composition API
- Pinia for state management
- Vue Router for navigation
- Axios for HTTP requests
- Tailwind CSS for styling
- Laravel Echo + Pusher for real-time features

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd chatApp-backend
   ```

2. Install dependencies:
   ```bash
   composer install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Configure database in `.env`:
   ```
   DB_CONNECTION=sqlite
   DB_DATABASE=database/database.sqlite
   ```

6. Run migrations:
   ```bash
   php artisan migrate
   ```

7. Seed the database with test users:
   ```bash
   php artisan db:seed
   ```

8. Configure Pusher in `.env`:
   ```
   PUSHER_APP_ID=your-pusher-app-id
   PUSHER_APP_KEY=your-pusher-app-key
   PUSHER_APP_SECRET=your-pusher-app-secret
   PUSHER_APP_CLUSTER=mt1
   ```

9. Start the Laravel server:
   ```bash
   php artisan serve
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd chatApp-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```
   VITE_API_URL=http://localhost:8000/api
   VITE_PUSHER_APP_KEY=your-pusher-app-key
   VITE_PUSHER_APP_CLUSTER=mt1
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173`

## Pusher Setup

1. Create a free account at [Pusher](https://pusher.com/)
2. Create a new app
3. Get your app credentials from the dashboard
4. Update the `.env` files in both backend and frontend with your Pusher credentials

## Test Users

The seeder creates 5 test users with the following credentials:
- Email: john@example.com, Password: password123
- Email: jane@example.com, Password: password123
- Email: bob@example.com, Password: password123
- Email: alice@example.com, Password: password123
- Email: charlie@example.com, Password: password123

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/me` - Get current user

### Users
- `GET /api/users` - Get all users (except current user)

### Conversations
- `GET /api/conversations` - Get user's conversations
- `POST /api/conversations` - Create a new conversation

### Messages
- `GET /api/conversations/{id}/messages` - Get messages for a conversation
- `POST /api/messages` - Send a message

## Project Structure

```
chatApp/
├── chatApp-backend/          # Laravel backend
│   ├── app/
│   │   ├── Http/Controllers/ # API controllers
│   │   ├── Models/           # Eloquent models
│   │   └── Events/           # Broadcasting events
│   ├── database/
│   │   ├── migrations/       # Database migrations
│   │   └── seeders/          # Database seeders
│   └── routes/
│       └── api.php           # API routes
└── chatApp-frontend/         # Vue.js frontend
    ├── src/
    │   ├── components/       # Vue components
    │   ├── stores/           # Pinia stores
    │   └── router/           # Vue Router config
    └── public/
```

## Features Implementation

### Real-time Features
- Messages are broadcast using Laravel events and Pusher
- User online status is tracked using Pusher presence channels
- Typing indicators are implemented using Pusher whispers

### Security
- API authentication using Laravel Sanctum
- Input validation on both frontend and backend
- CSRF protection for web routes
- SQL injection protection through Eloquent ORM

### UI/UX
- Responsive design using Tailwind CSS
- Real-time updates without page refresh
- Loading states and error handling
- Toast notifications for user feedback

## Troubleshooting

1. **CORS Issues**: Make sure the frontend URL is allowed in Laravel's CORS configuration
2. **Pusher Connection**: Verify your Pusher credentials and that the app is not paused
3. **Database Issues**: Ensure the SQLite database file exists and has proper permissions
4. **Authentication**: Check that the Sanctum middleware is properly configured

## License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
