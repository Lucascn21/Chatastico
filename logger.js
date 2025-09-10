// logger.js - Sistema de logging para el chat
import fs from 'fs';
import { CONFIG } from './config.js';

let logStream = null;

export const initLogger = () => {
  if (CONFIG.LOGGING.ENABLED) {
    try {
      logStream = fs.createWriteStream(CONFIG.LOGGING.FILE, { flags: 'a' });
      console.log(`📝 Logger iniciado: ${CONFIG.LOGGING.FILE}`);
    } catch (err) {
      console.error('Error iniciando logger:', err.message);
    }
  }
};

export const logMessage = (socket, nickname, message, type = 'MESSAGE') => {
  if (!logStream) return;
  
  try {
    const timestamp = new Date().toISOString();
    
    if (CONFIG.LOGGING.DETAILED) {
      const socketId = socket.remoteAddress && socket.remotePort 
        ? `${socket.remoteAddress}:${socket.remotePort}` 
        : 'unknown';
      
      const logEntry = `${timestamp} - Type: ${type} - Source: ${socketId} - User: ${nickname} - Content: ${message}\n`;
      logStream.write(logEntry);
    } else {
      const logEntry = `[${timestamp}] ${nickname}: ${message}\n`;
      logStream.write(logEntry);
    }
    console.dir('Mensaje logueado');
  } catch (err) {
    console.error('Error escribiendo log:', err.message);
  }
};

export const logServer = (message, type = 'SERVER') => {
  if (!logStream) return;
  
  try {
    const timestamp = new Date().toISOString();
    const logEntry = `${timestamp} - Type: ${type} - Source: SERVER - Content: ${message}\n`;
    logStream.write(logEntry);
  } catch (err) {
    console.error('Error escribiendo log del servidor:', err.message);
  }
};

export const closeLogger = () => {
  if (logStream) {
    logStream.end();
    console.log('📝 Logger cerrado');
  }
};

initLogger();
