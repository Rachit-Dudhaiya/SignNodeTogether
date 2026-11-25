/**
 * api.js - Backend API client for SignNodeTogether
 * Connects frontend to FastAPI + MySQL database service.
 * Performs strict authentication (User, Profile, VideoCall, Videos).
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
        const prof = user.profile || user;
        if (prof.fullname) localStorage.setItem("snt_fullname", prof.fullname);
        if (user.email) localStorage.setItem("snt_email", user.email);
        if (prof.tier) localStorage.setItem("snt_tier", prof.tier);
        if (prof.institution) localStorage.setItem("snt_institution", prof.institution);
        if (prof.two_factor_enabled !== undefined) {
          localStorage.setItem("snt_2fa", prof.two_factor_enabled ? "true" : "false");
        }
        if (prof.tts_enabled !== undefined) {
          localStorage.setItem("snt_tts", prof.tts_enabled ? "true" : "false");
        }
        if (prof.landmarks_enabled !== undefined) {
          localStorage.setItem("snt_landmarks", prof.landmarks_enabled ? "true" : "false");
        }
        if (prof.high_contrast !== undefined) {
          localStorage.setItem("snt_high_contrast", prof.high_contrast ? "true" : "false");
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
        const error = new Error(
          "Cannot connect to the backend server. Please verify your internet or ensure the backend server is running."
        );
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
    // Strict Authentication & Profile (Users & Profiles tables)
    // --------------------------------------------------------------------------
    async signup(payload) {
      const data = await this.request("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (data.access_token) {
        this.setToken(data.access_token);
        this.setUser(data.user);
      }
      return data;
    },

    async signin(payload) {
      const data = await this.request("/api/auth/signin", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (data.access_token) {
        this.setToken(data.access_token);
        this.setUser(data.user);
      }
      return data;
    },

    async getMe() {
      const user = await this.request("/api/auth/me", { method: "GET" });
      this.setUser(user);
      return user;
    },

    async updateProfile(payload) {
      const updatedProfile = await this.request("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const currentUser = this.getUser();
      if (currentUser) {
        currentUser.profile = updatedProfile;
        this.setUser(currentUser);
      }
      return updatedProfile;
    },

    async changePassword(payload) {
      return await this.request("/api/auth/password", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    },

    async updateSettings(payload) {
      const updatedProfile = await this.request("/api/auth/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const currentUser = this.getUser();
      if (currentUser) {
        currentUser.profile = updatedProfile;
        this.setUser(currentUser);
      }
      return updatedProfile;
    },

    // --------------------------------------------------------------------------
    // Video Calls (video_calls table)
    // --------------------------------------------------------------------------
    async recordCall(payload) {
      return await this.request("/api/video-calls", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },

    async getCallHistory(limit = 20) {
      return await this.request(`/api/video-calls?limit=${limit}`, {
        method: "GET",
      });
    },

    // --------------------------------------------------------------------------
    // Educational Videos (videos table)
    // --------------------------------------------------------------------------
    async getVideos(category) {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      return await this.request(`/api/videos${query}`, { method: "GET" });
    },

    async getVideoById(videoId) {
      return await this.request(`/api/videos/${videoId}`, { method: "GET" });
    },

    // --------------------------------------------------------------------------
    // Database Health Diagnostics
    // --------------------------------------------------------------------------
    async checkDbStatus() {
      return await this.request("/api/db-status", { method: "GET" });
    },
  };

  window.sntApi = sntApi;
})(window);
