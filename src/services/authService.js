import api, {
  STORAGE_USER_KEY,
  STORAGE_TOKEN_KEY,
  STORAGE_REFRESH_TOKEN_KEY,
} from "./api";

export const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  SIGNIN: "/auth/signin",
  PROFILE: "/auth/profile",
  REFRESH: "/auth/refresh",
};

/**
 * Extracts a user-friendly error string from FastAPI/Pydantic responses.
 */
export function formatErrorMessage(
  err,
  defaultMsg = "An unexpected error occurred."
) {
  if (!err) return defaultMsg;
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((d) =>
        d.msg ? d.msg.replace(/^Value error, /, "") : JSON.stringify(d)
      )
      .join(". ");
  }
  return err.response?.data?.message || err.message || defaultMsg;
}

/**
 * Raw Auth API client targeting FastAPI endpoints.
 */
export const authApi = {
  login: async ({ email_address, password }) => {
    const res = await api.post(AUTH_ENDPOINTS.LOGIN, {
      email_address,
      password,
    });
    return res.data;
  },

  signin: async ({ name, email_address, password, phone_number }) => {
    const payload = {
      name: name?.trim() || null,
      email_address: email_address?.trim().toLowerCase(),
      password,
      phone_number: phone_number?.trim() || null,
    };
    const res = await api.post(AUTH_ENDPOINTS.SIGNIN, payload);
    return res.data;
  },

  profile: async () => {
    const res = await api.get(AUTH_ENDPOINTS.PROFILE);
    return res.data;
  },

  refresh: async (refresh_token) => {
    const res = await api.post(AUTH_ENDPOINTS.REFRESH, { refresh_token });
    return res.data;
  },

  logout: async (refresh_token) => {
    const res = await api.post(AUTH_ENDPOINTS.LOGOUT, { refresh_token });
    return res.data;
  },
};

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(STORAGE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function loginUser({ email, password, remember = true }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error("Please enter your email address.");
  }
  if (!password) {
    throw new Error("Please enter your password.");
  }

  try {
    const response = await authApi.login({
      email_address: cleanEmail,
      password,
    });

    const tokenData = response.data;
    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;

    localStorage.setItem(STORAGE_TOKEN_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(STORAGE_REFRESH_TOKEN_KEY, refreshToken);
    }

    let userProfile = null;
    try {
      const profileRes = await authApi.profile();
      userProfile = profileRes.data;
    } catch (profileErr) {
      console.warn("Could not fetch user profile details:", profileErr);
    }

    const userData = {
      id: userProfile?.user_id || "auth_user",
      name:
        userProfile?.name || cleanEmail.split("@")[0].replace(/[._-]/g, " "),
      email: userProfile?.email || cleanEmail,
      role: userProfile?.role || "user",
      department: "Enterprise",
      token: accessToken,
    };

    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
    return userData;
  } catch (err) {
    const errorMsg = formatErrorMessage(
      err,
      "Authentication failed. Please check your credentials."
    );
    throw new Error(errorMsg);
  }
}

export async function signupUser({
  name,
  email,
  password,
  phone_number = null,
}) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!cleanName) {
    throw new Error("Please enter your full name.");
  }
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password || password.length < 8) {
    throw new Error("Password must be between 8 and 128 characters long.");
  }

  try {
    await authApi.signin({
      name: cleanName,
      email_address: cleanEmail,
      password,
      phone_number: phone_number || null,
    });

    return await loginUser({
      email: cleanEmail,
      password,
      remember: true,
    });
  } catch (err) {
    const errorMsg = formatErrorMessage(
      err,
      "Account creation failed. Please check your details."
    );
    throw new Error(errorMsg);
  }
}

export async function logoutUser() {
  try {
    const refreshToken = localStorage.getItem(STORAGE_REFRESH_TOKEN_KEY);
    if (refreshToken) {
      await authApi.logout(refreshToken);
    }
  } catch (err) {
    console.warn("Backend logout notification warning:", err);
  } finally {
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_REFRESH_TOKEN_KEY);
    } catch (e) {
      console.warn("Error clearing auth storage:", e);
    }
  }
}

export async function fetchProfile() {
  try {
    const res = await authApi.profile();
    return res.data;
  } catch {
    return null;
  }
}
