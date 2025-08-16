navigator.mediaDevices
  .getUserMedia({ audio: true })
  .then(function (stream) {
    console.log("Anda mengizinkan penggunaan mikrofon!");
  })
  .catch(function (err) {
    console.log("Tidak ada akses ke mikrofon!");
  });

  function runSpeechRecognition() {
    var action = document.getElementById("action");
    var line = document.querySelector(".line");
    var SpeechRecognition = SpeechRecognition || webkitSpeechRecognition;
    var recognition = new SpeechRecognition();
  
    // Saat mulai bicara
    recognition.onstart = function () {
      action.innerHTML = "<small>Silakan berbicara...</small>";
      line.classList.add("speaking"); // aktifkan animasi
    };
  
    // Saat bicara selesai
    recognition.onspeechend = function () {
      action.innerHTML = "<small>Selesai...</small>";
      recognition.stop();
      line.classList.remove("speaking"); // kembalikan ke garis lurus
    };
  
    recognition.onresult = function (event) {
      var transcript = event.results[0][0].transcript;
      console.log("Terdeteksi:", transcript);
      var response = getResponse(transcript);
      speak(response);
    };
  
    recognition.lang = "id-ID";
    recognition.start();
  }
  

function getResponse(input) {
  input = input.toLowerCase();
  let response = "";

  if (input.includes("halo")) {
    response = "Halo! Ada yang bisa saya bantu?";
  } else if (input.includes("putar lagu")) {
    let lagu = input.replace("putar lagu", "").trim();
    if (lagu.length > 0) {
      response = `Mencari lagu berjudul ${lagu}`;
      searchAndPlayYouTube(lagu);
    } else {
      response = "Lagu apa yang ingin kamu dengar?";
    }  
  } else if (input.includes("matikan musik")) {
    response = "Musik dimatikan.";
    stopMusic();
  } else if (input.includes("perkenalkan diri anda")) {
    response = "baik, perkenalkan saya adalah asisten virtual";
  } else if (input.includes("jam berapa sekarang")) {
    var now = new Date();
    response = "Sekarang pukul " + now.getHours() + ":" + now.getMinutes();
  }

  return response;
}

var currentAudio = null;

function speak(text) {
    var synth = window.speechSynthesis;
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
  
    var line = document.querySelector(".line");
    line.classList.add("speaking");
  
    utterance.onend = function () {
      line.classList.remove("speaking");
    };
  
    synth.speak(utterance);
  }
  

// music
function searchAndPlayYouTube(query) {
    const apiKey = "AIzaSyDfGO2JaxL1l2LeHBMczdOwlmDSx9fwBRk";
    const apiUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&key=${apiKey}&maxResults=1`;
  
    fetch(apiUrl)
      .then((response) => response.json())
      .then((data) => {
        if (data.items.length > 0) {
          const videoId = data.items[0].id.videoId;
          const title = data.items[0].snippet.title;
  
          speak(`Memutar ${title} dari YouTube`);
          playYouTubeVideo(videoId);
        } else {
          speak("Maaf, tidak ditemukan hasil lagu di YouTube.");
        }
      })
      .catch((error) => {
        console.error("Gagal mengambil video:", error);
        speak("Terjadi kesalahan saat mencari lagu.");
      });
  }
  
  function playYouTubeVideo(videoId) {
    stopMusic();
    let player = document.getElementById("youtube-player");
    if (!player) {
      player = document.createElement("iframe");
      player.id = "youtube-player";
      player.width = "0";
      player.height = "0";
      player.style.display = "none";
      player.allow = "autoplay";
      document.body.appendChild(player);
    }
    player.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }
  
  function stopMusic() {
    let player = document.getElementById("youtube-player");
    if (player) {
      player.src = "";
    }
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
  }
  