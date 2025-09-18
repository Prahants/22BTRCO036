import axios from "axios";

const BASE_URL = "http://20.244.56.144/evaluation-service/logs";

// This should be stored securely after Authentication
let accessToken: string | null = null;

export function setAccessToken(token: string) {
  accessToken = token;
}

export async function Log(
  stack: "frontend",
  level: "debug" | "info" | "warn" | "error" | "fatal",
  packageName:
    | "api"
    | "component"
    | "hook"
    | "page"
    | "state"
    | "style"
    | "auth"
    | "config"
    | "middleware"
    | "utils",
  message: string
) {
  if (!accessToken) {
    console.warn("Access token not set. Please authenticate first.");
    return;
  }

  try {
    const res = await axios.post(
      BASE_URL,
      {
        stack,
        level,
        package: packageName,
        message,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    console.log("Log created:", res.data);
  } catch (err) {
    console.error("Error creating log:", err);
  }
}