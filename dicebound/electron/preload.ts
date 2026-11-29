import { contextBridge, ipcRenderer } from 'electron';

// The renderer talks to the main process only through this bridge (no Node in the page).
contextBridge.exposeInMainWorld('dicebound', {
  isDesktop: true,
  saveRead: (name: string): Promise<string | null> => ipcRenderer.invoke('save:read', name),
  saveWrite: (name: string, text: string): Promise<void> => ipcRenderer.invoke('save:write', name, text),
  saveRemove: (name: string): Promise<void> => ipcRenderer.invoke('save:remove', name),
  setWindowMode: (mode: string): Promise<void> => ipcRenderer.invoke('window:mode', mode),
  quit: (): Promise<void> => ipcRenderer.invoke('app:quit'),
});
