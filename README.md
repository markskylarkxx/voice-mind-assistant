# 🎙️ Voice Mind Assistant

A modern, intelligent voice-enabled chatbot that supports both text and voice interactions with multi-accent AI personalities. Built with Node.js, Express, MongoDB, and powered by Groq's LLaMA and Whisper models.

## ✨ Features

- 🎤 **Voice Recognition**: Record and transcribe audio using Groq's Whisper AI
- 💬 **Text Chat**: Traditional text-based conversations
- 🌍 **Multi-Accent Support**: Choose between Nigerian, British, or American AI personalities
- 🧠 **Intelligent Responses**: Powered by LLaMA 3.3 70B model via Groq
- 📊 **Conversation History**: All interactions saved to MongoDB
- ⚡ **Rate Limiting**: Built-in protection against spam
- 🎨 **Modern UI**: Clean, responsive interface with smooth animations

## 🛠️ Tech Stack

**Backend:**
- Node.js & Express.js
- Groq SDK (LLaMA 3.3 & Whisper)
- MongoDB for data persistence
- FFmpeg for audio conversion
- Multer for file uploads

**Frontend:**
- Vanilla JavaScript
- Modern CSS3 with animations
- Web Audio API for recording

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community)
- **FFmpeg** - Required for audio conversion
- **Groq API Key** - [Get yours here](https://console.groq.com/)

### Installing FFmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install ffmpeg
```

**Windows:**
Download from [ffmpeg.org](https://ffmpeg.org/download.html) and add to PATH

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/markskylarkxx/voice-mind-assistant.git
cd voice-mind-assistant
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
touch .env
```

### 3. Configure Environment Variables

Edit the `.env` file and add:

```env
GROQ_API_KEY=your_groq_api_key_here
MONGODB_URI=mongodb://localhost:27017
PORT=5000
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# macOS/Linux
mongod

# Or if installed via Homebrew
brew services start mongodb-community
```

### 5. Start the Backend Server

```bash
npm start
```

You should see:
```
🚀 Server running on port 5000
✅ Health check: http://localhost:5000/health
✅ Connected to MongoDB
```

### 6. Open the Frontend

```bash
# From the project root
cd frontend

# Open index.html in your browser
open index.html
# or simply double-click the index.html file
```

## 📁 Project Structure

```
voice-mind-assistant/
├── backend/
│   ├── index.js              # Main server file
│   ├── package.json          # Dependencies
│   ├── .env                  # Environment variables
│   └── uploads/              # Temporary audio files (auto-created)
│
└── frontend/
    ├── index.html            # Main HTML file
    ├── styles.css            # Styling
    └── main.js               # Client-side logic
```

## 🎯 Usage

### Text Chat
1. Type your message in the input field
2. Press Enter or click "Send"
3. Wait for the AI response

### Voice Chat
1. Click "🎤 Start Recording"
2. Speak your message clearly
3. Click "⏹ Stop" when finished
4. The audio will be transcribed and processed automatically

### Changing Accents
1. Use the dropdown menu to select:
   - 🇳🇬 **Nigerian**: Warm, relatable, uses Nigerian expressions
   - 🇬🇧 **British**: Polite, articulate, uses British English
   - 🇺🇸 **American**: Friendly, upbeat, uses American idioms

## 🔧 API Endpoints

### Health Check
```http
GET /health
```
Returns server status and uptime.

### Text Chat
```http
POST /chat
Content-Type: application/json

{
  "text": "Hello, how are you?",
  "accent": "nigerian",
  "userId": "optional-user-id",
  "conversationHistory": []
}
```

### Voice Chat
```http
POST /voice
Content-Type: multipart/form-data

file: audio.webm
accent: nigerian
```

## 📊 Database Schema

### Conversations Collection
```javascript
{
  userId: String,
  userMessage: String,
  aiReply: String,
  accent: String,
  timestamp: Date,
  messageCount: Number,
  model: String
}
```

### VoiceChats Collection
```javascript
{
  userVoiceText: String,
  aiReply: String,
  accent: String,
  timestamp: Date,
  model: String
}
```

## ⚙️ Configuration

### Rate Limiting
Default: 20 requests per minute per IP
To modify, edit in `backend/index.js`:
```javascript
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,  // 1 minute
  max: 20,                   // 20 requests
});
```

### Audio Settings
The app converts webm audio to MP3 at 128kbps before processing.
To adjust, modify in `backend/index.js`:
```javascript
const command = `ffmpeg -i "${inputPath}" -acodec libmp3lame -ab 128k "${outputPath}" -y`;
```

## 🐛 Troubleshooting

### "Cannot connect to server"
- Ensure backend is running on port 5000
- Check if MongoDB is running
- Verify GROQ_API_KEY is set correctly

### "Mic access denied"
- Allow microphone permissions in your browser
- Chrome: Settings → Privacy → Site Settings → Microphone

### "FFmpeg not found"
- Verify FFmpeg installation: `ffmpeg -version`
- Add FFmpeg to system PATH if needed

### "MongoDB connection failed"
- Start MongoDB service
- Check if port 27017 is available
- Verify MONGODB_URI in .env

## 🔒 Security Notes

- Never commit your `.env` file to version control
- Add `.env` to `.gitignore`
- Use environment variables for all sensitive data
- Consider adding authentication for production use

## 📝 Dependencies

### Backend
```json
{
  "express": "^5.1.0",
  "groq-sdk": "latest",
  "mongodb": "latest",
  "multer": "latest",
  "express-rate-limit": "latest",
  "cors": "latest",
  "dotenv": "latest"
}
```

### System
- FFmpeg (audio conversion)
- MongoDB (data storage)

## 🚀 Future Enhancements

- [ ] Text-to-Speech for AI responses
- [ ] User authentication and profiles
- [ ] Conversation export feature
- [ ] Multiple language support
- [ ] Voice activity detection
- [ ] Custom voice models
- [ ] Mobile app version

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 👤 Author

Created with ❤️ by Kenechukwu Mark

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support, email kenechukwumark@example.com or open an issue on GitHub.

---

**Built with:**
- [Groq](https://groq.com/) - AI inference
- [MongoDB](https://www.mongodb.com/) - Database
- [Express.js](https://expressjs.com/) - Backend framework
- [FFmpeg](https://ffmpeg.org/) - Audio processing