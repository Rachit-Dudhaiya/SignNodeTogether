/**
 * changePasswordModal.js
 * Shared Change Password popup — auto-injected into every page.
 * Usage: just include this script; call openChangePasswordModal() from any button.
 */

(function () {
  /* ── Inject modal HTML ── */
  const modalHTML = `
  <div id="changePasswordOverlay" class="cp-modal-overlay" onclick="handleCpOverlayClick(event)" style="display:none;" aria-hidden="true">
    <div class="cp-modal" role="dialog" aria-modal="true" aria-labelledby="cpModalTitle">
      <div class="cp-modal-header">
        <div class="cp-modal-icon">🔐</div>
        <div>
          <h2 class="cp-modal-title" id="cpModalTitle">Change Password</h2>
          <p class="cp-modal-subtitle">Keep your account safe with a strong password</p>
        </div>
        <button class="cp-modal-close" onclick="closeChangePasswordModal()" aria-label="Close">✕</button>
      </div>

      <div class="cp-modal-body">
        <!-- Current Password -->
        <div class="form-group">
          <label class="form-label" for="cpCurrentPassword">Current Password</label>
          <div class="form-input-wrap">
            <input class="form-input" type="password" id="cpCurrentPassword" placeholder="Enter current password" autocomplete="current-password" />
            <span class="form-input-icon" onclick="cpToggleVisibility('cpCurrentPassword', this)" title="Show / hide">👁</span>
          </div>
        </div>

        <!-- New Password -->
        <div class="form-group">
          <label class="form-label" for="cpNewPassword">New Password</label>
          <div class="form-input-wrap">
            <input class="form-input" type="password" id="cpNewPassword" placeholder="Enter new password" autocomplete="new-password" oninput="cpCheckStrength(this.value)" />
            <span class="form-input-icon" onclick="cpToggleVisibility('cpNewPassword', this)" title="Show / hide">👁</span>
          </div>
          <div class="cp-strength-wrap" id="cpStrengthWrap" style="display:none;">
            <div class="cp-strength-bar"><div class="cp-strength-fill" id="cpStrengthFill"></div></div>
            <span class="cp-strength-label" id="cpStrengthLabel"></span>
          </div>
        </div>

        <!-- Confirm Password -->
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="cpConfirmPassword">Confirm New Password</label>
          <div class="form-input-wrap">
            <input class="form-input" type="password" id="cpConfirmPassword" placeholder="Repeat new password" autocomplete="new-password" />
            <span class="form-input-icon" onclick="cpToggleVisibility('cpConfirmPassword', this)" title="Show / hide">👁</span>
          </div>
          <p class="cp-error" id="cpError" style="display:none;"></p>
        </div>
      </div>

      <div class="cp-modal-footer">
        <button class="btn btn--secondary" onclick="closeChangePasswordModal()">Cancel</button>
        <button class="btn btn--primary" id="cpSaveBtn" onclick="cpSubmit()">Update Password</button>
      </div>
    </div>
  </div>`;

  document.addEventListener('DOMContentLoaded', function () {
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  });

  /* ── Esc key handler ── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var overlay = document.getElementById('changePasswordOverlay');
      if (overlay && overlay.style.display !== 'none') closeChangePasswordModal();
    }
  });

  /* ── Public API ── */
  window.openChangePasswordModal = function () {
    var overlay = document.getElementById('changePasswordOverlay');
    overlay.style.display = 'flex';
    overlay.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { overlay.classList.add('cp-modal-visible'); });
    document.getElementById('cpCurrentPassword').focus();
    document.body.style.overflow = 'hidden';
  };

  window.closeChangePasswordModal = function () {
    var overlay = document.getElementById('changePasswordOverlay');
    overlay.classList.remove('cp-modal-visible');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.addEventListener('transitionend', function () {
      overlay.style.display = 'none';
    }, { once: true });

    /* Reset fields */
    ['cpCurrentPassword', 'cpNewPassword', 'cpConfirmPassword'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.value = ''; el.type = 'password'; }
    });
    var sw = document.getElementById('cpStrengthWrap');
    if (sw) sw.style.display = 'none';
    var err = document.getElementById('cpError');
    if (err) { err.style.display = 'none'; err.textContent = ''; }
    var btn = document.getElementById('cpSaveBtn');
    if (btn) { btn.textContent = 'Update Password'; btn.disabled = false; btn.style.background = ''; }
    document.body.style.overflow = '';
  };

  window.handleCpOverlayClick = function (e) {
    if (e.target === e.currentTarget) closeChangePasswordModal();
  };

  window.cpToggleVisibility = function (inputId, icon) {
    var inp = document.getElementById(inputId);
    if (!inp) return;
    if (inp.type === 'password') { inp.type = 'text'; icon.textContent = '🙈'; }
    else { inp.type = 'password'; icon.textContent = '👁'; }
  };

  window.cpCheckStrength = function (val) {
    var wrap  = document.getElementById('cpStrengthWrap');
    var fill  = document.getElementById('cpStrengthFill');
    var label = document.getElementById('cpStrengthLabel');
    if (!wrap) return;
    if (!val) { wrap.style.display = 'none'; return; }
    wrap.style.display = 'flex';
    var score = 0;
    if (val.length >= 8)          score++;
    if (val.length >= 12)         score++;
    if (/[A-Z]/.test(val))        score++;
    if (/[0-9]/.test(val))        score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    var levels = [
      { pct: '20%', color: '#EF4444', text: 'Very weak' },
      { pct: '40%', color: '#F97316', text: 'Weak' },
      { pct: '60%', color: '#EAB308', text: 'Fair' },
      { pct: '80%', color: '#22C55E', text: 'Strong' },
      { pct: '100%', color: '#16A34A', text: 'Very strong' },
    ];
    var lvl = levels[Math.max(0, score - 1)] || levels[0];
    fill.style.width      = lvl.pct;
    fill.style.background = lvl.color;
    label.textContent     = lvl.text;
    label.style.color     = lvl.color;
  };

  window.cpSubmit = async function () {
    var cur  = document.getElementById('cpCurrentPassword').value.trim();
    var nw   = document.getElementById('cpNewPassword').value;
    var conf = document.getElementById('cpConfirmPassword').value;
    var btn  = document.getElementById('cpSaveBtn');

    cpHideError();
    if (!cur)           { cpShowError('Please enter your current password.'); return; }
    if (nw.length < 6)  { cpShowError('New password must be at least 6 characters.'); return; }
    if (nw !== conf)    { cpShowError('Passwords do not match. Please try again.'); return; }

    btn.textContent = 'Updating…';
    btn.disabled = true;

    try {
      if (window.sntApi && window.sntApi.getToken()) {
        await window.sntApi.changePassword({
          current_password: cur,
          new_password: nw
        });
      }
      btn.textContent    = '✓ Password Updated';
      btn.style.background = 'var(--green)';
      setTimeout(function () { closeChangePasswordModal(); }, 1200);
    } catch (err) {
      btn.textContent = 'Update Password';
      btn.disabled = false;
      cpShowError(err.message || 'Failed to update password. Please check your current password.');
    }
  };

  function cpShowError(msg) {
    var err = document.getElementById('cpError');
    if (!err) return;
    err.textContent = msg;
    err.style.display = 'block';
    err.classList.add('cp-error-shake');
    setTimeout(function () { err.classList.remove('cp-error-shake'); }, 400);
  }

  function cpHideError() {
    var err = document.getElementById('cpError');
    if (err) { err.style.display = 'none'; err.textContent = ''; }
  }
})();
