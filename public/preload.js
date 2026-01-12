const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 应用信息
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // 文件操作
  openFiles: (filePaths) => ipcRenderer.send('open-files', filePaths),
  saveText: () => ipcRenderer.send('save-text'),
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  showMessageDialog: (options) => ipcRenderer.invoke('show-message-dialog', options),
  
  // 监听事件
  onOpenFiles: (callback) => {
    const unsubscribe = (event, filePaths) => callback(filePaths);
    ipcRenderer.on('open-files', unsubscribe);
    return () => ipcRenderer.removeListener('open-files', unsubscribe);
  },
  
  onSaveText: (callback) => {
    const unsubscribe = () => callback();
    ipcRenderer.on('save-text', unsubscribe);
    return () => ipcRenderer.removeListener('save-text', unsubscribe);
  },
  
  // 移除监听器
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});