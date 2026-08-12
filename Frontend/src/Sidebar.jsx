import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";
import { apiFetch } from "./api.js";

function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    guestThreads,
    setGuestThreads,
    currThreadId,
    setNewChat,
    setPrompt,
    setReply,
    setCurrThreadId,
    setPrevChats,
    isGuest,
    isSidebarOpen,
    setIsSidebarOpen,
    startNewChat,
    handleLogout,
  } = useContext(MyContext);

  const createNewChat = () => {
    startNewChat();
  };

  const getAllThreads = async () => {
    if (isGuest) return;

    try {
      const response = await apiFetch("/api/thread");
      if (response.status === 401) {
        handleLogout();
        return;
      }
      if (!response.ok) return;

      const res = await response.json();
      setAllThreads(
        res.map((thread) => ({
          threadId: thread.threadId,
          title: thread.title,
        })),
      );
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getAllThreads();
  }, [currThreadId, isGuest]);

  const changeThread = async (threadId) => {
    if (isGuest) {
      const thread = guestThreads.find((item) => item.threadId === threadId);
      if (!thread) return;

      setCurrThreadId(threadId);
      setPrevChats(thread.messages || []);
      setNewChat(false);
      setReply(null);
      return;
    }

    setCurrThreadId(threadId);

    try {
      const response = await apiFetch(`/api/thread/${threadId}`);
      if (response.status === 401) {
        handleLogout();
        return;
      }
      if (!response.ok) return;

      const res = await response.json();
      setPrevChats(res);
      setNewChat(false);
      setReply(null);
    } catch (err) {
      console.log(err);
    }
  };

  const deleteThread = async (threadId) => {
    if (isGuest) {
      setGuestThreads(guestThreads.filter((item) => item.threadId !== threadId));
      if (threadId === currThreadId) createNewChat();
      return;
    }

    try {
      const response = await apiFetch(`/api/thread/${threadId}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }
      if (!response.ok) return;

      setAllThreads((prev) => prev.filter((thread) => thread.threadId !== threadId));
      if (threadId === currThreadId) createNewChat();
    } catch (err) {
      console.log(err);
    }
  };

  const threads = isGuest ? guestThreads : allThreads;

  return (
    <>
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <section className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-header">
            <div className="brand">
              <div className="brand-logo">S</div>
              <div className="brand-text">
                <span className="brand-name">SigmaGPT</span>
                <span className="brand-subtitle">AI Assistant</span>
              </div>
            </div>

            <button
              className="close-sidebar"
              onClick={() => setIsSidebarOpen(false)}
              title="Close sidebar"
              aria-label="Close sidebar"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>

          <button className="new-chat-btn" onClick={createNewChat}>
            <span className="new-chat-left">
              <i className="fa-solid fa-plus" />
              <span>New Chat</span>
            </span>
            <i className="fa-solid fa-pen-to-square" />
          </button>

          <div className="history-heading">
            <span>{isGuest ? "Temporary Chats" : "Recent Chats"}</span>
            <span className="chat-count">{threads?.length || 0}</span>
          </div>

          <ul className="history">
            {threads?.length > 0 ? (
              threads.map((thread) => (
                <li
                  key={thread.threadId}
                  onClick={() => changeThread(thread.threadId)}
                  className={thread.threadId === currThreadId ? "highlighted" : ""}
                  title={thread.title}
                >
                  <span className="thread-title">
                    <i className="fa-regular fa-message" />
                    {thread.title}
                  </span>

                  <i
                    className="fa-solid fa-trash delete-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteThread(thread.threadId);
                    }}
                    title="Delete chat"
                  />
                </li>
              ))
            ) : (
              <div className="empty-history">
                <i className="fa-regular fa-comments" />
                <p>No conversations yet</p>
                <span>{isGuest ? "Guest chats stay temporary" : "Start a new chat to begin"}</span>
              </div>
            )}
          </ul>
        </div>

        <div className="sign">
          {isGuest ? (
            <button className="sidebar-account-btn" onClick={handleLogout}>
              <i className="fa-solid fa-right-to-bracket" />
              Login
            </button>
          ) : (
            <button className="sidebar-account-btn" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" />
              Logout
            </button>
          )}

          <div className="creator-line">
            <span>Built with</span>
            <span className="heart">♥</span>
            <span>by</span>
          </div>
          <strong>Kailas Mutkule</strong>
        </div>
      </section>
    </>
  );
}

export default Sidebar;
