
// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import Groq from "groq-sdk";
// import rateLimit from "express-rate-limit";
// import { MongoClient } from "mongodb";
// import multer from "multer";
// import fs from "fs";
// import { exec } from "child_process";
// import { promisify } from "util";

// dotenv.config();

// const execAsync = promisify(exec);

// const app = express();
// app.use(cors());
// app.use(express.json({ limit: "5mb" }));

// // Initialize Groq client
// const groq = new Groq({
//   apiKey: process.env.GROQ_API_KEY
// });

// // Initialize MongoDB
// const client = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017");
// let db;

// async function connectDB() {
//   try {
//     await client.connect();
//     db = client.db("chatbot");
//     console.log("✅ Connected to MongoDB");
//   } catch (error) {
//     console.error("❌ MongoDB connection failed:", error);
//     process.exit(1);
//   }
// }
// connectDB();

// // Rate limiter
// const chatLimiter = rateLimit({
//   windowMs: 1 * 60 * 1000,
//   max: 20,
//   message: { error: "Too many requests! Please wait a minute before sending more messages." },
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// // Storage for uploads
// const upload = multer({ dest: "uploads/" });

// // Ensure uploads directory exists
// if (!fs.existsSync("uploads")) {
//   fs.mkdirSync("uploads");
// }

// // Convert audio to MP3 using ffmpeg directly
// async function convertToMp3(inputPath) {
//   const outputPath = `${inputPath}.mp3`;
  
//   try {
//     const command = `ffmpeg -i "${inputPath}" -acodec libmp3lame -ab 128k "${outputPath}" -y`;
//     await execAsync(command);
//     console.log("✅ Audio converted to MP3");
//     return outputPath;
//   } catch (error) {
//     console.error("❌ Conversion error:", error);
//     throw new Error("Failed to convert audio file");
//   }
// }

// // Health check
// app.get("/health", (req, res) => {
//   res.json({
//     status: "healthy",
//     timestamp: new Date().toISOString(),
//     uptime: process.uptime(),
//     database: db ? "connected" : "disconnected"
//   });
// });

// // Chat endpoint with accent support
// app.post("/chat", chatLimiter, async (req, res) => {
//   try {
//     const { text, conversationHistory = [], userId = "anonymous", accent = "nigerian" } = req.body;
//     if (!text) return res.status(400).json({ error: "Text is required" });

//     // 🧠 Accent personalities
//     let systemPrompt;
//     switch (accent.toLowerCase()) {
//       case "british":
//         systemPrompt = "You are a polite and articulate British AI assistant. Use British English spelling and phrasing. Be witty and conversational.";
//         break;
//       case "american":
//         systemPrompt = "You are a friendly and upbeat American AI assistant. Use American English, idioms, and casual friendliness.";
//         break;
//       default:
//         systemPrompt = "You are a warm, helpful Nigerian AI assistant. Use Nigerian English expressions naturally when appropriate, and be relatable.";
//     }

//     const systemMessage = {
//       role: "system",
//       content: systemPrompt
//     };

//     const messages = [systemMessage, ...conversationHistory, { role: "user", content: text }];

//     const response = await groq.chat.completions.create({
//       model: "llama-3.3-70b-versatile",
//       messages,
//       temperature: 0.7,
//       max_tokens: 1024
//     });

//     const reply = response?.choices?.[0]?.message?.content || "I couldn't get a response.";

//     if (db) {
//       await db.collection("conversations").insertOne({
//         userId,
//         userMessage: text,
//         aiReply: reply,
//         accent,
//         timestamp: new Date(),
//         messageCount: conversationHistory.length + 1,
//         model: "llama-3.3-70b-versatile"
//       });
//     }

//     res.json({
//       reply,
//       conversationHistory: [...messages, { role: "assistant", content: reply }],
//       timestamp: new Date().toISOString()
//     });

//   } catch (err) {
//     console.error("Chat error:", err);
//     res.status(500).json({ error: "Server error", details: err.message });
//   }
// });

// // 🎙️ Voice endpoint with audio conversion and accent support
// app.post("/voice", upload.single("file"), async (req, res) => {
//   let originalPath = null;
//   let convertedPath = null;

//   try {
//     if (!req.file) return res.status(400).json({ error: "No file uploaded." });

//     originalPath = req.file.path;
//     const accent = req.body.accent || "nigerian";
//     console.log(`🎧 Received voice: ${req.file.originalname} (${req.file.mimetype}) - Accent: ${accent}`);

//     // Convert to MP3 first
//     console.log("🔄 Converting audio to MP3...");
//     convertedPath = await convertToMp3(originalPath);

//     // Transcribe with Groq Whisper using converted file
//     const transcription = await groq.audio.transcriptions.create({
//       file: fs.createReadStream(convertedPath),
//       model: "whisper-large-v3",
//       response_format: "text"
//     });

//     console.log("✅ Transcription result:", transcription);

//     // 🧠 Accent personalities
//     let systemPrompt;
//     switch (accent.toLowerCase()) {
//       case "british":
//         systemPrompt = "You are a polite and articulate British AI assistant. Use British English spelling and phrasing. Be witty and conversational.";
//         break;
//       case "american":
//         systemPrompt = "You are a friendly and upbeat American AI assistant. Use American English, idioms, and casual friendliness.";
//         break;
//       default:
//         systemPrompt = "You are a warm, helpful Nigerian AI assistant. Use Nigerian English expressions naturally when appropriate, and be relatable.";
//     }

//     // Pass transcription to chat logic
//     const text = transcription.trim();
//     const response = await groq.chat.completions.create({
//       model: "llama-3.3-70b-versatile",
//       messages: [
//         { role: "system", content: systemPrompt },
//         { role: "user", content: text }
//       ]
//     });

//     const reply = response?.choices?.[0]?.message?.content || "I couldn't get a response.";

//     // Save to DB
//     if (db) {
//       await db.collection("voiceChats").insertOne({
//         userVoiceText: text,
//         aiReply: reply,
//         accent,
//         timestamp: new Date(),
//         model: "llama-3.3-70b-versatile"
//       });
//     }

//     res.json({
//       transcription: text,
//       reply,
//       timestamp: new Date().toISOString()
//     });

//   } catch (error) {
//     console.error("Voice error:", error);
//     res.status(500).json({ error: error.message });
//   } finally {
//     // Clean up both temporary files
//     if (originalPath && fs.existsSync(originalPath)) {
//       fs.unlink(originalPath, () => {});
//     }
//     if (convertedPath && fs.existsSync(convertedPath)) {
//       fs.unlink(convertedPath, () => {});
//     }
//   }
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`✅ Health check: http://localhost:${PORT}/health`);
// });














import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import rateLimit from "express-rate-limit";
import multer from "multer";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

dotenv.config();
const execAsync = promisify(exec);

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// ⚠️ MongoDB disabled — no database used
console.log("⚠️ MongoDB disabled — chat history will NOT be saved");

// Rate limiter
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 20,
  message: { error: "Too many requests! Please wait a minute before sending more messages." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Storage for uploads
const upload = multer({ dest: "uploads/" });

// Ensure uploads directory exists
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// Convert audio to MP3 using ffmpeg
async function convertToMp3(inputPath) {
  const outputPath = `${inputPath}.mp3`;
  try {
    const command = `ffmpeg -i "${inputPath}" -acodec libmp3lame -ab 128k "${outputPath}" -y`;
    await execAsync(command);
    console.log("✅ Audio converted to MP3");
    return outputPath;
  } catch (error) {
    console.error("❌ Conversion error:", error);
    throw new Error("Failed to convert audio file");
  }
}

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: "disabled"
  });
});

// Chat endpoint with accent support
app.post("/chat", chatLimiter, async (req, res) => {
  try {
    const { text, conversationHistory = [], accent = "nigerian" } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    // 🧠 Accent personalities
    let systemPrompt;
    switch (accent.toLowerCase()) {
      case "british":
        systemPrompt = "You are a polite and articulate British AI assistant. Use British English spelling and phrasing. Be witty and conversational.";
        break;
      case "american":
        systemPrompt = "You are a friendly and upbeat American AI assistant. Use American English, idioms, and casual friendliness.";
        break;
      default:
        systemPrompt = "You are a warm, helpful Nigerian AI assistant. Use Nigerian English expressions naturally when appropriate, and be relatable.";
    }

    const systemMessage = { role: "system", content: systemPrompt };
    const messages = [systemMessage, ...conversationHistory, { role: "user", content: text }];

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.7,
      max_tokens: 1024
    });

    const reply = response?.choices?.[0]?.message?.content || "I couldn't get a response.";

    // ⚠️ Skipping DB saving

    res.json({
      reply,
      conversationHistory: [...messages, { role: "assistant", content: reply }],
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 🎙️ Voice endpoint with audio conversion and accent support
app.post("/voice", upload.single("file"), async (req, res) => {
  let originalPath = null;
  let convertedPath = null;

  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });

    originalPath = req.file.path;
    const accent = req.body.accent || "nigerian";
    console.log(`🎧 Received voice: ${req.file.originalname} (${req.file.mimetype}) - Accent: ${accent}`);

    // Convert to MP3
    console.log("🔄 Converting audio to MP3...");
    convertedPath = await convertToMp3(originalPath);

    // Transcribe with Groq Whisper
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(convertedPath),
      model: "whisper-large-v3",
      response_format: "text"
    });

    const text = transcription.trim();
    console.log("✅ Transcription result:", text);

    // 🧠 Accent personalities
    let systemPrompt;
    switch (accent.toLowerCase()) {
      case "british":
        systemPrompt = "You are a polite and articulate British AI assistant. Use British English spelling and phrasing. Be witty and conversational.";
        break;
      case "american":
        systemPrompt = "You are a friendly and upbeat American AI assistant. Use American English, idioms, and casual friendliness.";
        break;
      default:
        systemPrompt = "You are a warm, helpful Nigerian AI assistant. Use Nigerian English expressions naturally when appropriate, and be relatable.";
    }

    // Generate AI response
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ]
    });

    const reply = response?.choices?.[0]?.message?.content || "I couldn't get a response.";

    // ⚠️ Skipping DB saving

    res.json({
      transcription: text,
      reply,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Voice error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    // Clean up files
    if (originalPath && fs.existsSync(originalPath)) fs.unlink(originalPath, () => {});
    if (convertedPath && fs.existsSync(convertedPath)) fs.unlink(convertedPath, () => {});
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
});
