const { app, BrowserWindow, session, Menu } = require('electron');
const MIDI = ['midi', 'midiSysex'];
app.whenReady().then(() => {
  // Permite el acceso al controlador MIDI sin preguntar
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(MIDI.includes(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => MIDI.includes(perm));
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1360, height: 900, minWidth: 760, minHeight: 560, backgroundColor: '#1c0a13', title: 'Asistente Musical', icon: require('path').join(__dirname, 'app', 'icon.png'), autoHideMenuBar: true });
  w.loadFile('app/index.html');
});
app.on('window-all-closed', () => app.quit());
