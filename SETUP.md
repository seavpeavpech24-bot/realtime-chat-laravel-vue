# Quick Setup Guide

## Prerequisites
- PHP 8.2+ with Composer
- Node.js 18+ with npm
- Pusher account (free tier available)

## Backend Setup (Laravel)

1. **Navigate to backend directory:**
   ```bash
   cd chatApp-backend
   ```

2. **Install dependencies:**
   ```bash
   composer install
   ```

3. **Set up environment:**
   ```bash
   # Copy environment file
   copy .env.example .env
   
   # Generate application key
   php artisan key:generate
   ```

4. **Configure database in `.env`:**
   ```
   DB_CONNECTION=sqlite
   DB_DATABASE=database/database.sqlite
   ```

5. **Run migrations and seeders:**
   ```bash
   php artisan migrate
   php artisan db:seed
   ```

6. **Configure Pusher in `.env`:**
   ```
   PUSHER_APP_ID=your-pusher-app-id
   PUSHER_APP_KEY=your-pusher-app-key
   PUSHER_APP_SECRET=your-pusher-app-secret
   PUSHER_APP_CLUSTER=mt1
   ```

7. **Start the server:**
   ```bash
   php artisan serve
   ```

## Frontend Setup (Vue.js)

1. **Navigate to frontend directory:**
   ```bash
   cd chatApp-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   # Create .env file with:
   echo "VITE_API_URL=http://localhost:8000/api" > .env
   echo "VITE_PUSHER_APP_KEY=your-pusher-app-key" >> .env
   echo "VITE_PUSHER_APP_CLUSTER=mt1" >> .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## Pusher Setup

1. Go to [Pusher.com](https://pusher.com) and create a free account
2. Create a new app
3. Copy the app credentials to both `.env` files
4. Make sure the app is not paused in the Pusher dashboard

## Test the Application

1. Open http://localhost:5173 in your browser
2. Register a new account or use test credentials:
   - Email: john@example.com, Password: password123
   - Email: jane@example.com, Password: password123
   - Email: bob@example.com, Password: password123
   - Email: alice@example.com, Password: password123
   - Email: charlie@example.com, Password: password123

3. Start chatting with other users!

## Troubleshooting

- **CORS issues**: The backend is configured to allow all origins in development
- **Pusher connection**: Check your credentials and ensure the app is not paused
- **Database issues**: Make sure the SQLite file exists and has proper permissions
- **Port conflicts**: Change ports in the respective configuration files if needed

## Features

✅ User registration and authentication  
✅ Real-time messaging  
✅ User online status  
✅ Typing indicators  
✅ Private conversations  
✅ Message history  
✅ Responsive design  
✅ Toast notifications  
✅ Search functionality  
