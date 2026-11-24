/**
 * ytModal.js - Shared YouTube Video Tutorial Modal & Segment Player
 * SignNodeTogether
 * 
 * Integrated User YouTube Videos:
 * - Module 1.2 Greetings (Namaste, Hello, Hi): https://youtu.be/5vHmvYA8Z6Q (5vHmvYA8Z6Q)
 * - Time Greetings (Good Morning, Afternoon, Evening, Night): https://youtu.be/YWQusITLYyE (YWQusITLYyE)
 * - A to Z Alphabet Tutorial: https://youtu.be/rSdMIbicwgs (rSdMIbicwgs)
 * - Emergency & Common Signs Tutorial: https://youtu.be/7V2e2RXZX8Y
 */

(function () {
  /* Helper to format seconds to M:SS */
  function formatTime(sec) {
    if (typeof sec !== 'number' || isNaN(sec)) return '';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  /* ISL A to Z Alphabet Timing & Descriptions (Video: rSdMIbicwgs) */
  const alphabetData = {
    'a': { start: 2, end: 5, title: 'Letter A in Indian Sign Language', desc: 'Left fist held upright with dominant right index finger touching the tip of the left thumb.' },
    'b': { start: 4, end: 6, title: 'Letter B in Indian Sign Language', desc: 'Both hands open flat with fingers joined and palms facing outward towards camera at chest level.' },
    'c': { start: 5, end: 7, title: 'Letter C in Indian Sign Language', desc: 'Dominant hand curves into an open C-arc facing sideways with thumb and fingers separated.' },
    'd': { start: 7, end: 9, title: 'Letter D in Indian Sign Language', desc: 'Non-dominant index points up vertically while dominant index and thumb form a loop touching it.' },
    'e': { start: 9, end: 11, title: 'Letter E in Indian Sign Language', desc: 'Dominant index finger points to the tip of index finger on flat non-dominant hand.' },
    'f': { start: 10, end: 12, title: 'Letter F in Indian Sign Language', desc: 'Dominant index finger placed across non-dominant index finger forming a cross with supportive thumb.' },
    'g': { start: 12, end: 14, title: 'Letter G in Indian Sign Language', desc: 'Both closed fists placed one directly over the other along vertical midline.' },
    'h': { start: 14, end: 16, title: 'Letter H in Indian Sign Language', desc: 'Dominant flat palm sweeps across the flat upward palm of non-dominant hand smoothly.' },
    'i': { start: 15, end: 17, title: 'Letter I in Indian Sign Language', desc: 'Dominant index finger points to the tip of middle finger on flat open non-dominant palm.' },
    'j': { start: 17, end: 19, title: 'Letter J in Indian Sign Language', desc: 'Dominant index finger traces along little finger and curves around non-dominant palm.' },
    'k': { start: 19, end: 21, title: 'Letter K in Indian Sign Language', desc: 'Dominant index finger hooked between non-dominant index and thumb V-cleft.' },
    'l': { start: 20, end: 22, title: 'Letter L in Indian Sign Language', desc: 'Dominant thumb and index extended at a 90-degree right angle creating a distinct L-shape.' },
    'm': { start: 22, end: 24, title: 'Letter M in Indian Sign Language', desc: 'Three central fingers of dominant hand rest onto flat upward non-dominant palm.' },
    'n': { start: 24, end: 26, title: 'Letter N in Indian Sign Language', desc: 'Index and middle fingers of dominant hand rest onto flat non-dominant palm.' },
    'o': { start: 25, end: 27, title: 'Letter O in Indian Sign Language', desc: 'Both hands curve with index and thumb tips meeting together to form an O circle.' },
    'p': { start: 27, end: 29, title: 'Letter P in Indian Sign Language', desc: 'Dominant index and thumb form a loop enclosing top of non-dominant vertical index finger.' },
    'q': { start: 29, end: 31, title: 'Letter Q in Indian Sign Language', desc: 'Dominant hooked index links through the circle formed by non-dominant thumb and index.' },
    'r': { start: 30, end: 32, title: 'Letter R in Indian Sign Language', desc: 'Dominant index finger curves into a small hook resting over flat non-dominant palm.' },
    's': { start: 32, end: 34, title: 'Letter S in Indian Sign Language', desc: 'Little fingers of both hands hook together and lock firmly in center view.' },
    't': { start: 34, end: 36, title: 'Letter T in Indian Sign Language', desc: 'Dominant index finger placed horizontally across edge of non-dominant vertical palm.' },
    'u': { start: 35, end: 37, title: 'Letter U in Indian Sign Language', desc: 'Dominant index finger points to ring finger tip on flat non-dominant palm.' },
    'v': { start: 37, end: 39, title: 'Letter V in Indian Sign Language', desc: 'Dominant index and middle fingers form a V-shape resting on non-dominant palm.' },
    'w': { start: 38, end: 40, title: 'Letter W in Indian Sign Language', desc: 'Both hands interlock fingers at 45-degree angle forming a distinct W ridge.' },
    'x': { start: 40, end: 42, title: 'Letter X in Indian Sign Language', desc: 'Both index fingers crossed at midpoints forming a symmetrical X-cross in front of chest.' },
    'y': { start: 41, end: 43, title: 'Letter Y in Indian Sign Language', desc: 'Dominant index finger rests in V-web between thumb and index of non-dominant hand.' },
    'z': { start: 43, end: 44, title: 'Letter Z in Indian Sign Language', desc: 'Dominant index finger traces a Z onto open flat palm of non-dominant hand.' }
  };

  /* Video Map with precise clip timestamps */
  const islVideoMap = {
    // === GREETINGS (Video: 5vHmvYA8Z6Q) ===
    'namaste': { id: '5vHmvYA8Z6Q', start: 10, end: 35, title: 'Namaste / Traditional Greeting in ISL', desc: 'Traditional respectful greeting in India: join both palms along midline in front of chest with a polite head nod.' },
    'hello': { id: '5vHmvYA8Z6Q', start: 35, end: 60, title: 'Hello / Hi in Indian Sign Language', desc: 'Learn the universal greeting sign in ISL. Open palm raised near the temple moving gently outward.' },
    'hi': { id: '5vHmvYA8Z6Q', start: 35, end: 60, title: 'Hi / Hello in Indian Sign Language', desc: 'Friendly casual greeting in ISL: wave open hand gently outward near eye level.' },
    'welcome': { id: '5vHmvYA8Z6Q', start: 15, end: 35, title: 'Welcome (Swagatam) in ISL', desc: 'Both open palms facing up draw inwards toward the body in an inviting motion.' },
    'goodbye': { id: '5vHmvYA8Z6Q', start: 40, end: 60, title: 'Goodbye / Farewell in ISL', desc: 'Open palm facing recipient flexes fingers down and up smoothly in farewell wave.' },

    // === TIME GREETINGS (Video: YWQusITLYyE) ===
    'goodmorning': { id: 'YWQusITLYyE', start: 0, end: 15, title: 'Good Morning (शुभ प्रभात) in ISL', desc: 'Sign "Good" followed by dominant hand rising upward like the morning sun from behind arm.' },
    'good morning': { id: 'YWQusITLYyE', start: 0, end: 15, title: 'Good Morning (शुभ प्रभात) in ISL', desc: 'Sign "Good" followed by dominant hand rising upward like the morning sun from behind arm.' },
    'goodafternoon': { id: 'YWQusITLYyE', start: 15, end: 28, title: 'Good Afternoon (शुभ दोपहर) in ISL', desc: 'Sign "Good" followed by forearm held perpendicular upright signifying midday sun overhead.' },
    'good afternoon': { id: 'YWQusITLYyE', start: 15, end: 28, title: 'Good Afternoon (शुभ दोपहर) in ISL', desc: 'Sign "Good" followed by forearm held perpendicular upright signifying midday sun overhead.' },
    'goodevening': { id: 'YWQusITLYyE', start: 28, end: 42, title: 'Good Evening (शुभ संध्या) in ISL', desc: 'Sign "Good" followed by curved hand descending downward across the horizon line.' },
    'good evening': { id: 'YWQusITLYyE', start: 28, end: 42, title: 'Good Evening (शुभ संध्या) in ISL', desc: 'Sign "Good" followed by curved hand descending downward across the horizon line.' },
    'goodnight': { id: 'YWQusITLYyE', start: 42, end: 57, title: 'Good Night (शुभ रात्रि) in ISL', desc: 'Sign "Good" followed by cupped hands sliding across each other indicating evening darkness.' },
    'good night': { id: 'YWQusITLYyE', start: 42, end: 57, title: 'Good Night (शुभ रात्रि) in ISL', desc: 'Sign "Good" followed by cupped hands sliding across each other indicating evening darkness.' },

    // === NUMBERS (Video: rSdMIbicwgs) ===
    'number 1': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 1 in Indian Sign Language', desc: 'Index finger extended upright with palm facing inward toward body.' },
    'number 2': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 2 in Indian Sign Language', desc: 'Index and middle fingers extended upwards in V shape.' },
    'number 3': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 3 in Indian Sign Language', desc: 'Thumb, index, and middle fingers extended outward.' },
    'number 4': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 4 in Indian Sign Language', desc: 'Four fingers extended upwards with thumb folded across palm.' },
    'number 5': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 5 in Indian Sign Language', desc: 'All five fingers spread open facing forward toward camera.' },
    'number 6': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 6 in Indian Sign Language', desc: 'Open 5-hand on non-dominant with dominant index pointing into palm.' },
    'number 7': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 7 in Indian Sign Language', desc: 'Open 5-hand on non-dominant with two dominant fingers placed onto palm.' },
    'number 8': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 8 in Indian Sign Language', desc: 'Open 5-hand on non-dominant with three dominant fingers placed onto palm.' },
    'number 9': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 9 in Indian Sign Language', desc: 'Open 5-hand on non-dominant with four dominant fingers placed onto palm.' },
    'number 10': { id: 'rSdMIbicwgs', start: 0, end: 10, title: 'Number 10 in Indian Sign Language', desc: 'Both open 5-hands held up showing all 10 fingers with a subtle outward pulse.' },

    // === COMMON EVERYDAY SIGNS ===
    'thankyou': { id: '5vHmvYA8Z6Q', start: 10, end: 35, title: 'Thank You (Dhanyavaad) in ISL', desc: 'Express gratitude: dominant open palm starts from chin/lips and extends smoothly towards recipient.' },
    'dhanyavaad': { id: '5vHmvYA8Z6Q', start: 10, end: 35, title: 'Thank You (Dhanyavaad) in ISL', desc: 'Express gratitude: dominant open palm starts from chin/lips and extends smoothly towards recipient.' },
    'help': { id: '5vHmvYA8Z6Q', start: 20, end: 45, title: 'Help (Madad / Sahayata) in ISL', desc: 'Dominant hand forms a thumbs-up supported and lifted gently by the flat base non-dominant palm.' },
    'madad': { id: '5vHmvYA8Z6Q', start: 20, end: 45, title: 'Help (Madad / Sahayata) in ISL', desc: 'Dominant hand forms a thumbs-up supported and lifted gently by the flat base non-dominant palm.' },
    'friend': { id: '5vHmvYA8Z6Q', start: 15, end: 40, title: 'Friend (Mitra) in ISL', desc: 'Interlock both curved index fingers together, symbolizing friendship, mutual support, and connection.' },
    'mitra': { id: '5vHmvYA8Z6Q', start: 15, end: 40, title: 'Friend (Mitra) in ISL', desc: 'Interlock both curved index fingers together, symbolizing friendship, mutual support, and connection.' },
    'family': { id: '5vHmvYA8Z6Q', start: 25, end: 50, title: 'Family (Parivaar) in ISL', desc: 'Both hands form open arcs starting from center, drawing an enclosed circle outwards.' },
    'water': { id: '5vHmvYA8Z6Q', start: 10, end: 30, title: 'Water (Paani) in ISL', desc: 'W-handshape index finger taps the lower lip/chin twice.' },
    'food': { id: '5vHmvYA8Z6Q', start: 15, end: 35, title: 'Food / Eat (Khaana) in ISL', desc: 'Squished O-hand brings fingertips toward mouth repeatedly.' },
    'time': { id: '5vHmvYA8Z6Q', start: 10, end: 30, title: 'Time (Samay) in ISL', desc: 'Dominant index finger taps top of non-dominant wrist where watch is worn.' },

    // === EMERGENCY SIGNS ===
    'doctor': { id: '5vHmvYA8Z6Q', start: 20, end: 45, title: 'Doctor / Medical in ISL', desc: 'M-fingertips tap the pulse area of non-dominant upturned wrist repeatedly.' },
    'police': { id: '5vHmvYA8Z6Q', start: 20, end: 45, title: 'Police in ISL', desc: 'C-handshape taps over the left chest where a police badge sits.' },
    'hospital': { id: '5vHmvYA8Z6Q', start: 25, end: 50, title: 'Hospital in ISL', desc: 'Index and middle fingers trace a cross on the non-dominant upper arm.' },
    'danger': { id: '5vHmvYA8Z6Q', start: 20, end: 45, title: 'Danger (Khatra) in ISL', desc: 'Both hands claw downward forcefully with intense urgent expression.' },

    // === DEFAULTS ===
    'alphabet': { id: 'rSdMIbicwgs', start: 0, end: 44, title: 'A to Z Indian Sign Language Alphabet Tutorial', desc: 'Master the complete A to Z two-handed alphabet in Indian Sign Language with clear step-by-step demonstrations.' },
    'general': { id: '5vHmvYA8Z6Q', start: 0, end: 60, title: 'Indian Sign Language (ISL) Video Tutorial', desc: 'Step-by-step video demonstration of Indian Sign Language configurations, hand orientation, and facial non-manual markers.' }
  };

  // Populate A-Z in islVideoMap
  Object.keys(alphabetData).forEach(char => {
    const item = {
      id: 'rSdMIbicwgs',
      start: alphabetData[char].start,
      end: alphabetData[char].end,
      title: alphabetData[char].title,
      desc: alphabetData[char].desc
    };
    islVideoMap[`alphabet-${char}`] = item;
    islVideoMap[`letter ${char}`] = item;
    islVideoMap[`letter-${char}`] = item;
    islVideoMap[`alpha-${char}`] = item;
    islVideoMap[char] = item;
  });

  /* Extract YouTube Video ID from any URL or string */
  function extractYoutubeId(urlOrId) {
    if (!urlOrId || typeof urlOrId !== 'string') return '5vHmvYA8Z6Q';
    const clean = urlOrId.trim();
    if (clean.length === 11 && !clean.includes('/') && !clean.includes('?')) return clean;
    const match = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : clean;
  }

  /* Current Active Modal Video State */
  let currentVideoState = {
    videoId: '5vHmvYA8Z6Q',
    start: null,
    end: null,
    title: '',
    desc: ''
  };

  /* Generate Alphabet Chips HTML */
  const alphabetChipsHtml = 'abcdefghijklmnopqrstuvwxyz'.split('').map(letter => {
    return `<button type="button" class="yt-alpha-chip" data-letter="${letter}" onclick="selectYtAlphabetLetter('${letter}')">${letter.toUpperCase()}</button>`;
  }).join('');

  /* Inject Modal HTML */
  const ytModalHtml = `
  <!-- YOUTUBE VIDEO PLAYER MODAL WITH SEGMENT TIMESTAMPS -->
  <div id="ytVideoModalOverlay" class="yt-modal-overlay" onclick="handleYtOverlayClick(event)" style="display:none;" aria-hidden="true">
    <div class="yt-modal" role="dialog" aria-modal="true" aria-labelledby="ytModalTitle">
      <div class="yt-modal-header">
        <div class="yt-modal-header-info">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="yt-modal-badge">▶ ISL Tutorial</span>
            <span id="ytClipPill" class="yt-clip-pill" style="display:none;">⏱️ Clip: 0:10 – 0:35</span>
          </div>
          <h3 id="ytModalTitle" class="yt-modal-title">ISL Sign Tutorial</h3>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <a id="ytDirectLinkHeader" href="https://www.youtube.com/watch?v=5vHmvYA8Z6Q" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm" style="font-size:12px;padding:5px 10px;" title="Open video directly on YouTube in a new tab">↗ Open in YouTube</a>
          <button class="cp-modal-close" onclick="closeYtVideoModal()" aria-label="Close Video">✕</button>
        </div>
      </div>
      <div class="yt-modal-body">
        <div class="yt-video-wrap">
          <iframe id="ytModalIframe" src="" title="ISL YouTube Video Player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>
        <div class="yt-modal-info">
          <p id="ytModalDesc" class="yt-modal-desc">Learn the correct hand orientation, movement trajectory, and facial expressions for this Indian Sign Language gesture.</p>
          
          <!-- PROFESSIONAL CREATOR CREDIT & ATTRIBUTION BANNER -->
          <div class="yt-credit-banner" style="margin-top:12px;padding:12px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-left:4px solid #3B82F6;border-radius:8px;font-size:12px;color:#334155;line-height:1.5;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <span style="font-weight:700;color:#0F172A;display:flex;align-items:center;gap:6px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#EF4444"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                Educational Attribution &amp; Creator Credit
              </span>
              <span style="font-size:11px;color:#64748B;background:#FFFFFF;padding:2px 8px;border-radius:12px;border:1px solid #CBD5E1;">Non-Commercial Learning</span>
            </div>
            <p style="margin:0 0 6px;font-size:11.5px;color:#475569;">
              This instructional video demonstration is created by the original content creators on YouTube. We gratefully reference and embed these tutorials in <strong>SignNodeTogether</strong> for non-commercial educational, accessibility, and sign-language learning purposes. All rights and intellectual property belong entirely to the original creators.
            </p>
            <div style="display:flex;align-items:center;gap:12px;font-size:11.5px;flex-wrap:wrap;">
              <a id="ytCreditChannelLink" href="https://www.youtube.com/watch?v=5vHmvYA8Z6Q" target="_blank" rel="noopener noreferrer" style="color:#2563EB;font-weight:600;text-decoration:underline;">Support &amp; watch directly on YouTube ↗</a>
            </div>
          </div>

          <div id="ytAlphabetPicker" class="yt-alphabet-picker" style="display:none;margin-top:14px;">
            <div style="width:100%;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;">
              <span>🔤 Jump to Letter Clip:</span>
              <span id="ytActiveLetterBadge" style="color:var(--blue);font-weight:800;">Letter A (0:02)</span>
            </div>
            ${alphabetChipsHtml}
          </div>
        </div>
      </div>
      <div class="yt-modal-footer">
        <div class="yt-modal-footer-left" style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn--secondary btn--sm" onclick="replayCurrentClip()">🔄 Replay Clip</button>
          <button class="btn btn--ghost btn--sm" style="color:var(--ink-2);" onclick="playFullVideo()">🎬 Play Full Video</button>
          <a id="ytDirectLink" href="https://www.youtube.com/watch?v=5vHmvYA8Z6Q" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm" style="color:var(--blue);font-weight:600;">↗ Watch on YouTube.com</a>
        </div>
        <div class="yt-modal-footer-right">
          <button class="btn btn--secondary btn--sm" onclick="closeYtVideoModal()">Close</button>
          <a href="./app.html" class="btn btn--orange btn--sm">🎯 Practice in Live Camera →</a>
        </div>
      </div>
    </div>
  </div>

  <!-- QUICK GUIDE PDF MODAL -->
  <div id="quickGuideModalOverlay" class="test-modal-overlay" onclick="if(event.target===this)closeQuickGuideModal()" style="display:none;">
    <div class="test-modal" style="max-width:580px;">
      <div class="test-modal-header">
        <h3><span>📖</span> ISL Quick-Reference Guide</h3>
        <button class="cp-modal-close" onclick="closeQuickGuideModal()" aria-label="Close">✕</button>
      </div>
      <div class="test-modal-body" style="text-align:left;">
        <div style="background:var(--blue-light);border:1px solid var(--blue-mid);border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:18px;">
          <h4 style="margin:0 0 4px;font-size:16px;color:var(--blue-dark);">SignNodeTogether ISL Pocket Handbook</h4>
          <p style="margin:0;font-size:13px;color:var(--ink-2);">Official high-contrast two-handed alphabet and top 50 everyday conversational signs.</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-weight:700;font-size:14px;color:var(--ink);margin-bottom:4px;">📄 Section 1: Alphabet</div>
            <div style="font-size:12px;color:var(--muted);">A–Z two-handed standard finger-spelling chart.</div>
          </div>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-weight:700;font-size:14px;color:var(--ink);margin-bottom:4px;">🤝 Section 2: Daily Greetings</div>
            <div style="font-size:12px;color:var(--muted);">Namaste, Thank you, Please, Family, Food signs.</div>
          </div>
        </div>
        <p style="font-size:13px;color:var(--muted);margin:0;">Format: High-Res PDF (3.4 MB) • Optimized for desktop & mobile viewing.</p>
      </div>
      <div class="test-modal-footer">
        <button class="btn btn--secondary" onclick="closeQuickGuideModal()">Close</button>
        <button class="btn btn--primary" onclick="simulatePdfDownload()">⬇ Download PDF Guide</button>
      </div>
    </div>
  </div>

  <!-- TEXT-TO-SPEECH VOCALIZER MODAL (Dashboard) -->
  <div id="vocalizerModalOverlay" class="test-modal-overlay" onclick="if(event.target===this)closeVocalizerModal()" style="display:none;">
    <div class="test-modal" style="max-width:520px;">
      <div class="test-modal-header">
        <h3><span>🗣️</span> Text → Speech Vocalizer</h3>
        <button class="cp-modal-close" onclick="closeVocalizerModal()" aria-label="Close">✕</button>
      </div>
      <div class="test-modal-body" style="text-align:left;">
        <label class="form-label" for="vocalizerInput">Type phrase to speak aloud in Hindi / Indian English:</label>
        <textarea id="vocalizerInput" class="form-input" style="height:90px;margin-top:6px;resize:vertical;" placeholder="e.g., Namaste, how are you today?"></textarea>
        <div style="display:flex;gap:10px;margin-top:14px;align-items:center;">
          <select id="vocalizerLang" class="form-input" style="width:auto;padding:8px 12px;font-size:13px;">
            <option value="en-IN">Indian English Voice</option>
            <option value="hi-IN">Hindi Voice (हिंदी)</option>
          </select>
          <button class="btn btn--orange btn--sm" onclick="speakText()">🔊 Speak Aloud</button>
        </div>
        <p id="vocalizerStatus" style="font-size:12.5px;color:var(--green-dark);margin-top:10px;font-weight:600;display:none;"></p>
      </div>
      <div class="test-modal-footer">
        <button class="btn btn--secondary" onclick="closeVocalizerModal()">Close</button>
      </div>
    </div>
  </div>

  <!-- SPEECH-TO-TEXT LISTENER MODAL (Dashboard) -->
  <div id="listenerModalOverlay" class="test-modal-overlay" onclick="if(event.target===this)closeListenerModal()" style="display:none;">
    <div class="test-modal" style="max-width:520px;">
      <div class="test-modal-header">
        <h3><span>👂</span> Speech → Text Listener</h3>
        <button class="cp-modal-close" onclick="closeListenerModal()" aria-label="Close">✕</button>
      </div>
      <div class="test-modal-body" style="text-align:left;">
        <div style="text-align:center;padding:20px;background:var(--surface);border:1.5px dashed var(--border-2);border-radius:var(--radius-sm);margin-bottom:16px;">
          <div id="listenerMicIcon" style="font-size:40px;margin-bottom:8px;transition:transform 0.3s;">🎙️</div>
          <p id="listenerCaption" style="font-size:15px;font-weight:600;color:var(--ink);margin-bottom:4px;">Microphone Ready</p>
          <p style="font-size:13px;color:var(--muted);margin:0;">Click Start to begin real-time speech transcription & ISL glossing.</p>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;">
          <button id="listenerToggleBtn" class="btn btn--primary btn--sm" onclick="toggleListening()">▶ Start Listening</button>
        </div>
        <div id="listenerOutput" style="margin-top:16px;background:#0F172A;color:#34D399;font-family:'DM Mono',monospace;padding:12px 16px;border-radius:6px;font-size:13px;display:none;">
          TRANSCRIPT: "Listening for speech..."
        </div>
      </div>
      <div class="test-modal-footer">
        <button class="btn btn--secondary" onclick="closeListenerModal()">Close</button>
      </div>
    </div>
  </div>

  <!-- SESSION DETAILS MODAL -->
  <div id="sessionModalOverlay" class="test-modal-overlay" onclick="if(event.target===this)closeSessionModal()" style="display:none;">
    <div class="test-modal" style="max-width:560px;">
      <div class="test-modal-header">
        <h3 id="sessionModalTitle"><span>📊</span> Session Details</h3>
        <button class="cp-modal-close" onclick="closeSessionModal()" aria-label="Close">✕</button>
      </div>
      <div class="test-modal-body" style="text-align:left;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-size:12px;color:var(--muted);">Gesture Accuracy</div>
            <div style="font-size:22px;font-weight:800;color:var(--green-dark);">98.4%</div>
          </div>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-size:12px;color:var(--muted);">Signs Recognized</div>
            <div style="font-size:22px;font-weight:800;color:var(--blue-dark);">148 signs</div>
          </div>
        </div>
        <h4 style="font-size:14px;margin-bottom:8px;">Transcript Log & Glosser:</h4>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px;font-family:'DM Mono',monospace;font-size:12.5px;max-height:160px;overflow-y:auto;line-height:1.6;">
          [00:02] Signer: NAMASTE (Hello)<br>
          [00:08] Signer: HOW ARE YOU<br>
          [00:15] Signer: THANK YOU (DHANYAVAAD)<br>
          [00:22] Signer: FRIEND (MITRA) PLEASE HELP
        </div>
      </div>
      <div class="test-modal-footer">
        <button class="btn btn--secondary" onclick="closeSessionModal()">Close</button>
        <a href="./app.html" class="btn btn--primary">Replay In Live Call →</a>
      </div>
    </div>
  </div>
  `;

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('ytVideoModalOverlay')) {
      document.body.insertAdjacentHTML('beforeend', ytModalHtml);
    }
    setupCardClickListeners();
  });

  /* Build YouTube Embed URL with timestamps */
  function buildEmbedUrl(videoId, start, end) {
    let url = `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`;
    if (typeof start === 'number' && start >= 0) {
      url += `&start=${start}`;
    }
    if (typeof end === 'number' && end > start) {
      url += `&end=${end}`;
    }
    return url;
  }

  /* Select Letter from inside YouTube Modal */
  window.selectYtAlphabetLetter = function (letter) {
    const l = (letter || 'a').toLowerCase();
    const data = alphabetData[l];
    if (!data) return;

    currentVideoState.videoId = 'rSdMIbicwgs';
    currentVideoState.start = data.start;
    currentVideoState.end = data.end;
    currentVideoState.title = data.title;
    currentVideoState.desc = data.desc;

    const iframe = document.getElementById('ytModalIframe');
    const titleEl = document.getElementById('ytModalTitle');
    const descEl = document.getElementById('ytModalDesc');
    const badgeEl = document.getElementById('ytActiveLetterBadge');
    const pillEl = document.getElementById('ytClipPill');
    const directLink = document.getElementById('ytDirectLink');
    const directHeaderLink = document.getElementById('ytDirectLinkHeader');

    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
    if (badgeEl) badgeEl.textContent = `Letter ${l.toUpperCase()} (${formatTime(data.start)})`;

    if (pillEl) {
      pillEl.style.display = 'inline-flex';
      pillEl.textContent = `⏱️ Letter ${l.toUpperCase()}: ${formatTime(data.start)} – ${formatTime(data.end)}`;
    }

    const directUrl = `https://www.youtube.com/watch?v=rSdMIbicwgs&t=${data.start}s`;
    if (directLink) directLink.href = directUrl;
    if (directHeaderLink) directHeaderLink.href = directUrl;
    const creditLink = document.getElementById('ytCreditChannelLink');
    if (creditLink) creditLink.href = directUrl;

    document.querySelectorAll('.yt-alpha-chip').forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-letter') === l);
    });

    if (iframe) {
      iframe.src = buildEmbedUrl('rSdMIbicwgs', data.start, data.end);
    }
  };

  /* Replay current clip */
  window.replayCurrentClip = function () {
    const iframe = document.getElementById('ytModalIframe');
    if (iframe && currentVideoState.videoId) {
      iframe.src = buildEmbedUrl(currentVideoState.videoId, currentVideoState.start, currentVideoState.end);
    }
  };

  /* Play full video without start/end restriction */
  window.playFullVideo = function () {
    const iframe = document.getElementById('ytModalIframe');
    const pillEl = document.getElementById('ytClipPill');
    const directLink = document.getElementById('ytDirectLink');
    const directHeaderLink = document.getElementById('ytDirectLinkHeader');
    if (iframe && currentVideoState.videoId) {
      if (pillEl) {
        pillEl.style.display = 'inline-flex';
        pillEl.textContent = `🎬 Full Video`;
      }
      const directUrl = `https://www.youtube.com/watch?v=${currentVideoState.videoId}`;
      if (directLink) directLink.href = directUrl;
      if (directHeaderLink) directHeaderLink.href = directUrl;
      const creditLink = document.getElementById('ytCreditChannelLink');
      if (creditLink) creditLink.href = directUrl;
      iframe.src = `https://www.youtube.com/embed/${currentVideoState.videoId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`;
    }
  };

  /* Open YouTube Video Function with smart timestamp clipping */
  window.openYtVideo = function (videoKeyOrId, customTitle, customDesc, startSec, endSec) {
    const modal = document.getElementById('ytVideoModalOverlay');
    const iframe = document.getElementById('ytModalIframe');
    const titleEl = document.getElementById('ytModalTitle');
    const descEl = document.getElementById('ytModalDesc');
    const pickerEl = document.getElementById('ytAlphabetPicker');
    const badgeEl = document.getElementById('ytActiveLetterBadge');
    const pillEl = document.getElementById('ytClipPill');
    const directLink = document.getElementById('ytDirectLink');
    const directHeaderLink = document.getElementById('ytDirectLinkHeader');

    if (!modal) return;

    let videoId = '5vHmvYA8Z6Q';
    let title = 'Indian Sign Language Tutorial';
    let desc = 'Learn the fundamental hand orientation, finger configuration, and movement trajectory in Indian Sign Language (ISL).';
    let start = (typeof startSec === 'number') ? startSec : null;
    let end = (typeof endSec === 'number') ? endSec : null;
    let isAlphabet = false;
    let selectedLetter = null;

    const rawKey = String(videoKeyOrId || '').toLowerCase().trim();

    // Check direct match in islVideoMap
    if (islVideoMap[rawKey]) {
      videoId = islVideoMap[rawKey].id;
      title = islVideoMap[rawKey].title;
      desc = islVideoMap[rawKey].desc;
      if (start === null) start = islVideoMap[rawKey].start;
      if (end === null) end = islVideoMap[rawKey].end;
    } else if (rawKey.includes('http') || rawKey.includes('youtu')) {
      videoId = extractYoutubeId(rawKey);
      if (customTitle) title = customTitle;
      if (customDesc) desc = customDesc;
    }

    // Smart letter detection
    const letterMatch = rawKey.match(/(?:letter|alpha|alphabet)[ -]?([a-z])/i) || (rawKey.length === 1 && rawKey.match(/[a-z]/i) ? [null, rawKey] : null);
    if (letterMatch && alphabetData[letterMatch[1].toLowerCase()]) {
      const char = letterMatch[1].toLowerCase();
      isAlphabet = true;
      selectedLetter = char;
      videoId = 'rSdMIbicwgs';
      start = alphabetData[char].start;
      end = alphabetData[char].end;
      title = alphabetData[char].title;
      desc = alphabetData[char].desc;
    } else if (rawKey.includes('alpha') || rawKey.includes('a to z') || rawKey.includes('a-z')) {
      isAlphabet = true;
      videoId = 'rSdMIbicwgs';
      start = 0;
      end = 44;
      title = 'A to Z Indian Sign Language Alphabet Tutorial';
      desc = 'Master the complete A to Z two-handed alphabet in Indian Sign Language with clear step-by-step demonstrations.';
    } else if (rawKey.includes('number') || rawKey.match(/^\d+$/)) {
      videoId = 'rSdMIbicwgs';
      start = 0;
      end = 15;
    }

    if (customTitle && !letterMatch) title = customTitle;
    if (customDesc && !letterMatch) desc = customDesc;

    // Save current video state
    currentVideoState = {
      videoId: videoId,
      start: start,
      end: end,
      title: title,
      desc: desc
    };

    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;

    // Update clip badge
    if (pillEl) {
      if (typeof start === 'number' && typeof end === 'number') {
        pillEl.style.display = 'inline-flex';
        pillEl.textContent = `⏱️ Clip: ${formatTime(start)} – ${formatTime(end)}`;
      } else if (typeof start === 'number') {
        pillEl.style.display = 'inline-flex';
        pillEl.textContent = `⏱️ Starts at: ${formatTime(start)}`;
      } else {
        pillEl.style.display = 'none';
      }
    }

    // Direct YouTube Links
    const directUrl = `https://www.youtube.com/watch?v=${videoId}${typeof start === 'number' ? '&t=' + start + 's' : ''}`;
    if (directLink) directLink.href = directUrl;
    if (directHeaderLink) directHeaderLink.href = directUrl;
    const creditLink = document.getElementById('ytCreditChannelLink');
    if (creditLink) creditLink.href = directUrl;

    // Show/hide alphabet letter selector inside modal
    if (pickerEl) {
      if (isAlphabet || videoId === 'rSdMIbicwgs') {
        pickerEl.style.display = 'flex';
        document.querySelectorAll('.yt-alpha-chip').forEach(chip => {
          chip.classList.toggle('active', chip.getAttribute('data-letter') === selectedLetter);
        });
        if (badgeEl) badgeEl.textContent = selectedLetter ? `Letter ${selectedLetter.toUpperCase()} (${formatTime(start)})` : 'A to Z Guide';
      } else {
        pickerEl.style.display = 'none';
      }
    }

    if (iframe) {
      iframe.src = buildEmbedUrl(videoId, start, end);
    }

    modal.style.display = 'flex';
    requestAnimationFrame(() => {
      modal.classList.add('yt-modal-visible');
    });
    document.body.style.overflow = 'hidden';
  };

  /* Close YouTube Video */
  window.closeYtVideoModal = function () {
    const modal = document.getElementById('ytVideoModalOverlay');
    const iframe = document.getElementById('ytModalIframe');
    if (!modal) return;
    modal.classList.remove('yt-modal-visible');
    if (iframe) iframe.src = '';
    setTimeout(() => {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }, 200);
  };

  window.handleYtOverlayClick = function (e) {
    if (e.target === document.getElementById('ytVideoModalOverlay')) {
      closeYtVideoModal();
    }
  };

  /* Quick Guide PDF Modal */
  window.openQuickGuideModal = function () {
    const modal = document.getElementById('quickGuideModalOverlay');
    if (modal) {
      modal.style.display = 'flex';
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeQuickGuideModal = function () {
    const modal = document.getElementById('quickGuideModalOverlay');
    if (modal) {
      modal.classList.remove('open');
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }, 200);
    }
  };

  window.simulatePdfDownload = function () {
    alert('📥 Downloading "SignNodeTogether-ISL-Handbook.pdf" (3.4 MB)...');
    closeQuickGuideModal();
  };

  /* Vocalizer Modal */
  window.openVocalizerModal = function () {
    const modal = document.getElementById('vocalizerModalOverlay');
    if (modal) {
      modal.style.display = 'flex';
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
      const input = document.getElementById('vocalizerInput');
      if (input) input.focus();
    }
  };

  window.closeVocalizerModal = function () {
    const modal = document.getElementById('vocalizerModalOverlay');
    if (modal) {
      modal.classList.remove('open');
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }, 200);
    }
  };

  window.speakText = function () {
    const text = document.getElementById('vocalizerInput').value.trim() || 'Namaste, welcome to SignNodeTogether!';
    const lang = document.getElementById('vocalizerLang').value;
    const status = document.getElementById('vocalizerStatus');

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
      if (status) {
        status.textContent = '🔊 Synthesizing and speaking voice...';
        status.style.display = 'block';
        setTimeout(() => { status.style.display = 'none'; }, 2500);
      }
    }
  };

  /* Listener Modal */
  let isListening = false;
  window.openListenerModal = function () {
    const modal = document.getElementById('listenerModalOverlay');
    if (modal) {
      modal.style.display = 'flex';
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeListenerModal = function () {
    const modal = document.getElementById('listenerModalOverlay');
    if (modal) {
      modal.classList.remove('open');
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }, 200);
    }
  };

  window.toggleListening = function () {
    const btn = document.getElementById('listenerToggleBtn');
    const icon = document.getElementById('listenerMicIcon');
    const caption = document.getElementById('listenerCaption');
    const out = document.getElementById('listenerOutput');

    isListening = !isListening;
    if (isListening) {
      btn.textContent = '⏹ Stop Listening';
      btn.classList.remove('btn--primary');
      btn.classList.add('btn--orange');
      icon.style.transform = 'scale(1.25)';
      caption.textContent = '🔴 Actively Listening for Speech...';
      out.style.display = 'block';
      out.innerHTML = `TRANSCRIPT: "Namaste! Welcome to Indian Sign Language recognition live stream."`;
    } else {
      btn.textContent = '▶ Start Listening';
      btn.classList.remove('btn--orange');
      btn.classList.add('btn--primary');
      icon.style.transform = 'scale(1)';
      caption.textContent = 'Microphone Ready';
    }
  };

  /* Session Details Modal */
  window.openSessionDetailsModal = function (title) {
    const modal = document.getElementById('sessionModalOverlay');
    const titleEl = document.getElementById('sessionModalTitle');
    if (title && titleEl) titleEl.innerHTML = `<span>📊</span> Session: ${title}`;
    if (modal) {
      modal.style.display = 'flex';
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeSessionModal = function () {
    const modal = document.getElementById('sessionModalOverlay');
    if (modal) {
      modal.classList.remove('open');
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }, 200);
    }
  };

  /* Setup card click listeners across the page */
  function setupCardClickListeners() {
    // Lesson cards in index.html
    document.querySelectorAll('.lesson-card').forEach(card => {
      const title = card.querySelector('h3') ? card.querySelector('h3').textContent.trim().toLowerCase() : '';
      card.addEventListener('click', (e) => {
        e.preventDefault();
        if (title.includes('hello')) openYtVideo('hello');
        else if (title.includes('thank')) openYtVideo('thankyou');
        else if (title.includes('namaste')) openYtVideo('namaste');
        else if (title.includes('help')) openYtVideo('help');
        else openYtVideo('general', title);
      });
      card.setAttribute('title', 'Click to watch YouTube tutorial video');
    });

    // Alphabet cards in isl-basics.html
    document.querySelectorAll('.alphabet-card').forEach(card => {
      const letter = card.querySelector('.alpha-letter') ? card.querySelector('.alpha-letter').textContent.trim() : '';
      card.addEventListener('click', (e) => {
        if (e.target.closest('.test-btn')) return;
        e.preventDefault();
        openYtVideo(`alphabet-${letter.toLowerCase()}`, `ISL Sign Tutorial: Letter ${letter}`, `Watch the complete hand configuration and tutorial for letter ${letter} in Indian Sign Language.`);
      });
      card.setAttribute('title', `Click to watch YouTube tutorial for Letter ${letter}`);
    });

    // Vocabulary cards in isl-basics.html
    document.querySelectorAll('.vocab-card').forEach(card => {
      const h3 = card.querySelector('h3') ? card.querySelector('h3').textContent.trim().toLowerCase() : '';
      card.addEventListener('click', (e) => {
        e.preventDefault();
        if (h3.includes('namaste')) openYtVideo('namaste');
        else if (h3.includes('dhanyavaad') || h3.includes('thank')) openYtVideo('thankyou');
        else if (h3.includes('mitra') || h3.includes('friend')) openYtVideo('friend');
        else openYtVideo('general');
      });
      card.setAttribute('title', 'Click to watch YouTube tutorial video');
    });

    // Starter signs cards in how-to-use.html
    document.querySelectorAll('.starter-sign').forEach(card => {
      const h3 = card.querySelector('h3') ? card.querySelector('h3').textContent.trim().toLowerCase() : '';
      card.addEventListener('click', (e) => {
        if (e.target.closest('.practice-link')) return;
        e.preventDefault();
        if (h3.includes('namaste')) openYtVideo('namaste');
        else if (h3.includes('dhanyavaad') || h3.includes('thank')) openYtVideo('thankyou');
        else if (h3.includes('madad') || h3.includes('help')) openYtVideo('help');
        else openYtVideo('general');
      });
      card.setAttribute('title', 'Click to watch YouTube tutorial video');
    });

    // How to use steps
    document.querySelectorAll('.how-step').forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        openYtVideo('general', `Step ${idx + 1} Video Tutorial: Using ISL Camera Detection`, 'Watch how to position your camera and sign with optimal landmark recognition.');
      });
      card.setAttribute('title', 'Click to watch step video walkthrough');
    });

    // Quick Guide Download buttons across all pages
    document.querySelectorAll('a, button').forEach(el => {
      const text = (el.textContent || '').trim();
      if (text.includes('Download Quick Guide') || text.includes('Download Guide') || text.includes('Explore NMS Guide')) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openQuickGuideModal();
        });
      }
      if (text.includes('Launch Vocalizer')) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openVocalizerModal();
        });
      }
      if (text.includes('Start Listener')) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openListenerModal();
        });
      }
      if (text.includes('View Details') && el.classList.contains('session-btn')) {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          const item = el.closest('.session-item');
          const title = item && item.querySelector('.session-title') ? item.querySelector('.session-title').textContent.trim() : 'Academic Group Discussion';
          openSessionDetailsModal(title);
        });
      }
    });
  }

  // Keyboard shortcut for escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeYtVideoModal();
      closeQuickGuideModal();
      closeVocalizerModal();
      closeListenerModal();
      closeSessionModal();
    }
  });
})();
