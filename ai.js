import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import { CONFIG } from "./config.js";

let genAI = null;
let model = null;

let isProcessing = false;

export const initAI = () => {
  if (!CONFIG.AI.ENABLED || !CONFIG.AI.API_KEY) {
    console.log("🐱 CatBot deshabilitado o sin API key");
    return false;
  }

  try {
    genAI = new GoogleGenerativeAI(CONFIG.AI.API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("🐱 CatBot iniciado con Gemini");
    return true;
  } catch (err) {
    console.error("Error iniciando CatBot:", err.message);
    return false;
  }
};

const getContextFromLog = () => {
  try {
    const logContent = fs.readFileSync(CONFIG.LOGGING.FILE, "utf8");
    const lines = logContent.trim().split("\n");

    const messageLines = lines
      .filter((line) => line.includes("Type: MESSAGE"))
      .slice(-CONFIG.AI.MAX_HISTORY);

    return messageLines.map((line) => {
      const userMatch = line.match(/User: ([^-]+)/);
      const contentMatch = line.match(/Content: (.+)$/);

      return {
        nickname: userMatch ? userMatch[1].trim() : "Unknown",
        message: contentMatch ? contentMatch[1].trim() : "",
      };
    });
  } catch (err) {
    console.log("Error leyendo historial para CatBot:", err.message);
    return [];
  }
};

const shouldRespond = (message, sender) => {
  if (sender === CONFIG.AI.NICKNAME) return false;
  
  if (message.startsWith('/')) return false;
  
  return true;
};

const generateResponse = async (currentMessage) => {
  if (!model) return null;

  const prompt = `Eres CatBot 🐱, un traductor felino que convierte mensajes humanos a emojis con temática de GATOS. 

TU MISIÓN: Interpretar el mensaje del usuario y responder SOLO con emojis que reflejen:
- La ESENCIA del mensaje desde la perspectiva de un gato
- Las EMOCIONES pero con actitud felina
- Las ACCIONES traducidas al mundo gatuno

LIBERTAD CREATIVA:
- Usa CUALQUIER emoji que consideres apropiado
- Sé creativo e improvisador
- Combina emojis de forma original
- No te limites a una lista predefinida

EJEMPLOS de tu estilo:
- "estoy feliz" → 😸🎉💫
- "tengo hambre" → 😿🍽️🐟
- "voy a dormir" → 😴🐱💤
- "hace frío" → 🥶😾❄️
- "estoy trabajando" → 😼💻🐾
- "hola" → 😺👋🐾
- "me aburro" → 😾💤🎯

REGLAS:
- SOLO emojis, sin texto
- Máximo 8 emojis
- Siempre incluye al menos UN emoji de gato cuando sea apropiado
- Si no entiendes: 😿❓

Mensaje del humano: "${currentMessage}"

Respuesta felina:`;

  try {
    const result = await model.generateContent(prompt);
    let response = result.response.text().trim();
    
    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
    const emojis = response.match(emojiRegex);
    
    if (emojis && emojis.length > 0) {
      return emojis.slice(0, 8).join('');
    }
    
    return "😿❓";
  } catch (err) {
    console.error("Error generando respuesta CatBot:", err.message);
    return null;
  }
};

export const processMessage = async (
  message,
  sender,
  currentUsers,
  broadcastFunction
) => {
  if (!CONFIG.AI.ENABLED || !model) return;

  if (!shouldRespond(message, sender, currentUsers)) return;

  if (isProcessing) {
    console.log(`🐱 CatBot ocupado, ignorando mensaje de ${sender}: "${message}"`);
    return;
  }

  try {
    isProcessing = true;

    const context = getContextFromLog();

    broadcastFunction(CONFIG.AI.NICKNAME, "🐱 miau...");

    const response = await generateResponse(message, sender, context);

    if (response && response.trim()) {
      broadcastFunction(CONFIG.AI.NICKNAME, response.trim());

      try {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] User: ${CONFIG.AI.NICKNAME} - Content: ${response.trim()} - Type: ${CONFIG.LOGGING.TYPES.MESSAGE}\n`;
        fs.appendFileSync(CONFIG.LOGGING.FILE, logEntry);
      } catch (logErr) {
        console.log("Error logging CatBot response:", logErr.message);
      }
    }
  } catch (err) {
    console.error("Error procesando mensaje para CatBot:", err.message);
  } finally {
    isProcessing = false;
  }
};

initAI();
