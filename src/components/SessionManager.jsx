// src/components/SessionManager.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SessionManager = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const TIMEOUT = 30 * 60 * 1000;

    let timeoutId;
    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
    
        localStorage.clear();
        navigate("/login");
      }, TIMEOUT);
    };

    const activityEvents = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];

    activityEvents.forEach((event) =>
      window.addEventListener(event, resetTimer)
    );

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") resetTimer();
    });

    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [navigate]);

  return children;
};

export default SessionManager;
