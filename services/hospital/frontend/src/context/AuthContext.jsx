import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import authService from "../api/auth";
import { tokenManager } from "../utils/tokenManager";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleRoleRedirect = useCallback(
    (role) => {
      switch (role) {
        case "ADMIN":
          navigate("/admin/dashboard");
          break;
        case "DOCTOR":
          navigate("/doctor/dashboard");
          break;
        case "PATIENT":
          navigate("/patient/dashboard");
          break;
        case "PHARMACIST":
          navigate("/pharmacist/dashboard");
          break;
        case "LABORATORY":
          navigate("/laboratory/dashboard");
          break;
        default:
          navigate("/login");
          break;
      }
    },
    [navigate]
  );

  const login = async (username, password, rememberMe = false) => {
    const data = await authService.login(username, password);

    tokenManager.setTokens(data.access, data.refresh, rememberMe);

    const decoded = decodeToken(data.access);
    const loggedUser = {
      id: decoded?.user_id || data.user?.id,
      username: decoded?.username || data.user?.username,
      email: decoded?.email || data.user?.email,
      role: decoded?.role || data.user?.role,
    };
    setUser(loggedUser);
    setToken(data.access);
    
    tokenManager.setUser(loggedUser, rememberMe);

    handleRoleRedirect(loggedUser.role);
    return loggedUser;
  };

  const registerPatient = async (patientData) => {
    return await authService.register(patientData);
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    tokenManager.clear();
    navigate("/login");
  }, [navigate]);

  useEffect(() => {
    // Retrieve session from either localStorage or sessionStorage
    const localUser = tokenManager.getUser();
    const localToken = tokenManager.getAccessToken();
    if (localUser && localToken) {
      setUser(localUser);
      setToken(localToken);
    }
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, registerPatient }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const decodeToken = (token) => {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
};
