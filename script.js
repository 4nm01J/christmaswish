// =========================================================
    // EASY PERSONALIZATION CONFIG (Edit text anytime right here)
    // =========================================================
    const CONFIG = {
      recipientName: "Vidhi Tagde",
      nickname: "Madam ji",
      senderName: "Anmol Jaisinghani",
      flipWords: ["You", "are", "my", "cutest", "gift 🎁🩷"],
      letterSalutation: "Dearest pookie Madam ji (Vidhi) 🎀🩷,",
      letterParagraphs: [
        "This Christmas, I just wanted to pause and tell you how ridiculously special you are to me. Even though we haven't met in real life yet, somehow you've already become my favorite part of every single day.",
        "You aren't just my bestie — you're the warmth behind my favorite notifications, the peace in my chaotic days, and the quiet reason behind so many of my smiles.",
        "I may not be perfect, but I promise you one thing: whenever you have a wish, a dream, a stressful day, or even the silliest 2 AM thought, I'll always be right here cheering for you and listening to every word.",
        "Right now it's screens and distance, par bahut jaldi hum in real milenge — and when that day finally comes, I'm going to steal the biggest smile from you in person.",
        "Thank you for being so effortlessly wonderful, Vidhi. Stay happy, stay shining, and keep being my favorite person. Merry Christmas! 🎄❤️"
      ],
      letterSignature: "Always yours, Anmol Jaisinghani ❤️",
      hugMessages: [
        "Butterfly delivery straight to pookie Madam ji 🦋🩷✨",
        "Saving the tightest real hug for the day we finally meet 🤍🧸",
        "Bestie today, my favourite forever, cutie 💫❤️🎀",
        "You make every ordinary day feel like Christmas magic 🎄🩷",
        "One more hug because Vidhi deserves all the warmth in the world 🤗💖🎀"
      ]
    };

    // =========================================================
    // STATE
    // =========================================================
    let currentStage = 1;
    let flippedSet = new Set();
    let letterOpened = false;
    let hugCount = 0;

    // =========================================================
    // SOFT WEB AUDIO CHIMES
    // =========================================================
    let audioCtx = null;
    let musicPlaying = false;
    let musicRequest = 0;
    const backgroundMusic = document.getElementById('backgroundMusic');

    function ensureAudio() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    }

    function playChime(freq, duration = 0.45, volume = 0.08) {
      try {
        ensureAudio();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {}
    }

    function playSparkleArpeggio() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playChime(f, 0.42, 0.07), idx * 75);
      });
    }

    // Autoplay + loop: browsers block sound before any tap, so we try on load
    // and auto-start on the very first tap/click/keypress anywhere (e.g. the gift).
    backgroundMusic.loop = true;
    let musicManuallyPaused = false;

    async function setMusicState(on, opts = {}) {
      const btn = document.getElementById('soundToggle');
      const label = document.getElementById('soundLabel');
      const request = ++musicRequest;
      if (!opts.auto) musicManuallyPaused = !on;
      musicPlaying = on;
      btn.classList.toggle('playing', on);
      btn.removeAttribute('title');
      label.textContent = on ? '🎀 Music: On' : '🔇 Music: Off';

      if (on) {
        try {
          await backgroundMusic.play();
        } catch (error) {
          if (request !== musicRequest) return;
          musicPlaying = false;
          btn.classList.remove('playing');
          label.textContent = opts.auto ? '🎀 tap anywhere for music 🎵' : 'Music: Unavailable';
          if (!opts.auto) {
            btn.title = 'Could not play song.mp3. Check that the file is available and supported.';
            console.error('Unable to play song.mp3', error);
          }
        }
      } else {
        backgroundMusic.pause();
      }
    }

    document.getElementById('soundToggle').addEventListener('click', () => {
      setMusicState(!musicPlaying);
    });

    // 🎵 Autoplay on page load, then retry on first interaction if blocked
    function tryAutoplayMusic() {
      if (musicManuallyPaused || musicPlaying || !backgroundMusic.paused) return;
      setMusicState(true, { auto: true });
    }
    window.addEventListener('load', tryAutoplayMusic);
    tryAutoplayMusic();
    // Browsers that allow it: `autoplay` attr plays it; this covers the blocked case.
    ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, () => {
        if (!musicManuallyPaused && backgroundMusic.paused) tryAutoplayMusic();
      }, { passive: true });
    });
    // Keep UI honest if the browser pauses/plays the element itself
    backgroundMusic.addEventListener('play', () => {
      musicPlaying = true;
      document.getElementById('soundToggle').classList.add('playing');
      document.getElementById('soundLabel').textContent = '🎀 Music: On';
    });
    backgroundMusic.addEventListener('pause', () => {
      if (musicManuallyPaused) {
        musicPlaying = false;
        document.getElementById('soundToggle').classList.remove('playing');
        document.getElementById('soundLabel').textContent = '🔇 Music: Off';
      }
    });

    // =========================================================
    // FLOATING HEARTS & BUTTERFLIES PARTICLES
    // =========================================================
    function spawnFloatingParticles(x, y, symbols, count = 6) {
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'floating-particle';
        el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        el.style.left = (x + (Math.random() * 60 - 30)) + 'px';
        el.style.top = (y + (Math.random() * 30 - 15)) + 'px';
        el.style.fontSize = (16 + Math.random() * 14) + 'px';
        el.style.setProperty('--dur', (1.8 + Math.random() * 1.3).toFixed(2) + 's');
        el.style.setProperty('--dx1', (Math.random() * 44 - 22).toFixed(0) + 'px');
        el.style.setProperty('--dx2', (Math.random() * 76 - 38).toFixed(0) + 'px');
        el.style.setProperty('--dx3', (Math.random() * 90 - 45).toFixed(0) + 'px');
        el.style.setProperty('--rot1', (Math.random() * 30 - 15).toFixed(0) + 'deg');
        el.style.setProperty('--rot2', (Math.random() * 40 - 20).toFixed(0) + 'deg');
        el.style.setProperty('--rot3', (Math.random() * 50 - 25).toFixed(0) + 'deg');
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3200);
      }
    }

    function fireConfetti(colors = ['#f43f5e', '#fb7185', '#fde68a', '#ffffff', '#fda4af']) {
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 55,
          spread: 72,
          origin: { y: 0.62 },
          colors
        });
      }
    }

    // Gentle tap sparkle anywhere
    document.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      spawnFloatingParticles(e.clientX, e.clientY, ['✨', '❄️', '🩷'], 2);
    });

    // 🩷 Tiny heart trail following the cursor/finger (throttled, pookie-approved)
    let lastTrail = 0;
    document.addEventListener('pointermove', (e) => {
      const now = Date.now();
      if (now - lastTrail < 110) return;
      lastTrail = now;
      spawnFloatingParticles(e.clientX, e.clientY, ['🩷', '✨', '🎀'], 1);
    }, { passive: true });

    // =========================================================
    // STAGE NAVIGATION
    // =========================================================
    function goToStage(num) {
      currentStage = num;
      document.querySelectorAll('.stage').forEach((sec, idx) => {
        sec.classList.toggle('active', idx + 1 === num);
      });
      document.querySelectorAll('#stepDots .step-dot').forEach((dot, idx) => {
        dot.classList.toggle('active', idx + 1 === num);
        dot.classList.toggle('done', idx + 1 < num);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // =========================================================
    // POPULATE FLIP CARDS & LETTER FROM CONFIG
    // =========================================================
    function buildFlipCards() {
      const grid = document.getElementById('flipGrid');
      grid.innerHTML = '';
      flippedSet.clear();
      document.getElementById('flipProgress').textContent = 'tap all 5 hearts to unlock your letter 🩷✨';
      document.getElementById('toLetterBtn').classList.remove('show');

      CONFIG.flipWords.forEach((word, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'flip-card';
        btn.setAttribute('aria-label', 'Reveal word ' + (index + 1));
        btn.innerHTML = `
          <div class="flip-inner">
            <div class="flip-face flip-front">
              <span class="heart-icon">❤️</span>
            </div>
            <div class="flip-face flip-back">
              <span>${word}</span>
            </div>
          </div>
        `;
        btn.addEventListener('click', (e) => {
          if (!btn.classList.contains('flipped')) {
            btn.classList.add('flipped');
            flippedSet.add(index);
            const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
            playChime(notes[index % notes.length], 0.5, 0.08);
            const rect = btn.getBoundingClientRect();
            spawnFloatingParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, ['❤️', '✨', '🦋'], 4);

            const remaining = CONFIG.flipWords.length - flippedSet.size;
            const prog = document.getElementById('flipProgress');
            if (remaining > 0) {
              prog.textContent = `${flippedSet.size} of ${CONFIG.flipWords.length} revealed · ${remaining} more to go ✨`;
            } else {
              prog.textContent = "You really are my cutest gift, pookie Vidhi 🩷🎀";
              playSparkleArpeggio();
              fireConfetti();
              setTimeout(() => {
                document.getElementById('toLetterBtn').classList.add('show');
              }, 420);
            }
          }
        });
        grid.appendChild(btn);
      });
    }

    function populateLetter() {
      document.getElementById('letterSalutation').textContent = CONFIG.letterSalutation;
      const bodyEl = document.getElementById('letterBody');
      bodyEl.innerHTML = '';
      CONFIG.letterParagraphs.forEach((para) => {
        const p = document.createElement('p');
        p.textContent = para;
        bodyEl.appendChild(p);
      });
      document.getElementById('letterSign').textContent = CONFIG.letterSignature;
    }

    // =========================================================
    // BUTTON INTERACTIONS
    // =========================================================
    document.getElementById('openGiftBtn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnFloatingParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, ['🎁', '❤️', '✨', '🦋'], 10);
      playSparkleArpeggio();
      fireConfetti();
      if (!musicPlaying) setMusicState(true);
      setTimeout(() => goToStage(2), 340);
    });

    document.getElementById('toFlipCardsBtn').addEventListener('click', () => {
      playChime(659.25, 0.45, 0.075);
      goToStage(3);
    });

    document.getElementById('toLetterBtn').addEventListener('click', () => {
      playChime(783.99, 0.48, 0.08);
      goToStage(4);
    });

    function toggleLetterCard() {
      const scene = document.getElementById('letterScene');
      const toggleBtn = document.getElementById('toggleLetterBtn');
      const finaleBtn = document.getElementById('toFinaleBtn');
      const isOpen = scene.classList.toggle('open');
      playChime(isOpen ? 783.99 : 523.25, 0.45, 0.075);
      toggleBtn.textContent = isOpen ? 'Show sleigh cover 🛷🎀' : 'Open letter 💌🩷';
      if (isOpen) {
        letterOpened = true;
        finaleBtn.classList.add('show');
        const rect = scene.getBoundingClientRect();
        spawnFloatingParticles(rect.left + rect.width / 2, rect.top + rect.height / 3, ['💌', '🦋', '❤️', '✨'], 7);
      }
    }

    document.getElementById('letterCover').addEventListener('click', toggleLetterCard);
    document.getElementById('letterCover').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleLetterCard();
      }
    });
    document.getElementById('toggleLetterBtn').addEventListener('click', toggleLetterCard);

    document.getElementById('toFinaleBtn').addEventListener('click', () => {
      playSparkleArpeggio();
      fireConfetti(['#f43f5e', '#fbcfe8', '#fde68a', '#bae6fd']);
      goToStage(5);
    });

    document.getElementById('hugBtn').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnFloatingParticles(
        rect.left + rect.width / 2,
        rect.top,
        ['🦋', '🤗', '❤️', '✨', '🩷', '🦋'],
        14
      );
      playSparkleArpeggio();
      fireConfetti(['#fb7185', '#f43f5e', '#fde68a', '#c4b5fd', '#ffffff']);

      const box = document.getElementById('hugNoteBox');
      box.textContent = CONFIG.hugMessages[hugCount % CONFIG.hugMessages.length];
      box.classList.remove('pop');
      void box.offsetWidth;
      box.classList.add('pop');
      hugCount++;
    });

    document.getElementById('replayBtn').addEventListener('click', () => {
      playChime(523.25, 0.4, 0.07);
      buildFlipCards();
      const scene = document.getElementById('letterScene');
      scene.classList.remove('open');
      document.getElementById('toggleLetterBtn').textContent = 'Open letter 💌🩷';
      document.getElementById('toFinaleBtn').classList.remove('show');
      letterOpened = false;
      hugCount = 0;
      document.getElementById('hugNoteBox').textContent = 'Tap below to catch your Christmas hug, cutie 🤗🩷';
      goToStage(1);
    });

    // =========================================================
    // FALLING SNOW CANVAS
    // =========================================================
    const canvas = document.getElementById('snowCanvas');
    const ctx = canvas.getContext('2d');
    let flakes = [];
    let snowAnimId = null;

    function resizeSnow() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const targetCount = Math.min(68, Math.max(28, Math.floor(window.innerWidth / 16)));
      flakes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.6 + Math.random() * 3.4,
        speedY: 0.45 + Math.random() * 1.15,
        drift: Math.random() * Math.PI * 2,
        opacity: 0.35 + Math.random() * 0.55,
        isPink: Math.random() < 0.30
      }));
    }

    function drawSnow() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.drift += 0.015;
        f.x += Math.sin(f.drift) * 0.55;

        if (f.y > canvas.height + 8) {
          f.y = -8;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 8) f.x = -8;
        if (f.x < -8) f.x = canvas.width + 8;

        ctx.beginPath();
        if (f.isPink) {
          // 🩷 tiny heart instead of a plain dot
          const s = f.r * 1.7;
          ctx.moveTo(f.x, f.y + s * 0.55);
          ctx.bezierCurveTo(f.x - s, f.y - s * 0.25, f.x - s * 0.45, f.y - s, f.x, f.y - s * 0.35);
          ctx.bezierCurveTo(f.x + s * 0.45, f.y - s, f.x + s, f.y - s * 0.25, f.x, f.y + s * 0.55);
          ctx.fillStyle = `rgba(255, 111, 165, ${f.opacity * 0.75})`;
        } else {
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        }
        ctx.fill();
      }
      snowAnimId = requestAnimationFrame(drawSnow);
    }

    window.addEventListener('resize', resizeSnow);

    // Init
    buildFlipCards();
    populateLetter();
    resizeSnow();
    if (snowAnimId) cancelAnimationFrame(snowAnimId);
    drawSnow();
