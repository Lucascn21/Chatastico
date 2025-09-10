// config.js - Configuración centralizada del chat
export const CONFIG = {
  // Configuración de red
  NETWORK: {
    HOST: 'localhost',
    PORT: 3000
  },
  
  // Configuración de clientes
  CLIENT: {
    NICKNAME_PREFIX: 'Cliente',
    EXIT_COMMAND: 'exit'
  },
  
  // Comandos del chat
  COMMANDS: {
    PREFIX: '/',
    NICK: '/nick',
    LIST: '/list',
    HELP: '/help'
  },
  
  // Mensajes del sistema
  MESSAGES: {
    CONNECTED: '🟢 Conectado al chat! Escribe mensajes:',
    DISCONNECTING: '👋 Desconectando...',
    DISCONNECTED: '🔴 Cliente desconectado',
    PROMPT_INFO: '(Escribe "exit" para salir, /help para comandos)',
    DISCONNECT_BROADCAST: (nickname) => `${nickname} se ha desconectado del chat`,
    ERROR_SENDING: 'Error enviando a cliente:',
    ERROR_CONNECTION: 'Error de conexión:',
    
    // Mensajes de comandos
    NICK_CHANGED: (oldNick, newNick) => `Tu nick cambió de "${oldNick}" a "${newNick}"`,
    NICK_CHANGED_BROADCAST: (oldNick, newNick) => `${oldNick} cambió su nick a ${newNick}`,
    NICK_INVALID: 'Uso: /nick <nuevoNombre>',
    USERS_ONLINE: (count) => `👥 Usuarios conectados (${count}):`,
    HELP_TEXT: `📋 Comandos disponibles:
  /nick <nombre> - Cambiar tu nickname
  /list - Ver usuarios conectados  
  /help - Mostrar esta ayuda`
  },
  
  // Configuración de logging
  LOGGING: {
    ENABLED: true,
    FILE: './logs/chat.log',
    DETAILED: true, // Incluir detalles como IP, timestamp, etc.
    
    // Types de logging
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
    
    // Content messages estándar
    CONTENT: {
      USER_CONNECTED: 'connected',
      USER_DISCONNECTED: 'disconnected',
      SERVER_STARTING: (port) => `Servidor iniciado en puerto ${port}`,
      SERVER_STOPPING_SIGINT: 'Servidor cerrado por SIGINT',
      SERVER_STOPPING_SIGTERM: 'Servidor cerrado por SIGTERM'
    }
  },
  
  // Configuración del servidor
  SERVER: {
    MAX_CLIENTS: 100, // Por si quieres limitar
    HEARTBEAT_INTERVAL: 30000 // Para futuro ping/pong
  }
};

// Función helper para obtener la dirección completa
export const getServerAddress = () => {
  return `${CONFIG.NETWORK.HOST}:${CONFIG.NETWORK.PORT}`;
}