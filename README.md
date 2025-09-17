# Real-Time Polling Backend

A complete backend application for real-time polling with WebSocket support, built with Node.js, Express, PostgreSQL, Prisma, and Socket.io.

## Features

- 🔐 **JWT Authentication** - User registration and login
- 📊 **Poll Management** - Create, read, update, delete polls
- 🗳️ **Real-time Voting** - Live vote updates via WebSocket
- 👥 **User Management** - User profiles and vote history
- 🔒 **Security** - Password hashing, JWT tokens, input validation
- 📱 **Real-time Features** - Live viewer counts, poll updates, notifications

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Real-time**: Socket.io
- **Authentication**: JWT + bcryptjs
- **Environment**: dotenv

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or pnpm

### Installation

1. **Clone and install dependencies**
   \`\`\`bash
   git clone <repository-url>
   cd realtime-polling-backend
   npm install
   \`\`\`

2. **Environment Setup**
   \`\`\`bash
   cp .env.example .env
   \`\`\`
   
   Update `.env` with your database URL and JWT secret:
   \`\`\`env
   DATABASE_URL="postgresql://username:password@localhost:5432/polling_db?schema=public"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   PORT=3000
   NODE_ENV=development
   \`\`\`

3. **Database Setup**
   \`\`\`bash
   # Generate Prisma client
   npm run generate
   
   # Run database migrations
   npm run migrate
   \`\`\`

4. **Start the server**
   \`\`\`bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   \`\`\`

The server will start on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### Register User
\`\`\`http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
\`\`\`

#### Login User
\`\`\`http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

#### Get Profile
\`\`\`http
GET /auth/profile
Authorization: Bearer <jwt_token>
\`\`\`

### Poll Endpoints

#### Create Poll
\`\`\`http
POST /polls
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "question": "What's your favorite programming language?",
  "options": ["JavaScript", "Python", "Go", "Rust"],
  "isPublished": true
}
\`\`\`

#### Get All Polls
\`\`\`http
GET /polls?page=1&limit=10&published=true
\`\`\`

#### Get Poll by ID
\`\`\`http
GET /polls/:id
\`\`\`

#### Update Poll
\`\`\`http
PUT /polls/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "question": "Updated question",
  "isPublished": true
}
\`\`\`

#### Delete Poll
\`\`\`http
DELETE /polls/:id
Authorization: Bearer <jwt_token>
\`\`\`

### Vote Endpoints

#### Cast Vote
\`\`\`http
POST /votes
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "pollOptionId": "option_id_here"
}
\`\`\`

#### Get User Votes
\`\`\`http
GET /votes/my-votes?page=1&limit=10
Authorization: Bearer <jwt_token>
\`\`\`

### User Endpoints

#### Get User by ID
\`\`\`http
GET /users/:id
Authorization: Bearer <jwt_token>
\`\`\`

## WebSocket Events

### Client to Server Events

#### Join Poll Room
\`\`\`javascript
socket.emit('joinPoll', pollId);
\`\`\`

#### Leave Poll Room
\`\`\`javascript
socket.emit('leavePoll', pollId);
\`\`\`

#### Subscribe to Poll Updates
\`\`\`javascript
socket.emit('subscribeToPollUpdates');
\`\`\`

### Server to Client Events

#### Poll Data
\`\`\`javascript
socket.on('pollData', (data) => {
  console.log('Poll data:', data.poll);
});
\`\`\`

#### Poll Updated
\`\`\`javascript
socket.on('pollUpdated', (data) => {
  console.log('Poll updated:', data.poll);
});
\`\`\`

#### Viewer Count Updates
\`\`\`javascript
socket.on('viewerJoined', (data) => {
  console.log('Viewers:', data.viewerCount);
});

socket.on('viewerLeft', (data) => {
  console.log('Viewers:', data.viewerCount);
});
\`\`\`

#### New Poll Created
\`\`\`javascript
socket.on('newPoll', (data) => {
  console.log('New poll:', data.poll);
});
\`\`\`

## Database Schema

### User
- `id` - Unique identifier
- `name` - User's display name
- `email` - Unique email address
- `passwordHash` - Hashed password
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp

### Poll
- `id` - Unique identifier
- `question` - Poll question
- `isPublished` - Publication status
- `userId` - Creator's user ID
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### PollOption
- `id` - Unique identifier
- `text` - Option text
- `pollId` - Associated poll ID

### Vote
- `id` - Unique identifier
- `userId` - Voter's user ID
- `pollOptionId` - Selected option ID
- `createdAt` - Vote timestamp

## Example Usage

### Using curl

1. **Register a user:**
   \`\`\`bash
   curl -X POST http://localhost:3000/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
   \`\`\`

2. **Create a poll:**
   \`\`\`bash
   curl -X POST http://localhost:3000/polls \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -d '{"question":"Favorite color?","options":["Red","Blue","Green"],"isPublished":true}'
   \`\`\`

3. **Vote on a poll:**
   \`\`\`bash
   curl -X POST http://localhost:3000/votes \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -d '{"pollOptionId":"OPTION_ID_HERE"}'
   \`\`\`

### Using the HTML Client

Open `examples/client.html` in your browser for a complete interactive example that demonstrates:
- User authentication
- Real-time poll joining
- Live vote updates
- WebSocket connection management

## Project Structure

\`\`\`
src/
├── controllers/          # Request handlers
│   ├── authController.js
│   ├── pollController.js
│   ├── userController.js
│   └── voteController.js
├── middleware/           # Express middleware
│   ├── auth.js          # JWT authentication
│   └── errorHandler.js  # Global error handling
├── routes/              # API routes
│   ├── auth.js
│   ├── polls.js
│   ├── users.js
│   └── votes.js
├── socket/              # WebSocket handling
│   └── socketHandler.js
├── lib/                 # Utilities
│   └── prisma.js       # Database client
└── index.js            # Application entry point

prisma/
└── schema.prisma       # Database schema

examples/
└── client.html         # Example client implementation
\`\`\`

## Development

### Available Scripts

- `npm run dev` - Start development server with auto-reload
- `npm start` - Start production server
- `npm run migrate` - Run database migrations
- `npm run generate` - Generate Prisma client
- `npm run studio` - Open Prisma Studio (database GUI)

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `PORT` | Server port (default: 3000) | No |
| `NODE_ENV` | Environment (development/production) | No |

## Security Features

- **Password Hashing**: bcryptjs with 12 salt rounds
- **JWT Authentication**: Secure token-based auth with 7-day expiry
- **Input Validation**: Comprehensive request validation
- **SQL Injection Protection**: Prisma ORM prevents SQL injection
- **CORS Configuration**: Configurable cross-origin requests
- **Rate Limiting**: Ready for rate limiting middleware

## Error Handling

The application includes comprehensive error handling:

- **Prisma Errors**: Database constraint violations, record not found
- **JWT Errors**: Invalid tokens, expired tokens
- **Validation Errors**: Missing fields, invalid data types
- **Authorization Errors**: Access denied, insufficient permissions
- **WebSocket Errors**: Connection issues, invalid events

## Deployment

### Environment Setup
1. Set production environment variables
2. Use a production PostgreSQL database
3. Set `NODE_ENV=production`
4. Use a strong JWT secret

### Database Migration
\`\`\`bash
npx prisma migrate deploy
\`\`\`

### Process Management
Consider using PM2 for production:
\`\`\`bash
npm install -g pm2
pm2 start src/index.js --name "polling-api"
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
