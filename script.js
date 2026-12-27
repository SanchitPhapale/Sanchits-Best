/* ============================================
   Sanchit's Best - Premium Music Website
   Your Personal Premium Music Collection
   ============================================ */

// ============================================
// SONGS ARRAY - Add your songs here
// ============================================
const songs = [
  {
    title: "",
    duration: "",
    file: "",
  },

  {
    title: "",
    duration: "",
    file: "",
  },
   .........
   .........
];

// ============================================
// DOM Elements
// ============================================
const passwordScreen = document.getElementById("password-screen");
const mainApp = document.getElementById("main-app");
const passwordInput = document.getElementById("password-input");
const togglePassword = document.getElementById("toggle-password");
const unlockBtn = document.getElementById("unlock-btn");
const errorMessage = document.getElementById("error-message");
const eyeIcon = document.querySelector(".eye-icon");
const eyeOffIcon = document.querySelector(".eye-off-icon");

// Navbar elements
const searchInput = document.getElementById("search-input");
const songCount = document.getElementById("song-count");
const sortBtn = document.getElementById("sort-btn");
const sortDropdown = document.querySelector(".sort-dropdown");
const sortMenu = document.getElementById("sort-menu");
const themeToggle = document.getElementById("theme-toggle");
const sunIcon = document.querySelector(".sun-icon");
const moonIcon = document.querySelector(".moon-icon");
const navVinyl = document.querySelector(".nav-vinyl");

// Playlist elements
const playlist = document.getElementById("playlist");
const emptyState = document.getElementById("empty-state");

// Mini player elements
const miniPlayer = document.getElementById("mini-player");
const miniCd = document.getElementById("mini-cd");
const miniSongName = document.getElementById("mini-song-name");
const miniCurrentTime = document.getElementById("mini-current-time");
const miniDuration = document.getElementById("mini-duration");
const miniPlayBtn = document.getElementById("mini-play-btn");
const playIcon = document.querySelector(".mini-play-btn .play-icon");
const pauseIcon = document.querySelector(".mini-play-btn .pause-icon");
const waveformCanvas = document.getElementById("waveform-canvas");
const progressFill = document.getElementById("progress-fill");

// Download popup elements
const downloadPopup = document.getElementById("download-popup");
const popupSongName = document.getElementById("popup-song-name");
const popupCancel = document.getElementById("popup-cancel");
const popupDownloadBtn = document.getElementById("popup-download");

// ============================================
// Share Elements
// ============================================

const shareBtn = document.getElementById("share-btn");
const sharePopup = document.getElementById("share-popup");
const shareClose = document.getElementById("share-close");
const copyShareLink = document.getElementById("copy-share-link");
const nativeShareBtn = document.getElementById("native-share-btn");
const copySuccess = document.getElementById("copy-success");

const SHARE_URL = "https://sanchitsbest.netlify.app/";

// ============================================
// Constants
// ============================================

// Generate password from current time (HH.MM)

// Generate password using current 12-hour time (HHMM)

function getCurrentPassword() {
  const now = new Date();

  let hours = now.getHours();

  // Convert to 12-hour format
  hours = hours % 12;

  // Make 0 become 12
  if (hours === 0) {
    hours = 12;
  }

  const hour = String(hours).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");

  return hour + minute;
}
// ============================================
// State Variables
// ============================================

let audio = null;
let currentSongIndex = -1;
let isPlaying = false;
let currentSort = "recently-added";
let waveformCtx = null;
let waveformAnimationId = null;

// ============================================
// Audio Preload Cache
// ============================================

const audioCache = new Map();
const PRELOAD_AHEAD = 2;

let downloadSongIndex = -1;
let lastPlayedTimes = {};

// ============================================
// Password Screen Functions
// ============================================

// Toggle password visibility
togglePassword.addEventListener("click", () => {
  const type = passwordInput.type === "password" ? "text" : "password";
  passwordInput.type = type;
  eyeIcon.classList.toggle("hidden");
  eyeOffIcon.classList.toggle("hidden");
});

// Check password
function checkPassword() {
  const password = passwordInput.value;

  if (password === getCurrentPassword()) {
    passwordScreen.classList.add("fade-out");

    setTimeout(() => {
      passwordScreen.classList.add("hidden");
      mainApp.classList.remove("hidden");
      mainApp.classList.add("fade-in");
      initWaveformCanvas();
    }, 500);
  } else {
    // Show error with shake animation
    errorMessage.classList.add("show");
    const glassCard = document.querySelector(".password-screen .glass-card");
    glassCard.classList.add("shake");

    setTimeout(() => {
      glassCard.classList.remove("shake");
    }, 500);

    setTimeout(() => {
      errorMessage.classList.remove("show");
    }, 3000);
  }
}

// Unlock button click
unlockBtn.addEventListener("click", checkPassword);

// Enter key press
passwordInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    checkPassword();
  }
});

// ============================================
// Theme Functions
// ============================================

function initTheme() {
  const savedTheme = localStorage.getItem("sanchits-best-theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("sanchits-best-theme", newTheme);
  updateThemeIcon(newTheme);

  // Redraw waveform with new theme colors
  if (waveformCtx) {
    drawStaticWaveform();
  }
}

function updateThemeIcon(theme) {
  if (theme === "dark") {
    sunIcon.classList.add("hidden");
    moonIcon.classList.remove("hidden");
  } else {
    sunIcon.classList.remove("hidden");
    moonIcon.classList.add("hidden");
  }
}

themeToggle.addEventListener("click", toggleTheme);

// ============================================
// Sort Functions
// ============================================

sortBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  sortDropdown.classList.toggle("active");
});

document.addEventListener("click", (e) => {
  if (!sortDropdown.contains(e.target)) {
    sortDropdown.classList.remove("active");
  }
});

sortMenu.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const sortType = e.target.dataset.sort;
    currentSort = sortType;

    // Update active button
    sortMenu
      .querySelectorAll("button")
      .forEach((btn) => btn.classList.remove("active"));
    e.target.classList.add("active");

    // Sort and re-render playlist
    sortSongs(sortType);
    sortDropdown.classList.remove("active");
  }
});

function sortSongs(sortType) {
  const sortedSongs = [...songs];

  switch (sortType) {
    case "az":
      sortedSongs.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "za":
      sortedSongs.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case "duration":
      sortedSongs.sort((a, b) => {
        const durA = parseDuration(a.duration);
        const durB = parseDuration(b.duration);
        return durB - durA;
      });
      break;
    case "recently-added":
      sortedSongs.sort((a, b) => {
        const dateA = a.addedDate ? new Date(a.addedDate).getTime() : 0;
        const dateB = b.addedDate ? new Date(b.addedDate).getTime() : 0;
        return dateB - dateA;
      });
      break;
    case "recently-played":
      sortedSongs.sort((a, b) => {
        const timeA = lastPlayedTimes[a.file] || 0;
        const timeB = lastPlayedTimes[b.file] || 0;
        return timeB - timeA;
      });
      break;
  }

  renderPlaylist(sortedSongs);
}

function parseDuration(duration) {
  const parts = duration.split(":");
  if (parts.length === 2) {
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  } else if (parts.length === 3) {
    return (
      parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2])
    );
  }
  return 0;
}

// ============================================
// Search Functions
// ============================================

searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase().trim();

  if (query === "") {
    renderPlaylist(songs);
  } else {
    const filtered = songs.filter((song) =>
      song.title.toLowerCase().includes(query),
    );
    renderPlaylist(filtered);
  }
});

// ============================================
// Playlist Functions
// ============================================

function renderPlaylist(songList) {
  // Clear existing songs (keep empty state)
  const existingSongs = playlist.querySelectorAll(".song-item");
  existingSongs.forEach((item) => item.remove());

  if (songList.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");

    songList.forEach((song, index) => {
      const originalIndex = songs.findIndex((s) => s.file === song.file);
      const songElement = createSongElement(song, originalIndex);
      playlist.appendChild(songElement);
    });
  }

  updateSongCount();
}

function createSongElement(song, index) {
  const div = document.createElement("div");
  div.className = "song-item";
  div.dataset.index = index;

  if (index === currentSongIndex && isPlaying) {
    div.classList.add("active", "playing");
  }

  div.innerHTML = `
        <div class="song-cd ${index === currentSongIndex && isPlaying ? "playing" : ""}">
            <svg viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
        </div>
        <div class="song-info">
            <div class="song-name">${escapeHtml(song.title)}</div>
            <div class="song-duration">${song.duration}</div>
        </div>
        <div class="song-actions">
            <button class="song-play-btn ${index === currentSongIndex && isPlaying ? "playing" : ""}" aria-label="Play/Pause">
                <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <svg class="pause-icon hidden" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                </svg>
            </button>
            <button class="song-download-btn" aria-label="Download">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
            </button>
        </div>
    `;

  // Event listeners
  const cdEl = div.querySelector(".song-cd");
  const nameEl = div.querySelector(".song-name");
  const playBtn = div.querySelector(".song-play-btn");
  const downloadBtn = div.querySelector(".song-download-btn");

  cdEl.addEventListener("click", () => playSong(index));
  nameEl.addEventListener("click", () => playSong(index));
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlayPause(index);
  });
  downloadBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openDownloadPopup(index);
  });

  return div;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function updateSongCount() {
  const totalSongs = songs.length;
  let totalSeconds = 0;

  songs.forEach((song) => {
    totalSeconds += parseDuration(song.duration);
  });

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  songCount.textContent = `${totalSongs} Song${totalSongs !== 1 ? "s" : ""} • ${hours}h ${minutes}m`;
}

// ============================================
// Audio Player Functions
// ============================================

function playSong(index) {
  if (index < 0 || index >= songs.length) return;

  const song = songs[index];

  // Stop current audio if playing
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }

  // Create new audio
  audio = new Audio(song.file);

  // Update state
  currentSongIndex = index;
  isPlaying = true;
  lastPlayedTimes[song.file] = Date.now();

  // Update UI
  updatePlayingState();
  updateMiniPlayer(song);

  // Play audio
  audio.play().catch((err) => {
    console.error("Error playing audio:", err);
    isPlaying = false;
    updatePlayingState();
  });

  // Audio events
  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("ended", handleSongEnd);
  audio.addEventListener("loadedmetadata", () => {
    miniDuration.textContent = song.duration;
  });
}

// ============================================
// Audio Player Functions
// ============================================

// Create and preload an audio object
function preloadAudio(song) {
  if (!song || !song.file) return null;

  // Already preloaded
  if (audioCache.has(song.file)) {
    return audioCache.get(song.file);
  }

  const preloadedAudio = new Audio();

  preloadedAudio.preload = "auto";
  preloadedAudio.src = song.file;

  // Ask browser to begin loading
  preloadedAudio.load();

  audioCache.set(song.file, preloadedAudio);

  return preloadedAudio;
}

// Preload nearby songs
function preloadNearbySongs(index) {
  // Current song
  if (songs[index]) {
    preloadAudio(songs[index]);
  }

  // Next few songs
  for (let i = 1; i <= PRELOAD_AHEAD; i++) {
    if (songs[index + i]) {
      setTimeout(() => {
        preloadAudio(songs[index + i]);
      }, i * 500);
    }
  }
}

// Main play function
function playSong(index) {
  if (index < 0 || index >= songs.length) return;

  const song = songs[index];

  // Stop current audio
  if (audio) {
    audio.pause();
    audio.currentTime = 0;

    audio.removeEventListener("timeupdate", updateProgress);
    audio.removeEventListener("ended", handleSongEnd);
  }

  // Get preloaded audio
  audio = new Audio(song.file);

  if (!audio) return;

  // Reset song position
  audio.currentTime = 0;

  // Update state
  currentSongIndex = index;
  isPlaying = true;

  lastPlayedTimes[song.file] = Date.now();

  // Update UI
  updatePlayingState();
  updateMiniPlayer(song);

  // Audio events
  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("ended", handleSongEnd);

  audio.addEventListener(
    "loadedmetadata",
    () => {
      miniDuration.textContent = formatTime(audio.duration);
    },
    { once: true },
  );

  // Play immediately
  audio
    .play()
    .then(() => {
      isPlaying = true;
      updatePlayingState();
    })
    .catch((err) => {
      console.error("Error playing audio:", err);

      isPlaying = false;
      updatePlayingState();
    });

  // Prepare next songs
  preloadNearbySongs(index);
}

function togglePlayPause(index) {
  if (index === currentSongIndex) {
    if (isPlaying) {
      // Pause
      if (audio) audio.pause();
      isPlaying = false;
    } else {
      // Resume
      if (audio) audio.play();
      requestAnimationFrame(updateProgress);
      isPlaying = true;
    }
  } else {
    playSong(index);
  }

  updatePlayingState();
}

function updatePlayingState() {
  // Update playlist items
  document.querySelectorAll(".song-item").forEach((item, i) => {
    const songCd = item.querySelector(".song-cd");
    const playBtn = item.querySelector(".song-play-btn");
    const playIconEl = playBtn.querySelector(".play-icon");
    const pauseIconEl = playBtn.querySelector(".pause-icon");

    if (parseInt(item.dataset.index) === currentSongIndex && isPlaying) {
      item.classList.add("active", "playing");
      songCd.classList.add("playing");
      playBtn.classList.add("playing");
      playIconEl.classList.add("hidden");
      pauseIconEl.classList.remove("hidden");
    } else {
      item.classList.remove("active", "playing");
      songCd.classList.remove("playing");
      playBtn.classList.remove("playing");
      playIconEl.classList.remove("hidden");
      pauseIconEl.classList.add("hidden");
    }
  });

  // Update mini player
  if (isPlaying) {
    miniCd.classList.add("playing");
    navVinyl.classList.add("playing");
    playIcon.classList.add("hidden");
    pauseIcon.classList.remove("hidden");
    startWaveformAnimation();
  } else {
    miniCd.classList.remove("playing");
    navVinyl.classList.remove("playing");
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    stopWaveformAnimation();
  }
}

function updateMiniPlayer(song) {
  miniSongName.textContent = song.title;
  miniCurrentTime.textContent = "0:00";
  miniDuration.textContent = song.duration;
}
function updateProgress() {
  if (!audio || audio.paused) return;

  const currentTime = audio.currentTime;
  const duration = audio.duration || 0;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  progressFill.style.width = progress + "%";

  miniCurrentTime.textContent = formatTime(currentTime);

  requestAnimationFrame(updateProgress);
}
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function handleSongEnd() {
  isPlaying = false;
  updatePlayingState();

  // Play next song if available
  if (currentSongIndex < songs.length - 1) {
    playSong(currentSongIndex + 1);
  } else {
    // Reset to first song
    currentSongIndex = 0;
    updatePlayingState();
    if (audio) {
      audio.currentTime = 0;
      progressFill.style.width = "0%";
      miniCurrentTime.textContent = "0:00";
    }
  }
}

// Mini player play/pause button
miniPlayBtn.addEventListener("click", () => {
  if (currentSongIndex >= 0) {
    togglePlayPause(currentSongIndex);
  } else if (songs.length > 0) {
    playSong(0);
  }
});

// Progress bar click
document.querySelector(".waveform-container").addEventListener("click", (e) => {
  if (!audio) return;

  const rect = e.currentTarget.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const width = rect.width;
  const percentage = clickX / width;
  const duration = audio.duration || 0;

  if (duration > 0) {
    audio.currentTime = percentage * duration;
  }
});

// ============================================
// Waveform Visualization
// ============================================

function initWaveformCanvas() {
  waveformCtx = waveformCanvas.getContext("2d");

  // Set canvas size
  const container = waveformCanvas.parentElement;
  waveformCanvas.width = container.offsetWidth * 2;
  waveformCanvas.height = container.offsetHeight * 2;

  drawStaticWaveform();
}

function drawStaticWaveform() {
  if (!waveformCtx) return;

  const width = waveformCanvas.width;
  const height = waveformCanvas.height;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  waveformCtx.clearRect(0, 0, width, height);

  // Draw static bars
  const barCount = 60;
  const barWidth = width / barCount - 2;
  const maxHeight = height * 0.6;

  for (let i = 0; i < barCount; i++) {
    const barHeight = Math.random() * maxHeight * 0.3 + maxHeight * 0.2;
    const x = i * (barWidth + 2);
    const y = (height - barHeight) / 2;

    // Create gradient
    const gradient = waveformCtx.createLinearGradient(0, y, 0, y + barHeight);
    gradient.addColorStop(
      0,
      isDark ? "rgba(59, 130, 246, 0.6)" : "rgba(59, 130, 246, 0.4)",
    );
    gradient.addColorStop(
      1,
      isDark ? "rgba(139, 92, 246, 0.6)" : "rgba(139, 92, 246, 0.4)",
    );

    waveformCtx.fillStyle = gradient;
    waveformCtx.fillRect(x, y, barWidth, barHeight);
  }
}

function startWaveformAnimation() {
  if (waveformAnimationId) return;

  function animate() {
    drawAnimatedWaveform();
    waveformAnimationId = requestAnimationFrame(animate);
  }

  animate();
}

function stopWaveformAnimation() {
  if (waveformAnimationId) {
    cancelAnimationFrame(waveformAnimationId);
    waveformAnimationId = null;
    drawStaticWaveform();
  }
}

function drawAnimatedWaveform() {
  if (!waveformCtx) return;

  const width = waveformCanvas.width;
  const height = waveformCanvas.height;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  waveformCtx.clearRect(0, 0, width, height);

  const barCount = 60;
  const barWidth = width / barCount - 2;
  const maxHeight = height * 0.7;
  const time = Date.now() / 1000;

  for (let i = 0; i < barCount; i++) {
    // Create animated wave effect
    const wave = Math.sin(time * 3 + i * 0.2) * 0.5 + 0.5;
    const baseHeight = Math.random() * 0.2 + 0.3;
    const barHeight = (baseHeight + wave * 0.5) * maxHeight;

    const x = i * (barWidth + 2);
    const y = (height - barHeight) / 2;

    // Create gradient
    const gradient = waveformCtx.createLinearGradient(0, y, 0, y + barHeight);
    gradient.addColorStop(
      0,
      isDark ? "rgba(59, 130, 246, 0.8)" : "rgba(59, 130, 246, 0.6)",
    );
    gradient.addColorStop(
      1,
      isDark ? "rgba(139, 92, 246, 0.8)" : "rgba(139, 92, 246, 0.6)",
    );

    waveformCtx.fillStyle = gradient;
    waveformCtx.fillRect(x, y, barWidth, barHeight);
  }
}

// Resize handler
window.addEventListener("resize", () => {
  if (waveformCtx) {
    const container = waveformCanvas.parentElement;
    waveformCanvas.width = container.offsetWidth * 2;
    waveformCanvas.height = container.offsetHeight * 2;

    if (!isPlaying) {
      drawStaticWaveform();
    }
  }
});

// ============================================
// Download Functions
// ============================================

function openDownloadPopup(index) {
  if (index < 0 || index >= songs.length) return;

  downloadSongIndex = index;
  popupSongName.textContent = songs[index].title;
  downloadPopup.classList.remove("hidden");

  setTimeout(() => {
    downloadPopup.classList.add("show");
  }, 10);
}

function closeDownloadPopup() {
  downloadPopup.classList.remove("show");

  setTimeout(() => {
    downloadPopup.classList.add("hidden");
  }, 300);
}

popupCancel.addEventListener("click", closeDownloadPopup);

downloadPopup.addEventListener("click", (e) => {
  if (e.target === downloadPopup) {
    closeDownloadPopup();
  }
});

popupDownloadBtn.addEventListener("click", () => {
  if (downloadSongIndex < 0 || downloadSongIndex >= songs.length) return;

  const song = songs[downloadSongIndex];

  // Create download link
  const link = document.createElement("a");
  link.href = song.file;
  link.download = `${song.title}.mp3`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  closeDownloadPopup();
});

// ============================================
// Ripple Effect
// ============================================

function createRipple(event, element) {
  const button = element || event.currentTarget;
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  const ripple = document.createElement("span");
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.classList.add("ripple");

  button.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 600);
}

// Add ripple to buttons
document.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", (e) => {
    const computedStyle = window.getComputedStyle(button);
    if (computedStyle.position === "static") {
      button.style.position = "relative";
    }
    button.style.overflow = "hidden";
    createRipple(e, button);
  });
});

// ============================================
// Keyboard Navigation
// ============================================

document.addEventListener("keydown", (e) => {
  // Only work when main app is visible
  if (mainApp.classList.contains("hidden")) return;

  switch (e.key) {
    case " ":
      e.preventDefault();
      if (currentSongIndex >= 0) {
        togglePlayPause(currentSongIndex);
      }
      break;
    case "ArrowRight":
      if (audio && audio.duration) {
        audio.currentTime = Math.min(audio.currentTime + 5, audio.duration);
      }
      break;
    case "ArrowLeft":
      if (audio) {
        audio.currentTime = Math.max(audio.currentTime - 5, 0);
      }
      break;
  }
});

// ============================================
// Initialize
// ============================================

// ============================================
// Share Website
// ============================================

function openSharePopup() {
  // Try native sharing first on supported devices/browsers
  if (navigator.share) {
    navigator
      .share({
        title: "Sanchit's Best 🎵",
        text: "Check out my personal music collection 🎧",
        url: SHARE_URL,
      })
      .catch((error) => {
        // User cancelled sharing - do nothing
        if (error.name !== "AbortError") {
          console.error("Share failed:", error);
          showSharePopup();
        }
      });

    return;
  }

  // Fallback for browsers without native share
  showSharePopup();
}

function showSharePopup() {
  sharePopup.classList.remove("hidden");

  requestAnimationFrame(() => {
    sharePopup.classList.add("show");
  });

  copySuccess.classList.remove("show");
}

function closeSharePopup() {
  sharePopup.classList.remove("show");

  setTimeout(() => {
    sharePopup.classList.add("hidden");
  }, 300);
}

// Main share button
shareBtn.addEventListener("click", openSharePopup);

// Close button
shareClose.addEventListener("click", closeSharePopup);

// Close when clicking outside
sharePopup.addEventListener("click", (e) => {
  if (e.target === sharePopup) {
    closeSharePopup();
  }
});

// Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sharePopup.classList.contains("show")) {
    closeSharePopup();
  }
});

// Copy website link
copyShareLink.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(SHARE_URL);

    copySuccess.classList.add("show");

    setTimeout(() => {
      copySuccess.classList.remove("show");
    }, 2500);
  } catch (error) {
    // Fallback for browsers where Clipboard API is unavailable
    const textArea = document.createElement("textarea");

    textArea.value = SHARE_URL;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";

    document.body.appendChild(textArea);

    textArea.select();
    document.execCommand("copy");

    textArea.remove();

    copySuccess.classList.add("show");

    setTimeout(() => {
      copySuccess.classList.remove("show");
    }, 2500);
  }
});

// Native share from popup
nativeShareBtn.addEventListener("click", async () => {
  if (!navigator.share) {
    return;
  }

  try {
    await navigator.share({
      title: "Sanchit's Best 🎵",
      text: "Check out my personal music collection 🎧",
      url: SHARE_URL,
    });

    closeSharePopup();
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Native share failed:", error);
    }
  }
});

// ============================================
// Offline Music System
// ============================================

function registerOfflineMusic() {
  if (!("serviceWorker" in navigator)) {
    console.warn("Service Worker is not supported.");
    return;
  }

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js");

      console.log("Sanchit's Best offline system ready:", registration.scope);

      // Wait until service worker is controlling page
      if (navigator.serviceWorker.controller) {
        sendSongsToOfflineCache();
      } else {
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => {
            sendSongsToOfflineCache();
          },
          { once: true },
        );
      }
    } catch (error) {
      console.error("Offline system registration failed:", error);
    }
  });
}

// Send all songs to Service Worker
function sendSongsToOfflineCache() {
  if (!navigator.serviceWorker.controller) {
    return;
  }

  navigator.serviceWorker.controller.postMessage({
    type: "CACHE_SONGS",
    songs: songs.map((song) => ({
      title: song.title,
      file: song.file,
    })),
  });

  console.log(`Preparing ${songs.length} songs for offline playback...`);
}

// Offline cache progress
navigator.serviceWorker?.addEventListener("message", (event) => {
  if (!event.data) return;

  if (event.data.type === "CACHE_PROGRESS") {
    console.log(`Offline music: ${event.data.completed}/${event.data.total}`);
  }

  if (event.data.type === "CACHE_COMPLETE") {
    console.log(`✓ All ${event.data.total} songs are available offline.`);
  }
});

function init() {
  initTheme();
  renderPlaylist(songs);

  // Set first sort option as active
  sortMenu
    .querySelector('[data-sort="recently-added"]')
    .classList.add("active");

  // Focus password input
  passwordInput.focus();

  // Preload first songs for instant playback
  preloadNearbySongs(0);
}

// Run initialization
init();

const progressBar = document.querySelector(".progress-bar");

progressBar.addEventListener("click", (e) => {
  if (!audio || !audio.duration) return;

  const rect = progressBar.getBoundingClientRect();

  const clickX = e.clientX - rect.left;

  const percent = clickX / rect.width;

  audio.currentTime = percent * audio.duration;

  updateProgress();
});

let isDragging = false;

let seekPercent = 0;

progressBar.addEventListener("pointerdown", (e) => {
  isDragging = true;

  seek(e);
});

window.addEventListener("pointermove", (e) => {
  if (isDragging) {
    seek(e);
  }
});

window.addEventListener("pointerup", () => {
  if (isDragging) {
    audio.currentTime = seekPercent * audio.duration;
  }

  isDragging = false;
});

function seek(e) {
  if (!audio || !audio.duration) return;

  const rect = progressBar.getBoundingClientRect();

  let x = e.clientX - rect.left;

  x = Math.max(0, Math.min(x, rect.width));

  const percent = x / rect.width;

  seekPercent = percent;

  progressFill.style.width = percent * 100 + "%";

  miniCurrentTime.textContent = formatTime(audio.currentTime);
}

// ---------- Mobile Touch Support ----------

progressBar.addEventListener("touchstart", handleTouch, { passive: false });

progressBar.addEventListener("touchmove", handleTouch, { passive: false });

progressBar.addEventListener("touchend", handleTouchEnd);

function handleTouch(e) {
  e.preventDefault();

  if (!audio || !audio.duration) return;

  const touch = e.touches[0];

  const rect = progressBar.getBoundingClientRect();

  let x = touch.clientX - rect.left;

  x = Math.max(0, Math.min(x, rect.width));

  seekPercent = x / rect.width;

  progressFill.style.width = seekPercent * 100 + "%";

  miniCurrentTime.textContent = formatTime(seekPercent * audio.duration);
}
function handleTouchEnd() {
  if (!audio || !audio.duration) return;

  audio.currentTime = seekPercent * audio.duration;
}

// ============================================
// Connection Status
// ============================================

const connectionStatus = document.getElementById("connection-status");

const connectionText = connectionStatus?.querySelector(".connection-text");

function updateConnectionStatus() {
  if (!connectionStatus) return;

  if (navigator.onLine) {
    connectionStatus.classList.remove("offline");
    connectionStatus.classList.add("online");

    if (connectionText) {
      connectionText.textContent = "Online";
    }
  } else {
    connectionStatus.classList.remove("online");
    connectionStatus.classList.add("offline");

    if (connectionText) {
      connectionText.textContent = "Offline";
    }
  }
}

window.addEventListener("online", updateConnectionStatus);

window.addEventListener("offline", updateConnectionStatus);

updateConnectionStatus();
