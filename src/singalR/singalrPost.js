// signalr.js
import * as signalR from "@microsoft/signalr";

let connection = null;

// 🔹 初始化 Hub 連線
export const initSignalR = async () => {
  if (connection) return connection; // 已連線就直接回傳

  connection = new signalR.HubConnectionBuilder()
    .withUrl("https://localhost:7231/posthub", {
      accessTokenFactory: () => localStorage.getItem("token") // 若有 JWT
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

  try {
    await connection.start();
    console.log("SignalR connected");
  } catch (err) {
    console.error("SignalR connection error: ", err);
  }

  return connection;
};

// 🔹 取得連線
export const getConnection = () => connection;
