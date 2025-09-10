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
  
  // Mensajes del sistema
  MESSAGES: {
    CONNECTED: '🟢 Conectado al chat! Escribe mensajes:',
    DISCONNECTING: '👋 Desconectando...',
    DISCONNECTED: '🔴 Cliente desconectado',
    PROMPT_INFO: '(Escribe "exit" para salir)',
    DISCONNECT_BROADCAST: (nickname) => `${nickname} se ha desconectado del chat`,
    ERROR_SENDING: 'Error enviando a cliente:',
    ERROR_CONNECTION: 'Error de conexión:'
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