import { useState } from "react";
import "./Login.css";
import { API_URL } from "./api.js";

function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const body = isSignup ? { name, email, password } : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Something went wrong");

      localStorage.setItem("sigma_token", data.token);
      localStorage.setItem("sigma_user", JSON.stringify(data.user));
      sessionStorage.removeItem("sigma_guest_mode");
      sessionStorage.removeItem("sigma_guest_threads");

      setSuccess(isSignup ? "Account created successfully!" : "Login successful!");
      onLogin?.(data.user);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const continueAsGuest = () => {
    localStorage.removeItem("sigma_token");
    localStorage.removeItem("sigma_user");
    sessionStorage.setItem("sigma_guest_mode", "true");
    onLogin?.(null);
  };

  const switchMode = () => {
    setIsSignup((value) => !value);
    setName("");
    setEmail("");
    setPassword("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="loginPage">
      <div className="loginGlow loginGlowOne" />
      <div className="loginGlow loginGlowTwo" />

      <div className="loginCard">
        <div className="loginLogo">S</div>
        <h1>Welcome to SigmaGPT</h1>
        <p className="loginSubtitle">
          {isSignup ? "Create your account" : "Your personal AI assistant"}
        </p>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="inputGroup">
              <label>Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="inputGroup">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="inputGroup">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="loginError">{error}</div>}
          {success && <div className="loginSuccess">{success}</div>}

          <button type="submit" className="loginButton" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Create Account" : "Login"}
          </button>
        </form>

        <div className="switchAccount">
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <button type="button" onClick={switchMode}>
            {isSignup ? "Login" : "Sign Up"}
          </button>
        </div>

        <div className="guestOption">
          <span>or continue without an account</span>
          <button type="button" onClick={continueAsGuest}>
            Continue as Guest <i className="fa-solid fa-arrow-right" />
          </button>
        </div>

        <p className="loginFooter">By Kailas Mutkule</p>
      </div>
    </div>
  );
}

export default Login;
