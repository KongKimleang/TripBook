import { createContext, useContext, useEffect, useState } from "react";
import { ID } from "react-native-appwrite";
import { account } from "../lib/appwrite";
import { cancelTripReminders } from "../lib/reminders";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    account
      .get()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    await account.createEmailPasswordSession(email, password);
    setUser(await account.get());
  }

  async function register(name, email, password) {
    await account.create(ID.unique(), email, password, name);
    await login(email, password);
  }

  async function logout() {
    setUser(null);

    void cancelTripReminders().catch((error) => {
      console.warn("Could not clear trip reminders during logout:", error);
    });

    await account.deleteSession("current");
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);