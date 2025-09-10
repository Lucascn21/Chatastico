import dotenv from 'dotenv';
dotenv.config();

export const CONFIG = {
  NETWORK: {
    HOST: 'localhost',
    PORT: 3000
  },
  
  CLIENT: {
    NICKNAME_PREFIX: 'Cliente',
    EXIT_COMMAND: 'exit'
  },
  
  AI: {
    ENABLED: process.env.AI_ENABLED === 'true',
    API_KEY: process.env.GEMINI_API_KEY,
    NICKNAME: '� CatBot',
    RESPONSE_DELAY: parseInt(process.env.AI_RESPONSE_DELAY) || 2000,
    MAX_HISTORY: parseInt(process.env.AI_MAX_HISTORY) || 20,
    TRIGGERS: ['@bot', '@chatbot', 'chatbot', 'bot', 'ayuda', 'help'],
  },
  
  COMMANDS: {
    PREFIX: '/',
    NICK: '/nick',
    LIST: '/list',
    HELP: '/help'
  },
  
  MESSAGES: {
    CONNECTED: '🟢 Conectado al chat! Escribe mensajes:',
    DISCONNECTING: '👋 Desconectando...',
    DISCONNECTED: '🔴 Cliente desconectado',
    PROMPT_INFO: '(Escribe "exit" para salir, /help para comandos)',
    DISCONNECT_BROADCAST: (nickname) => `${nickname} se ha desconectado del chat`,
    ERROR_SENDING: 'Error enviando a cliente:',
    ERROR_CONNECTION: 'Error de conexión:',
    
    NICK_CHANGED: (oldNick, newNick) => `Tu nick cambió de "${oldNick}" a "${newNick}"`,
    NICK_CHANGED_BROADCAST: (oldNick, newNick) => `${oldNick} cambió su nick a ${newNick}`,
    NICK_INVALID: 'Uso: /nick <nuevoNombre>',
    USERS_ONLINE: (count) => `👥 Usuarios conectados (${count}):`,
    HELP_TEXT: `📋 Comandos disponibles:
  /nick <nombre> - Cambiar tu nickname
  /list - Ver usuarios conectados  
  /help - Mostrar esta ayuda`
  },
  
  LOGGING: {
    ENABLED: true,
    FILE: './logs/chat.log',
    DETAILED: true,
    
    TYPES: {
      CONNECT: 'CONNECT',
      DISCONNECT: 'DISCONNECT',
      MESSAGE: 'MESSAGE',
      COMMAND_NICK: 'NICK_CHANGE',
      COMMAND_LIST: 'LIST_USERS', 
      COMMAND_HELP: 'HELP_REQUEST',
      COMMAND_UNKNOWN: 'UNKNOWN_CMD',
      SERVER_START: 'START',
      SERVER_STOP: 'STOP',
      ERROR: 'ERROR'
    },
    
    CONTENT: {
      USER_CONNECTED: 'connected',
      USER_DISCONNECTED: 'disconnected',
      SERVER_STARTING: (port) => `Servidor iniciado en puerto ${port}`,
      SERVER_STOPPING_SIGINT: 'Servidor cerrado por SIGINT',
      SERVER_STOPPING_SIGTERM: 'Servidor cerrado por SIGTERM'
    }
  },
};

export const getServerAddress = () => {
  return `${CONFIG.NETWORK.HOST}:${CONFIG.NETWORK.PORT}`;
}