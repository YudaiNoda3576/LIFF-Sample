import { useEffect, useState } from "react";
import liff from "@line/liff";
import { api, User } from "./services/api";
import TodoList from "./components/TodoList";
import "./App.css";

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    initializeLiff();
  }, []);

  const initializeLiff = async () => {
    try {
      await liff.init({
        liffId: import.meta.env.VITE_LIFF_ID,
        withLoginOnExternalBrowser: true
      });

      if (!liff.isLoggedIn()) {
        liff.login();
        return;
      }

      // Get ID Token from LIFF
      const idToken = liff.getIDToken();
      if (!idToken) {
        setError("Failed to get ID Token");
        setLoading(false);
        return;
      }

      // Login to backend with ID Token
      try {
        const response = await api.login(idToken);
        setUser(response.user);
        setToken(response.token);
        localStorage.setItem('auth_token', response.token);
        setLoading(false);
      } catch (loginError) {
        setError(`Backend login failed: ${loginError}. Please check if API server is running and LINE_CHANNEL_ID is configured.`);
        setLoading(false);
        console.error('Login error:', loginError);
      }
    } catch (e) {
      setError(`LIFF initialization failed: ${e}`);
      setLoading(false);
      console.error('LIFF error:', e);
    }
  };

  if (loading) {
    return (
      <div className="App">
        <h1>LIFF TODO App</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="App">
        <h1>LIFF TODO App</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="App">
        <h1>LIFF TODO App</h1>
        <p>Please log in with LINE</p>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>LIFF TODO App</h1>
        <div className="user-info">
          {user.picture_url && (
            <img src={user.picture_url} alt={user.display_name} className="user-avatar" />
          )}
          <span className="user-name">{user.display_name}</span>
        </div>
      </header>

      <main>
        <TodoList token={token} />
      </main>
    </div>
  );
}

export default App;
