<template>
  <div>
    <!-- 頁首背景 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">聊天室測試</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <div class="chat-settings">
        <label>
          使用者名稱：
          <input v-model="username" placeholder="輸入使用者名稱" />
        </label>
        <label>
          聊天室 ID：
          <input v-model.number="chatRoomId" type="number" min="1" />
        </label>
        <button @click="createRoom">建立聊天室</button>
        <button @click="joinRoom">加入聊天室</button>
        <button @click="leaveRoom">離開聊天室</button>
      </div>

      <div class="chat-box">
        <ul ref="messageList">
          <li v-for="msg in messages" :key="msg.id">
            [{{ msg.senderType }}] {{ msg.senderId }}: {{ msg.message }}
          </li>
        </ul>
        <div class="send-box">
          <input
            v-model="newMessage"
            placeholder="輸入訊息..."
            @keyup.enter="sendMessage"
          />
          <button @click="sendMessage">送出</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as signalR from "@microsoft/signalr";
import { ref, nextTick, onMounted } from "vue";

export default {
  setup() {
    const messages = ref([]);
    const newMessage = ref("");
    const username = ref("");
    const chatRoomId = ref(1);
    const messageList = ref(null);

    let connection = null;
    let connected = false;
    let joinedRoom = false;

    // ✅ 建立 SignalR 連線
    const startConnection = () => {
      if (connection && connected) return;

      connection = new signalR.HubConnectionBuilder()
        .withUrl("https://localhost:7231/chathub", {
          withCredentials: true,
          accessTokenFactory: () => localStorage.getItem("jwt") || "" // 若有 token
        })
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.Information)
        .build();

      // ✅ 接收訊息事件
      connection.on("ReceiveMessage", (roomId, senderType, senderId, message) => {
        messages.value.push({
          id: messages.value.length + 1,
          chatRoomId: roomId,
          senderType,
          senderId,
          message
        });

        nextTick(() => {
          if (messageList.value) {
            messageList.value.scrollTop = messageList.value.scrollHeight;
          }
        });
      });

      // ✅ 啟動連線
      connection.start()
        .then(() => {
          console.log("SignalR 連線成功！");
          connected = true;
        })
        .catch(err => {
          console.error("SignalR 連線失敗:", err);
          connected = false;
        });
    };

    // ✅ 建立聊天室
    const createRoom = async () => {
      if (!username.value) return alert("請輸入使用者名稱");

      try {
        const response = await fetch("https://localhost:7231/api/chat/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: username.value })
        });

        const newRoom = await response.json();
        chatRoomId.value = newRoom.id;
        alert(`聊天室已建立，ID: ${chatRoomId.value}`);
        await joinRoom();
      } catch (err) {
        console.error(err);
      }
    };

    // ✅ 加入聊天室
    const joinRoom = async () => {
      if (!connected) return alert("SignalR 尚未連線");
      if (!chatRoomId.value) return alert("請輸入聊天室 ID");

      try {
        await connection.invoke("JoinRoom", chatRoomId.value);
        joinedRoom = true;
        console.log(`已加入聊天室 ${chatRoomId.value}`);
      } catch (err) {
        console.error("加入聊天室失敗:", err);
      }
    };

    // ✅ 離開聊天室
    const leaveRoom = async () => {
      if (!connected || !joinedRoom) return;
      try {
        await connection.invoke("LeaveRoom", chatRoomId.value);
        joinedRoom = false;
        console.log(`已離開聊天室 ${chatRoomId.value}`);
      } catch (err) {
        console.error(err);
      }
    };

    // ✅ 發送訊息
    const sendMessage = async () => {
      if (!newMessage.value || !username.value) return alert("請輸入名稱與訊息");
      if (!connected || !joinedRoom) return alert("尚未加入聊天室");

      try {
        await connection.invoke(
          "SendMessage",
          chatRoomId.value,
          "user",
          username.value,
          newMessage.value
        );
        newMessage.value = "";
      } catch (err) {
        console.error(err);
      }
    };

    onMounted(() => {
      startConnection();
    });

    return {
      messages,
      newMessage,
      username,
      chatRoomId,
      createRoom,
      joinRoom,
      leaveRoom,
      sendMessage,
      messageList
    };
  }
};
</script>

<style scoped>
.about-hero {
  position: relative;
  width: 100%;
  height: 300px;
  background-image: url("https://images.pexels.com/photos/1025469/pexels-photo-1025469.jpeg");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.3);
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 48px;
  font-weight: 600;
  color: white;
}

.chat-settings {
  margin-bottom: 15px;
}
.chat-settings label {
  margin-right: 15px;
}
.chat-settings input {
  margin-left: 5px;
  padding: 2px 5px;
}

.chat-box {
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 10px;
  max-width: 600px;
  height: 400px;
  overflow-y: auto;
  background: rgba(0,0,0,0.2);
}

ul { list-style: none; padding: 0; }
li { margin: 4px 0; }

.send-box {
  display: flex;
  margin-top: 10px;
}
.send-box input {
  flex: 1;
  padding: 5px;
}
.send-box button {
  margin-left: 5px;
  padding: 5px 10px;
}
</style>
