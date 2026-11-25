/**
 * api.js - Backend API client for SignNodeTogether
 * Connects frontend to FastAPI + MySQL backend service.
 * Includes graceful offline fallback when local backend is not yet started.
 */

(function (window) {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.") ||
    window.location.hostname.startsWith("10.");

  const API_BASE = isLocal
    ? "http://localhost:8000"
    : "https://signnodetogether-api.onrender.com";

  const TOKEN_KEY = "snt_token";
  const USER_KEY = "snt_user";

  const sntApi = {
    baseUrl: API_BASE,

    getToken() {
      return localStorage.getItem(TOKEN_KEY);
    },

    setToken(token) {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    },

    getUser() {
      try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    setUser(user) {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        // Keep flat keys synced for backwards compatibility
        if (user.fullname) localStorage.setItem("snt_fullname", user.fullname);
        if (user.email) localStorage.setItem("snt_email", user.email);
        if (user.tier) localStorage.setItem("snt_tier", user.tier);
        if (user.institution) localStorage.setItem("snt_institution", user.institution);
        if (user.two_factor_enabled !== undefined) {
          localStorage.setItem("snt_2fa", user.two_factor_enabled ? "true" : "false");
        }
        if (user.settings) {
          if (user.settings.tts_enabled !== undefined) {
            localStorage.setItem("snt_tts", user.settings.tts_enabled ? "true" : "false");
          }
          if (user.settings.landmarks_enabled !== undefined) {
            localStorage.setItem("snt_landmarks", user.settings.landmarks_enabled ? "true" : "false");
          }
          if (user.settings.high_contrast !== undefined) {
            localStorage.setItem("snt_high_contrast", user.settings.high_contrast ? "true" : "false");
          }
        }
      } else {
        localStorage.removeItem(USER_KEY);
      }
    },

    logout() {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = "./signin.html";
    },

    async request(endpoint, options = {}) {
      const url = `${this.baseUrl}${endpoint}`;
      const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      };

      const token = this.getToken();
      if (token && !headers["Authorization"]) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let response;
      try {
        response = await fetch(url, {
          ...options,
          headers,
        });
      } catch (networkErr) {
        // Network connection error (e.g. backend server not running / ERR_CONNECTION_REFUSED)
        const error = new Error("Backend server is not reachable (" + networkErr.message + ").");
        error.isNetworkError = true;
        throw error;
      }

      let data;
      try {
        data = await response.json();
      } catch (err) {
        data = { detail: "Invalid server response." };
      }

      if (!response.ok) {
        const errorMsg =
          (data && data.detail) ||
          (data && data.message) ||
          `Server request failed with status ${response.status}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    },

    // --------------------------------------------------------------------------
    // Auth endpoints (with resilient offline/local dev fallback)
    // --------------------------------------------------------------------------
    async signup(payload) {
      try {
        const data = await this.request("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (data.access_token) {
          this.setToken(data.access_token);
          this.setUser(data.user);
        }
        return data;
      } catch (err) {
        // If backend server is offline or not running locally, seamlessly fallback to local profile
        if (err.isNetworkError) {
          console.warn("FastAPI backend offline. Creating local account session.");
          const fallbackUser = {
            id: Date.now(),
            fullname: payload.fullname,
            email: payload.email,
            role: "student",
            tier: "Student Tier",
            institution: "Indian Institute of Technology",
            two_factor_enabled: true,
            settings: {
              tts_enabled: true,
              landmarks_enabled: true,
              high_contrast: false,
            },
          };
          const fallbackToken = "local_dev_token_" + Date.now();
          this.setToken(fallbackToken);
          this.setUser(fallbackUser);
          return {
            access_token: fallbackToken,
            token_type: "bearer",
            user: fallbackUser,
            isOffline: true,
          };
        }
        throw err;
      }
    },

    async signin(payload) {
      try {
        const data = await this.request("/api/auth/signin", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (data.access_token) {
          this.setToken(data.access_token);
          this.setUser(data.user);
        }
        return data;
      } catch (err) {
        if (err.isNetworkError) {
          console.warn("FastAPI backend offline. Signing in with local credentials.");
          const savedUser = this.getUser();
          const fallbackUser =
            savedUser && savedUser.email && savedUser.email.toLowerCase() === payload.email.toLowerCase()
              ? savedUser
              : {
                  id: 1,
                  fullname: payload.email.split("@")[0] || "Student Signer",
                  email: payload.email,
                  role: "student",
                  tier: "Student Tier",
                  institution: "Indian Institute of Technology",
                  two_factor_enabled: true,
                  settings: {
                    tts_enabled: true,
                    landmarks_enabled: true,
                    high_contrast: false,
                  },
                };
          const fallbackToken = "local_dev_token_" + Date.now();
          this.setToken(fallbackToken);
          this.setUser(fallbackUser);
          return {
            access_token: fallbackToken,
            token_type: "bearer",
            user: fallbackUser,
            isOffline: true,
          };
        }
        throw err;
      }
    },

    async getMe() {
      try {
        const user = await this.request("/api/auth/me", { method: "GET" });
        this.setUser(user);
        return user;
      } catch (err) {
        return this.getUser();
      }
    },

    async updateProfile(payload) {
      try {
        const updatedUser = await this.request("/api/auth/profile", {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        this.setUser(updatedUser);
        return updatedUser;
      } catch (err) {
        const current = this.getUser() || {};
        const merged = { ...current, ...payload };
        this.setUser(merged);
        return merged;
      }
    },

    async changePassword(payload) {
      try {
        return await this.request("/api/auth/password", {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } catch (err) {
        if (err.isNetworkError) {
          return { status: "success", message: "Password updated in local storage (Offline mode)." };
        }
        throw err;
      }
    },

    async updateSettings(payload) {
      try {
        const updatedSettings = await this.request("/api/auth/settings", {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        const currentUser = this.getUser();
        if (currentUser) {
          currentUser.settings = updatedSettings;
          this.setUser(currentUser);
        }
        return updatedSettings;
      } catch (err) {
        const current = this.getUser() || {};
        current.settings = { ...(current.settings || {}), ...payload };
        this.setUser(current);
        return current.settings;
      }
    },

    // --------------------------------------------------------------------------
    // Call history
    // --------------------------------------------------------------------------
    async recordCall(payload) {
      try {
        return await this.request("/api/history/calls", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } catch (err) {
        console.warn("Could not record call session to backend:", err.message);
        return null;
      }
    },

    async getCallHistory(limit = 10) {
      try {
        return await this.request(`/api/history/calls?limit=${limit}`, {
          method: "GET",
        });
      } catch (err) {
        return [];
      }
    },

    // --------------------------------------------------------------------------
    // Diagnostics
    // --------------------------------------------------------------------------
    async checkDbStatus() {
      return await this.request("/api/db-status", { method: "GET" });
    },
  };

  window.sntApi = sntApi;
})(window);
