import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import { ScaleLoader } from "react-spinners";
import { apiFetch } from "./api.js";

function ChatWindow() {
  const {
    prompt,
    setPrompt,
    reply,
    setReply,
    currThreadId,
    setPrevChats,
    setNewChat,
    isGuest,
    user,
    isSidebarOpen,
    setIsSidebarOpen,
    setGuestThreads,
    handleLogout,
  } = useContext(MyContext);

  const [loading, setLoading] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const getReply = async () => {
    const message = prompt.trim();
    if (!message || loading) return;

    setLoading(true);
    setNewChat(false);

    try {
      const response = await apiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, threadId: currThreadId }),
      });

      const res = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(res.error || res.message || "Unable to get response");
      }

      setReply(res.reply);

      if (isGuest) {
        setGuestThreads((current) => {
          const existing = current.find((item) => item.threadId === currThreadId);
          const messages = [
            ...(existing?.messages || []),
            { role: "user", content: message },
            { role: "assistant", content: res.reply },
          ];

          const updated = {
            threadId: currThreadId,
            title: existing?.title || message.slice(0, 60),
            messages,
          };

          return [updated, ...current.filter((item) => item.threadId !== currThreadId)];
        });
      }
    } catch (err) {
      console.error(err);
      setReply(`Sorry, something went wrong: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (prompt && reply) {
      setPrevChats((prev) => [
        ...prev,
        { role: "user", content: prompt },
        { role: "assistant", content: reply },
      ]);
    }

    if (reply) setPrompt("");
  }, [reply]);

  return (
    <main className={`chatWindow ${isSidebarOpen ? "chat-with-sidebar" : "chat-full"}`}>
      <div className="navbar">
        <div className="nav-left">
          {!isSidebarOpen && (
            <button
              className="open-sidebar-btn"
              onClick={() => setIsSidebarOpen(true)}
              title="Open chats"
              aria-label="Open chats"
            >
              <i className="fa-solid fa-bars" />
            </button>
          )}
          <span className="nav-title">SigmaGPT <i className="fa-solid fa-chevron-down" /></span>
        </div>

        <div className="userIconDiv">
          <button
            className="userIcon"
            onClick={() => setProfileOpen((value) => !value)}
            title="Account"
            aria-label="Account"
          >
            <i className="fa-solid fa-user" />
          </button>
        </div>

        {profileOpen && (
          <div className="dropDown">
            <div className="profile-summary">
              <div className="profile-avatar"><i className="fa-solid fa-user" /></div>
              <div>
                <strong>{isGuest ? "Guest User" : user?.name || "User"}</strong>
                <span>{isGuest ? "Temporary session" : user?.email || ""}</span>
              </div>
            </div>
            <div className="dropDownDivider" />
            <div className="dropDownItem" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" />
              {isGuest ? "Login" : "Log out"}
            </div>
          </div>
        )}
      </div>

      <Chat />

      <ScaleLoader color="#fff" loading={loading} />

      <div className="chatInput">
        <div className="inputBox">
          <input
            placeholder={isGuest ? "Ask anything as a guest" : "Ask anything"}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                getReply();
              }
            }}
          />
          <button id="submit" onClick={getReply} disabled={loading || !prompt.trim()}>
            <i className="fa-solid fa-paper-plane" />
          </button>
        </div>
        <p className="info">
          {isGuest ? "Guest chats are temporary and are not saved to your account." : "SigmaGPT can make mistakes. Check important info."}
        </p>
      </div>
    </main>
  );
}

export default ChatWindow;
