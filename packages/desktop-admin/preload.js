/**
 * FieldX Desktop Admin - Preload Script
 * 
 * This script runs before the web page is loaded and has access to both
 * Node.js APIs and the DOM. It's used to expose safe APIs to the renderer process.
 * 
 * @module preload
 */

const { contextBridge, ipcRenderer } = require('electron');

/**
 * Expose protected methods that allow the renderer process to use
 * ipcRenderer without exposing the entire object
 */
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Platform information
   */
  platform: process.platform,
  
  /**
   * App version
   */
  version: require('./package.json').version,
  
  /**
   * Check if running in Electron
   */
  isElectron: true,
  
  /**
   * Send message to main process
   * @param {string} channel - The channel name
   * @param {any} data - The data to send
   */
  send: (channel, data) => {
    // Whitelist channels
    const validChannels = ['app-info', 'window-control'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  
  /**
   * Receive message from main process
   * @param {string} channel - The channel name
   * @param {Function} func - The callback function
   */
  receive: (channel, func) => {
    const validChannels = ['app-info-reply', 'window-control-reply'];
    if (validChannels.includes(channel)) {
      // Deliberately strip event as it includes `sender`
      ipcRenderer.on(channel, (event, ...args) => func(...args));
    }
  },
  
  /**
   * Invoke a method in the main process and wait for result
   * @param {string} channel - The channel name
   * @param {any} data - The data to send
   * @returns {Promise<any>} The result from main process
   */
  invoke: async (channel, data) => {
    const validChannels = ['get-app-info'];
    if (validChannels.includes(channel)) {
      return await ipcRenderer.invoke(channel, data);
    }
  }
});

/**
 * Log that preload script has loaded
 */
console.log('FieldX Desktop Admin - Preload script loaded');

