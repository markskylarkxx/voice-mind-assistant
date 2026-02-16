// // DOM Elements
// const chatContainer = document.getElementById("chat-container");
// const startBtn = document.getElementById("startBtn");
// const stopBtn = document.getElementById("stopBtn");
// const sendText = document.getElementById("sendText");
// const textInput = document.getElementById("textInput");
// const accentSelect = document.getElementById("accent");
// const logs = document.getElementById("logs");

// // State
// let mediaRecorder = null;
// let audioChunks = [];

// // API Configuration
// const API_BASE_URL = "http://localhost:5000";

// /**
//  * Log a message to the logs section with timestamp
//  */
// function log(message) {
//   const time = new Date().toLocaleTimeString();
//   logs.innerHTML += `[${time}] ${message}<br>`;
//   logs.scrollTop = logs.scrollHeight;
// }

// /**
//  * Add a message to the chat container
//  */
// function addMessage(content, sender) {
//   const msg = document.createElement("div");
//   msg.className = `message ${sender}`;
//   msg.textContent = content;
//   chatContainer.appendChild(msg);
//   chatContainer.scrollTop = chatContainer.scrollHeight;
// }

// /**
//  * Send audio blob to server for transcription and processing
//  */
// async function sendAudio(blob) {
//   const formData = new FormData();
//   formData.append("file", blob, "recording.webm");
//   formData.append("accent", accentSelect.value);

//   log("🎧 Sending voice to server...");
  
//   try {
//     const response = await fetch(`${API_BASE_URL}/voice`, {
//       method: "POST",
//       body: formData,
//     });

//     if (!response.ok) {
//       const errorData = await response.json().catch(() => ({}));
//       log(`❌ Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
//       return;
//     }

//     const data = await response.json();
//     log(`✅ Transcription: "${data.transcription}"`);
//     addMessage(data.reply, "assistant");
//   } catch (error) {
//     log(`❌ Voice send error: ${error.message}`);
//     addMessage("Sorry, I couldn't process your voice message. Please try again.", "assistant");
//   }
// }

// /**
//  * Send text message to server
//  */
// async function sendTextMessage(text) {
//   if (!text) return;

//   addMessage(text, "user");
//   log("💬 Sending text message...");

//   try {
//     const res = await fetch(`${API_BASE_URL}/chat`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         text,
//         accent: accentSelect.value
//       }),
//     });

//     if (!res.ok) {
//       const errorData = await res.json().catch(() => ({}));
//       log(`❌ Error: ${res.status} - ${errorData.error || 'Unknown error'}`);
//       return;
//     }

//     const data = await res.json();
//     addMessage(data.reply, "assistant");
//     log("✅ Chat response received");
//   } catch (err) {
//     log(`❌ Chat error: ${err.message}`);
//     addMessage("Sorry, I couldn't process your message. Please try again.", "assistant");
//   }
// }

// /**
//  * Start recording audio
//  */
// async function startRecording() {
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     mediaRecorder = new MediaRecorder(stream);
//     audioChunks = [];

//     mediaRecorder.ondataavailable = (event) => {
//       if (event.data.size > 0) {
//         audioChunks.push(event.data);
//       }
//     };

//     mediaRecorder.onstop = async () => {
//       const blob = new Blob(audioChunks, { type: "audio/webm" });
//       addMessage("🎤 (voice message sent)", "user");
//       await sendAudio(blob);
      
//       // Stop all audio tracks to release microphone
//       stream.getTracks().forEach(track => track.stop());
//     };

//     mediaRecorder.start();
//     log("🎙️ Recording started...");
//     startBtn.disabled = true;
//     stopBtn.disabled = false;
//   } catch (err) {
//     log(" Mic access denied: " + err.message);
//     alert("Microphone access is required for voice recording. Please allow microphone access and try again.");
//   }
// }

// /**
//  * Stop recording audio
//  */
// function stopRecording() {
//   if (mediaRecorder && mediaRecorder.state === "recording") {
//     mediaRecorder.stop();
//     log("⏹ Recording stopped");
//     startBtn.disabled = false;
//     stopBtn.disabled = true;
//   }
// }

// /**
//  * Handle text input send
//  */
// function handleTextSend() {
//   const text = textInput.value.trim();
//   if (!text) return;
  
//   textInput.value = "";
//   sendTextMessage(text);
// }

// // Event Listeners
// startBtn.addEventListener("click", startRecording);
// stopBtn.addEventListener("click", stopRecording);
// sendText.addEventListener("click", handleTextSend);

// // Allow Enter key to send message
// textInput.addEventListener("keypress", (e) => {
//   if (e.key === "Enter") {
//     handleTextSend();
//   }
// });

// // Log accent changes
// accentSelect.addEventListener("change", () => {
//   log(`🌍 Accent changed to: ${accentSelect.value}`);
// });

// // Check server health on load
// async function checkServerHealth() {
//   try {
//     const response = await fetch(`${API_BASE_URL}/health`);
//     if (response.ok) {
//       const data = await response.json();
//       log(`✅ Connected to server (${data.status})`);
//     } else {
//       log("⚠️ Server is running but returned an error");
//     }
//   } catch (error) {
//     log("❌ Cannot connect to server. Make sure the backend is running.");
//   }
// }

// // Initialize
// window.addEventListener("DOMContentLoaded", () => {
//   log("🚀 Voice Mind Assistant loaded");
//   checkServerHealth();
// });



// DOM Elements
const chatContainer = document.getElementById("chat-container");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const sendText = document.getElementById("sendText");
const textInput = document.getElementById("textInput");
const accentSelect = document.getElementById("accent");
const logs = document.getElementById("logs");

// State
let mediaRecorder = null;
let audioChunks = [];

// API Configuration
const API_BASE_URL = "http://localhost:5000";

/**
 * Log a message to the logs section with timestamp
 */
function log(message) {
  const time = new Date().toLocaleTimeString();
  logs.innerHTML += `[${time}] ${message}<br>`;
  logs.scrollTop = logs.scrollHeight;
}

/**
 * Add a message to the chat container
 */
function addMessage(content, sender) {
  const msg = document.createElement("div");
  msg.className = `message ${sender}`;
  msg.textContent = content;
  chatContainer.appendChild(msg);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

/**
 * Send audio blob to server for transcription and AI response
 */
async function sendAudio(blob) {
  const formData = new FormData();
  formData.append("file", blob, "recording.webm");
  formData.append("accent", accentSelect.value);

  log("🎧 Sending voice to server...");

  try {
    const response = await fetch(`${API_BASE_URL}/voice`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      log(`❌ Error: ${response.status} - ${errorData.error || "Unknown error"}`);
      return;
    }

    const data = await response.json();
    // Display transcription as user message
    addMessage(`🎤 You said: "${data.transcription}"`, "user");
    // Display AI reply
    addMessage(data.reply, "assistant");
    log("✅ Voice response received");

  } catch (error) {
    log(`❌ Voice send error: ${error.message}`);
    addMessage("Sorry, I couldn't process your voice message.", "assistant");
  }
}

/**
 * Send text message to server
 */
async function sendTextMessage(text) {
  if (!text) return;

  addMessage(text, "user");
  log("💬 Sending text message...");

  try {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        accent: accentSelect.value
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      log(`❌ Error: ${res.status} - ${errorData.error || "Unknown error"}`);
      return;
    }

    const data = await res.json();
    addMessage(data.reply, "assistant");
    log("✅ Chat response received");

  } catch (err) {
    log(`❌ Chat error: ${err.message}`);
    addMessage("Sorry, I couldn't process your message.", "assistant");
  }
}

/**
 * Start recording audio
 */
async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunks, { type: "audio/webm" });
      await sendAudio(blob);
      // Stop all audio tracks to release microphone
      stream.getTracks().forEach(track => track.stop());
    };

    mediaRecorder.start();
    log("🎙️ Recording started...");
    startBtn.disabled = true;
    stopBtn.disabled = false;
  } catch (err) {
    log("❌ Mic access denied: " + err.message);
    alert("Microphone access is required. Please allow microphone access and try again.");
  }
}

/**
 * Stop recording audio
 */
function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    log("⏹ Recording stopped");
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
}

/**
 * Handle text input send
 */
function handleTextSend() {
  const text = textInput.value.trim();
  if (!text) return;

  textInput.value = "";
  sendTextMessage(text);
}

// Event Listeners
startBtn.addEventListener("click", startRecording);
stopBtn.addEventListener("click", stopRecording);
sendText.addEventListener("click", handleTextSend);
textInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleTextSend();
});
accentSelect.addEventListener("change", () => log(`🌍 Accent changed to: ${accentSelect.value}`));

// Check server health on load
async function checkServerHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (response.ok) {
      const data = await response.json();
      log(`✅ Connected to server (${data.status})`);
    } else {
      log("⚠️ Server is running but returned an error");
    }
  } catch (error) {
    log("❌ Cannot connect to server. Make sure the backend is running.");
  }
}

// Initialize
window.addEventListener("DOMContentLoaded", () => {
  log("🚀 Voice Mind Assistant loaded");
  checkServerHealth();
});
