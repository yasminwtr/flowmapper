import { api } from "./api";

type LoginResponse = {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  error?: string;
};

export const createUser = async (data: { name: string; email: string; password: string }) => {
  try {
    const res = await api.post("/user", data);
    return res.data;

  } catch (err: any) {
    const message = err.response?.data?.message || err.response?.data?.error || "Erro ao criar usuário";
    throw new Error(message);
  }
};

export const loginUser = async (data: { email: string; password: string }): Promise<LoginResponse> => {
  try {
    const res = await api.post("/login", data);
    const { token, user } = res.data;
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
    document.cookie = `token=${encodeURIComponent(token)}; path=/;`;
    return res.data;

  } catch (err: any) {
    const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      "Erro ao fazer login";

    throw new Error(message);
  }
};

export const getCurrentUser = () => {
  if (typeof window === "undefined") return null;

  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; path=/; max-age=0";
  window.location.href = "/login";
};