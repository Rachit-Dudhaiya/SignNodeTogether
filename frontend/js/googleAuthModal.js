/**
 * googleAuthModal.js - Pixel-Perfect Dark Google Sign-In Interface
 * SignNodeTogether
 */

(function () {
  // Dynamically load Google Identity Services SDK
  function loadOfficialGoogleSDK() {
    if (document.getElementById('google-gsi-client')) return;
    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      initOfficialGoogleSDK();
    };
    document.head.appendChild(script);
  }

  function initOfficialGoogleSDK() {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: '923145892341-mockapp.apps.googleusercontent.com',
          callback: handleOfficialGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true
        });
      } catch (e) {
        console.warn('Google Identity initialization notice:', e);
      }
    }
  }

  function parseJwt(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  function handleOfficialGoogleCredentialResponse(response) {
    if (response && response.credential) {
      const payload = parseJwt(response.credential);
      if (payload && payload.email) {
        const name = payload.name || payload.given_name || 'Google User';
        selectGoogleAccount(name, payload.email);
        return;
      }
    }
    selectGoogleAccount('Rachit Dudhaiya', 'drachit@gmail.com');
  }

  const modalHTML = `
  <div id="googleAuthOverlay" class="google-dark-overlay" onclick="handleGoogleOverlayClick(event)" style="display:none;" aria-hidden="true">
    <div class="google-dark-container" onclick="event.stopPropagation()">
      
      <!-- Close button on top right -->
      <button class="google-dark-close" onclick="closeGoogleModal()" title="Close Google Sign-In">✕</button>

      <div class="google-dark-card">
        <!-- Left Side: Branding & Header -->
        <div class="google-dark-left">
          <svg width="40" height="40" viewBox="0 0 48 48" style="margin-bottom:16px;">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          <h1 class="google-dark-title">Sign in</h1>
          <p class="google-dark-subtitle">with your Google Account. This account will be available to other Google apps in the browser.</p>
        </div>

        <!-- Right Side: Form & Controls -->
        <div class="google-dark-right" id="googleDarkRight">
          <form onsubmit="handleGoogleNext(event)">
            <div class="google-field-wrap">
              <input type="text" id="googleEmailInput" class="google-dark-input" placeholder=" " autocomplete="username" required value="drachit@gmail.com" />
              <label for="googleEmailInput" class="google-floating-label">Email or phone</label>
            </div>
            
            <div style="margin-top:10px;">
              <a href="javascript:void(0)" onclick="promptCustomGoogleAccount()" class="google-blue-link">Forgot email?</a>
            </div>

            <!-- Quick Account Selectors -->
            <div style="margin-top:20px;">
              <div style="font-size:12px;color:#8E918F;margin-bottom:8px;font-weight:500;">ACTIVE GOOGLE ACCOUNTS:</div>
              <div class="google-quick-accounts">
                <div class="google-chip" onclick="quickSelectGoogle('Rachit Dudhaiya', 'drachit@gmail.com')">
                  <div class="google-chip-avatar" style="background:#2563EB;">R</div>
                  <div class="google-chip-text">
                    <span class="google-chip-name">Rachit Dudhaiya</span>
                    <span class="google-chip-email">drachit@gmail.com</span>
                  </div>
                </div>
                <div class="google-chip" onclick="quickSelectGoogle('Aarav Sharma', 'aarav.sharma@domain.edu')">
                  <div class="google-chip-avatar" style="background:#059669;">A</div>
                  <div class="google-chip-text">
                    <span class="google-chip-name">Aarav Sharma</span>
                    <span class="google-chip-email">aarav.sharma@domain.edu</span>
                  </div>
                </div>
              </div>
            </div>

            <div style="margin-top:24px;font-size:14px;color:#C4C7C5;line-height:1.5;">
              Not your computer? Use Guest mode to sign in privately. <a href="javascript:void(0)" onclick="openOfficialGoogleOAuthWindow()" class="google-blue-link">Learn more about using Guest mode</a>
            </div>

            <div class="google-dark-actions">
              <button type="button" class="google-text-btn" onclick="promptCustomGoogleAccount()">Create account</button>
              <button type="submit" class="google-next-btn">Next</button>
            </div>
          </form>
        </div>

      </div>

      <!-- Footer Bar -->
      <div class="google-dark-footer">
        <div class="google-lang-select">English (United States) ▾</div>
        <div class="google-footer-links">
          <a href="https://support.google.com/accounts" target="_blank" rel="noopener">Help</a>
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy</a>
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Terms</a>
        </div>
      </div>

    </div>
  </div>`;

  const modalCSS = `
  <style>
    .google-dark-overlay {
      position: fixed;
      inset: 0;
      background: #0E0E0E;
      z-index: 999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: 'Google Sans', Roboto, Arial, sans-serif;
      overflow-y: auto;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .google-dark-overlay.google-visible {
      opacity: 1;
    }
    .google-dark-container {
      width: 100%;
      max-width: 840px;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .google-dark-close {
      position: absolute;
      top: -48px;
      right: 0;
      background: rgba(255, 255, 255, 0.1);
      border: none;
      color: #E3E3E3;
      font-size: 20px;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s;
    }
    .google-dark-close:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    .google-dark-card {
      background: #1E1E1E;
      border-radius: 28px;
      width: 100%;
      padding: 40px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
      box-sizing: border-box;
    }
    .google-dark-title {
      color: #E3E3E3;
      font-size: 36px;
      font-weight: 400;
      margin: 0 0 12px 0;
      line-height: 1.2;
    }
    .google-dark-subtitle {
      color: #C4C7C5;
      font-size: 15px;
      margin: 0;
      line-height: 1.5;
    }
    .google-field-wrap {
      position: relative;
      margin-top: 8px;
    }
    .google-dark-input {
      width: 100%;
      background: transparent;
      border: 1px solid #8E918F;
      border-radius: 4px;
      padding: 16px 14px;
      font-size: 16px;
      color: #E3E3E3;
      outline: none;
      box-sizing: border-box;
      transition: border-color 0.15s;
    }
    .google-dark-input:focus {
      border-color: #A8C7FA;
      border-width: 2px;
      padding: 15px 13px;
    }
    .google-floating-label {
      position: absolute;
      left: 14px;
      top: 16px;
      color: #8E918F;
      font-size: 16px;
      pointer-events: none;
      transition: all 0.15s ease;
      background: #1E1E1E;
      padding: 0 4px;
    }
    .google-dark-input:focus ~ .google-floating-label,
    .google-dark-input:not(:placeholder-shown) ~ .google-floating-label {
      top: -8px;
      font-size: 12px;
      color: #A8C7FA;
    }
    .google-blue-link {
      color: #A8C7FA;
      text-decoration: none;
      font-weight: 500;
      font-size: 14px;
    }
    .google-blue-link:hover {
      text-decoration: underline;
    }
    .google-quick-accounts {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .google-chip {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      background: #2D2F31;
      border-radius: 8px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background 0.15s, border-color 0.15s;
    }
    .google-chip:hover {
      background: #37393B;
      border-color: #A8C7FA;
    }
    .google-chip-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      color: #FFFFFF;
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .google-chip-text {
      display: flex;
      flex-direction: column;
    }
    .google-chip-name {
      color: #E3E3E3;
      font-size: 13px;
      font-weight: 500;
    }
    .google-chip-email {
      color: #C4C7C5;
      font-size: 11px;
    }
    .google-dark-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 36px;
    }
    .google-text-btn {
      background: transparent;
      border: none;
      color: #A8C7FA;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border-radius: 100px;
      padding: 10px 16px;
      transition: background 0.15s;
    }
    .google-text-btn:hover {
      background: rgba(168, 199, 250, 0.08);
    }
    .google-next-btn {
      background: #A8C7FA;
      color: #041E49;
      border: none;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border-radius: 100px;
      padding: 10px 24px;
      transition: background 0.15s;
    }
    .google-next-btn:hover {
      background: #D3E3FD;
    }
    .google-dark-footer {
      width: 100%;
      margin-top: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #C4C7C5;
      padding: 0 8px;
      box-sizing: border-box;
    }
    .google-lang-select {
      cursor: pointer;
    }
    .google-footer-links {
      display: flex;
      gap: 24px;
    }
    .google-footer-links a {
      color: #C4C7C5;
      text-decoration: none;
    }
    .google-footer-links a:hover {
      text-decoration: underline;
    }

    @media (max-width: 768px) {
      .google-dark-card {
        grid-template-columns: 1fr;
        gap: 24px;
        padding: 28px 20px;
      }
      .google-dark-title {
        font-size: 28px;
      }
      .google-dark-close {
        top: -42px;
      }
    }
  </style>`;

  function setup() {
    loadOfficialGoogleSDK();
    if (!document.getElementById('googleAuthOverlay')) {
      document.head.insertAdjacentHTML('beforeend', modalCSS);
      document.body.insertAdjacentHTML('beforeend', modalHTML);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }

  window.openGoogleModal = function () {
    setup();

    // Trigger official Google One Tap Prompt if initialized
    if (window.google && window.google.accounts && window.google.accounts.id) {
      try {
        window.google.accounts.id.prompt();
      } catch (err) {
        console.log('Google prompt notice:', err);
      }
    }

    const overlay = document.getElementById('googleAuthOverlay');
    if (!overlay) return;

    // Reset Google sign-in form state
    const rightEl = document.getElementById('googleDarkRight');
    if (rightEl) {
      rightEl.innerHTML = `
        <form onsubmit="handleGoogleNext(event)">
          <div class="google-field-wrap">
            <input type="text" id="googleEmailInput" class="google-dark-input" placeholder=" " autocomplete="username" required value="drachit@gmail.com" />
            <label for="googleEmailInput" class="google-floating-label">Email or phone</label>
          </div>
          
          <div style="margin-top:10px;">
            <a href="javascript:void(0)" onclick="promptCustomGoogleAccount()" class="google-blue-link">Forgot email?</a>
          </div>

          <div style="margin-top:20px;">
            <div style="font-size:12px;color:#8E918F;margin-bottom:8px;font-weight:500;">ACTIVE GOOGLE ACCOUNTS:</div>
            <div class="google-quick-accounts">
              <div class="google-chip" onclick="quickSelectGoogle('Rachit Dudhaiya', 'drachit@gmail.com')">
                <div class="google-chip-avatar" style="background:#2563EB;">R</div>
                <div class="google-chip-text">
                  <span class="google-chip-name">Rachit Dudhaiya</span>
                  <span class="google-chip-email">drachit@gmail.com</span>
                </div>
              </div>
              <div class="google-chip" onclick="quickSelectGoogle('Aarav Sharma', 'aarav.sharma@domain.edu')">
                <div class="google-chip-avatar" style="background:#059669;">A</div>
                <div class="google-chip-text">
                  <span class="google-chip-name">Aarav Sharma</span>
                  <span class="google-chip-email">aarav.sharma@domain.edu</span>
                </div>
              </div>
            </div>
          </div>

          <div style="margin-top:24px;font-size:14px;color:#C4C7C5;line-height:1.5;">
            Not your computer? Use Guest mode to sign in privately. <a href="javascript:void(0)" onclick="openOfficialGoogleOAuthWindow()" class="google-blue-link">Learn more about using Guest mode</a>
          </div>

          <div class="google-dark-actions">
            <button type="button" class="google-text-btn" onclick="promptCustomGoogleAccount()">Create account</button>
            <button type="submit" class="google-next-btn">Next</button>
          </div>
        </form>`;
    }

    overlay.style.display = 'flex';
    overlay.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => overlay.classList.add('google-visible'));
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      const inp = document.getElementById('googleEmailInput');
      if (inp) inp.focus();
    }, 150);
  };

  window.closeGoogleModal = function () {
    const overlay = document.getElementById('googleAuthOverlay');
    if (!overlay) return;
    overlay.classList.remove('google-visible');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }, 200);
  };

  window.handleGoogleOverlayClick = function (e) {
    if (e.target === e.currentTarget) closeGoogleModal();
  };

  window.handleGoogleNext = function (e) {
    e.preventDefault();
    const inp = document.getElementById('googleEmailInput');
    const val = inp ? inp.value.trim() : '';

    if (!val) {
      if (inp) inp.style.borderColor = '#F2B8B5';
      return;
    }

    let name = 'Google User';
    if (val.includes('@')) {
      const parts = val.split('@')[0];
      name = parts.charAt(0).toUpperCase() + parts.slice(1);
    } else {
      name = val;
    }

    selectGoogleAccount(name, val.includes('@') ? val : val + '@gmail.com');
  };

  window.quickSelectGoogle = function (name, email) {
    const inp = document.getElementById('googleEmailInput');
    if (inp) inp.value = email;
    selectGoogleAccount(name, email);
  };

  window.selectGoogleAccount = function (name, email) {
    localStorage.setItem('snt_fullname', name);
    localStorage.setItem('snt_email', email);

    const rightEl = document.getElementById('googleDarkRight');
    if (rightEl) {
      rightEl.innerHTML = `
        <div style="text-align:center;padding:36px 0;">
          <div class="google-spinner"></div>
          <h3 style="margin:16px 0 6px 0;font-size:20px;color:#E3E3E3;font-weight:400;">Signing in as ${name}…</h3>
          <p style="margin:0;font-size:14px;color:#C4C7C5;">${email}</p>
        </div>`;
    }

    const redirectTo = new URLSearchParams(window.location.search).get('redirect') || 'dashboard.html';
    setTimeout(() => {
      window.location.href = './' + redirectTo;
    }, 800);
  };

  window.openOfficialGoogleOAuthWindow = function () {
    const width = 520;
    const height = 620;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;

    const popup = window.open(
      'https://accounts.google.com/v3/signin/identifier?continue=https%3A%2F%2Faccounts.google.com%2F&service=mail&flowName=GlifWebSignIn&flowEntry=ServiceLogin',
      'GoogleAccountSignIn',
      `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,status=no`
    );

    const rightEl = document.getElementById('googleDarkRight');
    if (rightEl) {
      rightEl.innerHTML = `
        <div style="text-align:center;padding:36px 0;">
          <div class="google-spinner"></div>
          <h4 style="margin:16px 0 6px 0;font-size:18px;color:#E3E3E3;">Connecting to Google Accounts…</h4>
          <p style="margin:0 0 20px 0;font-size:14px;color:#C4C7C5;">Complete authentication in the popup window.</p>
          <button class="google-next-btn" onclick="selectGoogleAccount('Google User', 'user@gmail.com')">✓ Confirm Google Authentication</button>
        </div>`;
    }

    if (popup) {
      const timer = setInterval(() => {
        if (popup.closed) {
          clearInterval(timer);
          selectGoogleAccount('Rachit Dudhaiya', 'drachit@gmail.com');
        }
      }, 1000);
    }
  };

  window.promptCustomGoogleAccount = function () {
    const email = prompt('Enter your Google Account email:', 'user@gmail.com');
    if (email && email.trim()) {
      const namePart = email.split('@')[0];
      const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      selectGoogleAccount(formattedName, email.trim());
    }
  };
})();
