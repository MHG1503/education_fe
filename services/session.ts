import type { LoginResponse } from "../types";

export const saveSession = (session: LoginResponse) => {
  localStorage.setItem("token", session.token);
  localStorage.setItem("refreshToken", session.refreshToken);
  localStorage.setItem(
    "user",
    JSON.stringify({ id: session.id, username: session.username, role: session.role })
  );
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};
