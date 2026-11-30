
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import Login from "./Login";
import "./App.css";

const API = "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chatUser"));
    } catch {
      return null;
    }
  });

  const [rooms, setRooms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [newRoom, setNewRoom] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomType, setRoomType] = useState("group");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("accessToken");

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  async function loadRooms() {
    try {
      const data = await request("/rooms/my-rooms");
      setRooms(data.rooms || data.data || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadMessages(room) {
    setSelected(room);
    setMessages([]);
    try {
      const data = await request(`/messages/${room.id}`);
      setMessages(data.messages || data.data || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user && token) loadRooms();
  }, [user]);

  useEffect(() => {
    if (!user || !token) return;

    const socket = io("http://localhost:5000", {
      auth: { token },
    });

    socket.on("connect", () => {
      if (selected?.id) socket.emit("joinRoom", selected.id);
    });

    socket.on("newMessage", (newMessage) => {
      if (newMessage.roomId === selected?.id) {
        setMessages((prev) => [...prev, newMessage]);
      }
    });

    socket.on("typing", () => setTyping(true));
    socket.on("stopTyping", () => setTyping(false));

    return () => socket.disconnect();
  }, [user, token, selected?.id]);

  async function createRoom(e) {
    e.preventDefault();
    if (!roomName.trim()) return;

    try {
      const data = await request("/rooms", {
        method: "POST",
        body: JSON.stringify({ name: roomName, type: roomType }),
      });

      const room = data.room || data.data;
      setNewRoom(false);
      setRoomName("");
      await loadRooms();
      if (room?.id) loadMessages(room);
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!message.trim() || !selected) return;

    const text = message.trim();
    setMessage("");

    try {
      const data = await request("/messages", {
        method: "POST",
        body: JSON.stringify({ roomId: selected.id, text }),
      });

      const saved = data.data || data.message;
      if (saved && typeof saved === "object") {
        setMessages((prev) => [...prev, saved]);
      } else {
        await loadMessages(selected);
      }
    } catch (err) {
      setMessage(text);
      setError(err.message);
    }
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("chatUser");
    setUser(null);
    setRooms([]);
    setSelected(null);
  }

  if (!user) {
    return <Login onLogin={(loggedUser) => setUser(loggedUser)} />;
  }

  const filteredRooms = rooms.filter((room) =>
    (room.name || "Chat room").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cs-app">
      <aside className="cs-sidebar">
        <div className="cs-brand">
          <div className="cs-logo">C</div>
          <div>
            <h2>ChatSphere</h2>
            <span>CONNECT BEYOND LIMITS</span>
          </div>
        </div>

        <div className="cs-user">
          <div className="cs-avatar">{user.name?.[0]?.toUpperCase()}</div>
          <div className="cs-user-info">
            <b>{user.name}</b>
            <small>{user.role === "admin" ? "Administrator" : "Personal workspace"}</small>
          </div>
          <i className="cs-online" />
        </div>

        <div className="cs-label">WORKSPACE</div>
        <div className="cs-nav active">✦ &nbsp; All conversations</div>
        <div className="cs-nav">◉ &nbsp; Messages</div>
        <div className="cs-nav">♧ &nbsp; Group rooms</div>

        <div className="cs-sidebar-bottom">
          <div className="cs-promo">
            <span>✧</span>
            <b>Your space. Your people.</b>
            <p>Make every conversation count.</p>
          </div>
          <button className="cs-logout" onClick={logout}>↪ &nbsp; Sign out</button>
        </div>
      </aside>

      <main className="cs-main">
        <header className="cs-header">
          <div>
            <div className="cs-eyebrow">YOUR WORKSPACE</div>
            <h1>Messages <span>✦</span></h1>
            <p>Stay connected. Stay in the moment.</p>
          </div>
          <div className="cs-header-right">
            <div className="cs-header-avatar">{user.name?.[0]?.toUpperCase()}</div>
            <div><b>{user.name}</b><small>Online now</small></div>
          </div>
        </header>

        {error && (
          <div className="cs-error">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <div className="cs-workspace">
          <section className="cs-chat-list">
            <div className="cs-list-top">
              <div><h2>Conversations</h2><span>{rooms.length} rooms</span></div>
              <button onClick={() => setNewRoom(true)}>＋ New</button>
            </div>

            <input
              className="cs-search"
              placeholder="⌕  Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="cs-list-caption">YOUR RECENT CHATS</div>

            {filteredRooms.map((room) => (
              <button
                key={room.id}
                className={`cs-room ${selected?.id === room.id ? "chosen" : ""}`}
                onClick={() => loadMessages(room)}
              >
                <div className="cs-room-icon">{room.type === "group" ? "♧" : "◉"}</div>
                <div className="cs-room-text">
                  <b>{room.name || "Chat room"}</b>
                  <small>{room.type || "Conversation"}</small>
                </div>
                <span className="cs-room-arrow">›</span>
              </button>
            ))}

            {filteredRooms.length === 0 && (
              <div className="cs-no-rooms">
                <span>✧</span>
                <b>No conversations yet</b>
                <p>Create a room to get started.</p>
              </div>
            )}
          </section>

          <section className="cs-conversation">
            {selected ? (
              <>
                <div className="cs-conversation-head">
                  <div className="cs-room-icon big">♧</div>
                  <div className="cs-room-heading">
                    <b>{selected.name}</b>
                    <small>{selected.type === "group" ? "Group conversation" : "Private conversation"}</small>
                  </div>
                  <div className="cs-secure">✦ Secure space</div>
                </div>

                <div className="cs-messages">
                  <div className="cs-day">MESSAGES</div>
                  {messages.map((msg, index) => {
                    const mine = msg.senderId === user.id;
                    return (
                      <div className={`cs-message ${mine ? "mine" : ""}`} key={msg.id || index}>
                        {!mine && <div className="cs-message-avatar">U</div>}
                        <div className="cs-bubble">
                          {!mine && <b>{msg.senderName || "Member"}</b>}
                          <p>{msg.text}</p>
                          <small>{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Just now"}</small>
                        </div>
                      </div>
                    );
                  })}
                  {messages.length === 0 && (
                    <div className="cs-empty">
                      <div>✧</div>
                      <h3>Start the conversation</h3>
                      <p>Send your first message in this room.</p>
                    </div>
                  )}
                  {typing && <div className="cs-typing">Someone is typing...</div>}
                </div>

                <form className="cs-compose" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a message..."
                  />
                  <button type="submit" disabled={!message.trim()}>➤</button>
                </form>
              </>
            ) : (
              <div className="cs-welcome">
                <div className="cs-welcome-icon">✦</div>
                <div className="cs-eyebrow">WELCOME TO CHATSPHERE</div>
                <h2>Conversations that<br /><span>bring people closer.</span></h2>
                <p>Select a conversation or create a new room to begin.</p>
                <button onClick={() => setNewRoom(true)}>＋ Create a room</button>
              </div>
            )}
          </section>
        </div>
      </main>

      {newRoom && (
        <div className="cs-modal-backdrop">
          <form className="cs-modal" onSubmit={createRoom}>
            <button type="button" className="cs-modal-close" onClick={() => setNewRoom(false)}>×</button>
            <div className="cs-eyebrow">NEW CONVERSATION</div>
            <h2>Create a room</h2>
            <p>Give your conversation a name.</p>
            <input value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="Room name" required />
            <select value={roomType} onChange={(e) => setRoomType(e.target.value)}>
              <option value="group">Group room</option>
              <option value="private">Private room</option>
            </select>
            <button className="cs-create-btn" type="submit" disabled={loading}>Create room →</button>
          </form>
        </div>
      )}
    </div>
  );
}
