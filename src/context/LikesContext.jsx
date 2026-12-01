import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const LikesContext = createContext(null);

export function LikesProvider({ children }) {
  const { user } = useAuth();
  const key = user ? `likedPlans:${user.$id}` : null; // each account has its own likes
  const [liked, setLiked] = useState([]);

  useEffect(() => {
    if (!key) return setLiked([]);
    AsyncStorage.getItem(key)
      .then((v) => setLiked(v ? JSON.parse(v) : []))
      .catch(() => setLiked([]));
  }, [key]);

  function save(next) {
    setLiked(next);
    if (key) AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
  }

  const isLiked = (id) => liked.includes(id);
  const like = (id) => { if (!liked.includes(id)) save([...liked, id]); }; // double-tap only adds
  const toggleLike = (id) => save(liked.includes(id) ? liked.filter((x) => x !== id) : [...liked, id]);

  return (
    <LikesContext.Provider value={{ liked, isLiked, like, toggleLike }}>
      {children}
    </LikesContext.Provider>
  );
}

export const useLikes = () => useContext(LikesContext);