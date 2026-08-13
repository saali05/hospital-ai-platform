export const tokenManager = {
  getAccessToken: () => {
    return localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
  },

  getRefreshToken: () => {
    return localStorage.getItem("refresh_token") || sessionStorage.getItem("refresh_token");
  },

  getUser: () => {
    const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch (e) {
      return null;
    }
  },

  setTokens: (access, refresh, rememberMe = false) => {
    tokenManager.clear();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("access_token", access);
    storage.setItem("refresh_token", refresh);
  },

  updateAccessToken: (access) => {
    if (localStorage.getItem("refresh_token")) {
      localStorage.setItem("access_token", access);
    } else if (sessionStorage.getItem("refresh_token")) {
      sessionStorage.setItem("access_token", access);
    } else {
      sessionStorage.setItem("access_token", access);
    }
  },

  updateRefreshToken: (refresh) => {
    if (localStorage.getItem("refresh_token")) {
      localStorage.setItem("refresh_token", refresh);
    } else if (sessionStorage.getItem("refresh_token")) {
      sessionStorage.setItem("refresh_token", refresh);
    }
  },

  setUser: (user, rememberMe = false) => {
    // Determine storage based on where tokens are stored
    const storage = (rememberMe || localStorage.getItem("refresh_token")) ? localStorage : sessionStorage;
    storage.setItem("user", JSON.stringify(user));
  },

  clear: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    sessionStorage.removeItem("user");
  },
};
