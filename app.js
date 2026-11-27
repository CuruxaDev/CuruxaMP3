const audioUrlInput = document.querySelector('#audio-url');
const linkForm = document.querySelector('#link-form');
const feedback = document.querySelector('#link-feedback');
const audioExtensions = new Set(['mp3', 'm4a', 'aac', 'ogg', 'oga', 'wav', 'flac', 'opus', 'webm']);

function isYouTubeLink(url) {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  return host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com');
}

function checkAudioLink(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return { ok: false, message: 'Introduce un enlace completo que empiece por https:// o http://.' };
  }
  if (!['https:', 'http:'].includes(url.protocol)) {
    return { ok: false, message: 'El enlace debe utilizar http:// o https://.' };
  }
  if (isYouTubeLink(url)) {
    return { ok: false, message: 'Los enlaces de YouTube todav\u00eda no est\u00e1n disponibles. Por ahora, Curuxa MP3 solo admite enlaces directos a archivos de audio.' };
  }
  const extension = url.pathname.split('.').pop().toLowerCase();
  if (!audioExtensions.has(extension)) {
    return { ok: false, message: 'No parece un enlace directo a un archivo de audio. Prueba con un archivo MP3, M4A, AAC, OGG, WAV o FLAC.' };
  }
  return { ok: true, message: `El enlace parece apuntar a un archivo .${extension}. La reproducci\u00f3n depender\u00e1 de que el servidor permita acceder al audio.` };
}

linkForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = checkAudioLink(audioUrlInput.value);
  feedback.textContent = result.message;
  feedback.classList.toggle('error', !result.ok);
  feedback.classList.toggle('success', result.ok);
  audioUrlInput.setAttribute('aria-invalid', String(!result.ok));
});

document.querySelectorAll('[data-focus-url]').forEach((button) => {
  button.addEventListener('click', () => {
    audioUrlInput.focus();
    audioUrlInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.info('No se pudo activar el modo sin conexi\u00f3n:', error);
    });
  });
}
