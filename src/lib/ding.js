// Yönetim panelinin bildirim sesi. Tarayıcı, sayfaya ilk dokunuştan önce ses çalmaya izin vermez;
// bu yüzden ses ilk tıklamada ya da tuşta açılır.
let audio = null;
const context = () => {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  return audio;
};

export const unlock = () => {
  try {
    const ctx = context();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* ses desteklenmiyor */ }
  document.removeEventListener('click', unlock);
  document.removeEventListener('keydown', unlock);
};
document.addEventListener('click', unlock);
document.addEventListener('keydown', unlock);

// Bütün panel için tek ayar (Sohbetler ve Ayarlar sayfalarındaki düğme)
export const soundOn = () => localStorage.getItem('adminChatSound') !== 'off';
export const setSound = (on) => localStorage.setItem('adminChatSound', on ? 'on' : 'off');

// İki tonlu kısa ses
export const ding = () => {
  try {
    const ctx = context();
    if (ctx.state === 'suspended') return;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.35, ctx.currentTime);
    out.connect(ctx.destination);
    [[880, 0, 0.12], [1100, 0.13, 0.1]].forEach(([freq, delay, dur]) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain(); const at = ctx.currentTime + delay;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(1, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
      osc.connect(gain); gain.connect(out);
      osc.start(at); osc.stop(at + dur + 0.05);
    });
  } catch { /* ses desteklenmiyor */ }
};
