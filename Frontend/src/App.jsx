import "./App.css";
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import Login from "./Login.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState } from "react";
import { v1 as uuidv1 } from "uuid";

const loadGuestThreads = () => {
  try {
    const saved = sessionStorage.getItem("sigma_guest_threads");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const [guestThreads, setGuestThreads] = useState(loadGuestThreads);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("sigma_token"),
  );
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sigma_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const persistGuestThreads = (value) => {
    setGuestThreads((current) => {
      const next = typeof value === "function" ? value(current) : value;
      sessionStorage.setItem("sigma_guest_threads", JSON.stringify(next));
      return next;
    });
  };

  const startNewChat = () => {
    setCurrThreadId(uuidv1());
    setPrevChats([]);
    setPrompt("");
    setReply(null);
    setNewChat(true);
  };

  const handleLogin = (loggedInUser) => {
    // Guest mode
    if (!loggedInUser) {
      localStorage.removeItem("sigma_token");
      localStorage.removeItem("sigma_user");
      setUser(null);
      setIsAuthenticated(false);
      startNewChat();
      setIsSidebarOpen(true);
      return;
    }

    setUser(loggedInUser);
    setIsAuthenticated(true);
    startNewChat();
    setIsSidebarOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("sigma_token");
    localStorage.removeItem("sigma_user");
    setUser(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem("sigma_guest_mode");
    sessionStorage.removeItem("sigma_guest_threads");
    setGuestThreads([]);
    setPrompt("");
    setReply(null);
    setPrevChats([]);
    setAllThreads([]);
    startNewChat();
    setIsSidebarOpen(false);
  };

  const providerValues = {
    prompt,
    setPrompt,
    reply,
    setReply,
    currThreadId,
    setCurrThreadId,
    newChat,
    setNewChat,
    prevChats,
    setPrevChats,
    allThreads,
    setAllThreads,
    guestThreads,
    setGuestThreads: persistGuestThreads,
    user,
    isAuthenticated,
    isSidebarOpen,
    setIsSidebarOpen,
    startNewChat,
    handleLogout,
  };

  // We use a separate guest flag so logout returns to Login while
  // Continue as Guest opens SigmaGPT without a JWT.
  const isGuest = sessionStorage.getItem("sigma_guest_mode") === "true";

  if (!isAuthenticated && !isGuest) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className={`app ${isSidebarOpen ? "sidebar-visible" : "sidebar-hidden"}`}>
      <MyContext.Provider value={{ ...providerValues, isGuest }}>
        <Sidebar />
        <ChatWindow />
      </MyContext.Provider>
    </div>
  );
}

export default App;
