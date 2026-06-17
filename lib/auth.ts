/**
 * auth.ts - Token and session helpers for the standalone mock frontend.
 */

import { ADMIN, ALL_STUDENTS, TEACHERS } from "@/data/mockUsers";

export const TOKEN_KEY = "edusense_token";
export const USER_KEY = "edusense_user";

export const MOCK_AUTH_USERS = {
  teacher: { ...TEACHERS[0], roleId: TEACHERS[0]._id },
  student: { ...ALL_STUDENTS[0], roleId: ALL_STUDENTS[0]._id },
  admin: { ...ADMIN, roleId: ADMIN._id },
} as const;

export const MOCK_LOGIN_ACCOUNTS = [
  {
    label: "Teacher",
    user: MOCK_AUTH_USERS.teacher,
    password: TEACHERS[0].password || "demo123",
  },
  {
    label: "Student",
    user: MOCK_AUTH_USERS.student,
    password: ALL_STUDENTS[0].password || "demo123",
  },
  {
    label: "Admin",
    user: MOCK_AUTH_USERS.admin,
    password: ADMIN.password || "demo123",
  },
] as const;

function getFallbackUser(pathname: string) {
  if (pathname.startsWith("/teacher")) return MOCK_AUTH_USERS.teacher;
  if (pathname.startsWith("/admin")) return MOCK_AUTH_USERS.admin;
  return MOCK_AUTH_USERS.student;
}

export const saveAuth = (token: string, user: any) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const updateUserInfo = (user: any) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const logout = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = "/login";
};

export const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || "mock_token";
};

export const getUser = () => {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(USER_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.removeItem(USER_KEY);
    }
  }

  const fallback = getFallbackUser(window.location.pathname);

  saveAuth(`mock_token_${fallback._id}`, fallback);
  return fallback;
};
