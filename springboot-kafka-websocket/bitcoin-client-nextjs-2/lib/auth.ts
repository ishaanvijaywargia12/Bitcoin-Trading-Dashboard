// lib/auth.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9081";

interface AuthPayload {
  email: string;
  password: string;
}

export async function signup(payload: AuthPayload) {
  const res = await fetch(`${API_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include"
  });
  if (!res.ok) {
    throw new Error((await res.text()) || "Signup failed");
  }
  return res.text(); // or JSON depending on your backend response
}

export async function login(payload: AuthPayload): Promise<string> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include"
  });
  if (!res.ok) {
    throw new Error((await res.text()) || "Login failed");
  }
  const { token } = await res.json();
  return token; // caller will pass token to AuthContext.login()
}