import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const avatar = (email) => `https://api.dicebear.com/7.x/initials/svg?seed=${email}`;

export default function Inbox({ isDarkMode }) {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [activeUser, setActiveUser] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const email = localStorage.getItem("email") || localStorage.getItem("userEmail");
  const navigate = useNavigate();

  const fetchInbox = useCallback(() => {
    if (!email) return;
    axios
      .get(`http://localhost:5000/api/inbox?email=${email}`)
      .then((res) => setMessages(res.data))
      .catch(() => console.log("Inbox fetch error"));
  }, [email]);

  useEffect(() => {
    fetchInbox();
    const i = setInterval(fetchInbox, 4000);
    return () => clearInterval(i);
  }, [fetchInbox]);

  // Group chats
  const uniqueChats = messages.reduce((acc, msg) => {
    const user = msg.sender === email ? msg.receiver : msg.sender;
    if (!acc[user]) acc[user] = msg;
    return acc;
  }, {});

  const chats = Object.values(uniqueChats).filter((c) =>
    (c.sender === email ? c.receiver : c.sender)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openChat = (user) => {
    setActiveUser(user);
    const filtered = messages.filter(
      (m) => m.sender === user || m.receiver === user
    );
    setChatMessages(filtered.reverse());
  };

  const openStego = async (msg) => {
    const fileRes = await fetch(`http://localhost:5000/api/download-stego/${msg._id}`);
    const blob = await fileRes.blob();

    const isText = msg.filename && msg.filename.includes("text");
    navigate(isText ? "/text" : "/image", { state: { stegoFile: blob } });
  };

  if (!email)
    return (
      <div className="flex items-center justify-center h-screen text-lg">
        Please login again.
      </div>
    );

  return (
    <div
      className={`flex h-[calc(100vh-80px)] rounded-xl overflow-hidden shadow-xl ${
        isDarkMode
          ? "bg-[#0b141a] text-white border border-gray-800"
          : "bg-[#f8f9fb] text-gray-900 border border-gray-300"
      }`}
    >
      {/* Sidebar */}
      <div
        className={`w-1/3 flex flex-col ${
          isDarkMode ? "bg-[#111b21] border-gray-800" : "bg-white border-gray-200"
        } border-r`}
      >
        {/* Header */}
        <div
          className={`p-4 flex justify-between items-center ${
            isDarkMode ? "bg-[#202c33]" : "bg-gray-100"
          } border-b border-gray-500/20`}
        >
          <h2 className="text-lg font-semibold tracking-wide">Chats</h2>
          <img src={avatar(email)} alt="me" className="w-10 h-10 rounded-full border" />
        </div>

        {/* Search bar */}
        <div
          className={`px-4 py-3 ${
            isDarkMode ? "bg-[#1c1f24]" : "bg-gray-50"
          } border-b border-gray-500/20`}
        >
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-full shadow-inner ${
              isDarkMode ? "bg-[#2a3942]" : "bg-gray-200"
            }`}
          >
            <FiSearch className="text-gray-400" />
            <input
              type="text"
              placeholder="Search or start new chat"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`bg-transparent outline-none w-full text-sm ${
                isDarkMode ? "text-white" : "text-gray-900"
              }`}
            />
          </div>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <p className="text-center opacity-60 mt-10">No chats found</p>
          ) : (
            chats.map((msg) => {
              const user = msg.sender === email ? msg.receiver : msg.sender;
              const isActive = activeUser === user;
              return (
                <div
                  key={msg._id}
                  onClick={() => openChat(user)}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all ${
                    isActive
                      ? isDarkMode
                        ? "bg-[#2a3942]"
                        : "bg-blue-100"
                      : isDarkMode
                      ? "hover:bg-[#202c33]"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <img
                    src={avatar(user)}
                    alt={user}
                    className="w-12 h-12 rounded-full border"
                  />
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold truncate">{user}</h4>
                      <span className="text-xs opacity-70">
                        {msg.sent_at
                          ? new Date(msg.sent_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </div>
                    <p className="text-xs opacity-70 truncate">
                      {msg.filename.includes("text")
                        ? "📩 Text Stego"
                        : "🖼️ Image Stego"}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {!activeUser ? (
          <div className="flex items-center justify-center text-lg opacity-60">
            Select a chat to view messages
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div
              className={`p-4 flex items-center gap-3 border-b ${
                isDarkMode ? "bg-[#202c33] border-gray-700" : "bg-white border-gray-300"
              }`}
            >
              <img
                src={avatar(activeUser)}
                alt={activeUser}
                className="w-10 h-10 rounded-full border"
              />
              <div>
                <h3 className="font-semibold text-lg">{activeUser}</h3>
                <p className="text-xs opacity-70">
                  {chatMessages.length} messages
                </p>
              </div>
            </div>

            {/* Chat Body */}
            <div
              className={`flex-1 overflow-y-auto p-6 space-y-4 ${
                isDarkMode ? "bg-[#0b141a]" : "bg-[#f0f2f5]"
              }`}
            >
              {chatMessages.map((m) => (
                <div
                  key={m._id}
                  className={`flex ${
                    m.sender === email ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[220px] rounded-xl overflow-hidden border cursor-pointer shadow-md transition-transform hover:scale-[1.02] ${
                      m.sender === email
                        ? isDarkMode
                          ? "bg-[#005c4b] border-[#00453a]"
                          : "bg-green-200 border-green-300"
                        : isDarkMode
                        ? "bg-[#202c33] border-[#1b262c]"
                        : "bg-white border-gray-300"
                    }`}
                    onClick={() => openStego(m)}
                  >
                    <img
                      src={`http://localhost:5000/api/download-stego/${m._id}`}
                      alt="stego-msg"
                      className="object-cover w-full h-auto rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
