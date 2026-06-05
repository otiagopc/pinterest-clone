import { setupDragDropZone } from '../utils/dom.js';
import { mediaStorage } from '../storage/storage.js';
import { getDefaultSubtype } from '../utils/helpers.js';

// configurar drag e drop de audio
export function setupAudioDragDropZones() {
  setupDragDropZone("audioDropZone", "audioFileInput", "audioPreview");
}

// configurar visualizacao de edicao de audio
export function setupEditAudioDragDropZones(pin) {
  const subtype = pin.subtype || getDefaultSubtype(pin.type);

  if (subtype === "upload") {
    setupDragDropZone("editAudioDropZone", "editAudioFileInput", "editAudioPreview");
    if (pin.audioUrl) {
      const preview = document.getElementById("editAudioPreview");
      if (preview) {
        preview.style.display = "block";
        if (pin.audioUrl.startsWith("db://")) {
          preview.innerHTML = `<span style="color:var(--accent-color);">[ÁUDIO SALVO]</span>`;
        } else {
          preview.innerHTML = `<span style="color:var(--accent-color);">[LINK DE ÁUDIO SALVO]</span>`;
        }
      }
    }
  } else if (subtype === "voice") {
    setupEditVoiceRecorder();
  }
}

// inicializar gravador de voz generico
function initVoiceRecorderUI(recBtnId, statusDivId, urlInputId) {
  const recBtn = document.getElementById(recBtnId);
  const statusDiv = document.getElementById(statusDivId);
  if (!recBtn || !statusDiv) return;

  let localMediaRecorder = null;
  let localAudioChunks = [];
  let localRecordingInterval = null;
  let localRecordingSeconds = 0;
  const MAX_RECORDING_SECONDS = 15;

  recBtn.onclick = () => {
    if (localMediaRecorder && localMediaRecorder.state === "recording") {
      stopRecording();
    } else {
      startRecording();
    }
  };

  function startRecording() {
    localAudioChunks = [];
    localRecordingSeconds = 0;
    statusDiv.textContent = "SOLICITANDO ACESSO AO MICROFONE...";

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        localMediaRecorder = new MediaRecorder(stream);
        localMediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            localAudioChunks.push(event.data);
          }
        };

        localMediaRecorder.onstop = () => {
          stream.getTracks().forEach(track => track.stop());

          const audioBlob = new Blob(localAudioChunks, { type: "audio/webm" });
          statusDiv.textContent = "SALVANDO NO BANCO DE DADOS LOCAL...";
          
          mediaStorage.saveMedia(audioBlob).then(key => {
            const dbUrl = "db://" + key;
            const inputEl = document.getElementById(urlInputId);
            if (inputEl) {
              inputEl.value = dbUrl;
              inputEl.dispatchEvent(new Event('change', { bubbles: true }));
              inputEl.dispatchEvent(new CustomEvent('dbUrlSaved', { detail: { dbUrl } }));
            }
            statusDiv.innerHTML = `<span style="color:var(--accent-color);">[NOTA DE VOZ GRAVADA COM SUCESSO]</span>`;
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
            recBtn.style.borderColor = "var(--border-color)";
          }).catch(err => {
            console.error("Erro ao salvar áudio gravado:", err);
            statusDiv.textContent = "ERRO AO SALVAR ÁUDIO";
            recBtn.innerHTML = `[🎙️ GRAVAR NOTA DE VOZ]`;
          });
        };

        localMediaRecorder.start();
        recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (0s)]`;
        recBtn.style.borderColor = "var(--heart-active)";
        statusDiv.textContent = "GRAVANDO... MÁXIMO 15 SEGUNDOS.";

        localRecordingInterval = setInterval(() => {
          localRecordingSeconds++;
          recBtn.innerHTML = `<span class="voice-recording-dot"></span> [■ PARAR GRAVAÇÃO (${localRecordingSeconds}s)]`;
          if (localRecordingSeconds >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
        }, 1000);
      })
      .catch(err => {
        console.error("Erro ao acessar microfone:", err);
        statusDiv.textContent = "ACESSO NEGADO AO MICROFONE OU NÃO DISPONÍVEL";
      });
  }

  function stopRecording() {
    if (localMediaRecorder && localMediaRecorder.state === "recording") {
      localMediaRecorder.stop();
    }
    if (localRecordingInterval) {
      clearInterval(localRecordingInterval);
      localRecordingInterval = null;
    }
  }
}

// configurar gravador de voz para criacao
export function setupVoiceRecorder() {
  initVoiceRecorderUI("voiceRecBtn", "voiceRecStatus", "createAudioUrl");
}

// configurar gravador de voz para edicao
export function setupEditVoiceRecorder() {
  initVoiceRecorderUI("editVoiceRecBtn", "editVoiceRecStatus", "editAudioUrl");
}
