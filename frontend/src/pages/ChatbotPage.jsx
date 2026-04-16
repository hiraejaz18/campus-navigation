import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { detectDestination } from "../data/locations";

const WEBCHAT_URL = "https://cdn.botpress.cloud/webchat/v3.6/shareable.html?configUrl=https://files.bpcontent.cloud/2025/07/15/17/20250715173529-Q9BWVUGK.json";

export default function ChatbotPage() {
  const navigate  = useNavigate();
  const iframeRef = useRef(null);
  const [dest, setDest] = useState(null);
  const [input, setInput] = useState("");

  // also listen for any postMessage from iframe (in case Botpress sends something)
  useEffect(() => {
    const onMessage = (e) => {
      const data = e?.data;
      if (!data) return;
      const payload = data?.payload || data;
      if (payload?.action === "openCamera") {
        const d = detectDestination(payload.location || "");
        setDest(d || { label: payload.location || "Destination", bearing: 0 });
        return;
      }
      const text = data?.payload?.text || data?.text || "";
      if (!text) return;
      const d = detectDestination(text);
      if (d) setDest(d);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // when user types in OUR input and hits enter — scan for destination
  const handleSend = () => {
    const t = input.trim();
    if (!t) return;

    // scan for destination
    const d = detectDestination(t);
    if (d) setDest(d);

    // forward the message into the Botpress iframe input field via keyboard simulation
    const iframe = iframeRef.current;
    if (iframe) {
      iframe.contentWindow?.postMessage({ type: "USER_MESSAGE", text: t }, "*");
    }

    setInput("");
  };

  const onKey = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* AR BUTTON BAR — only when destination detected */}
      {dest && (
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "#ffffff", borderBottom: "1px solid #e5e7eb" }}>
          <span style={{ fontSize: 13, color: "#6b7280" }}>
            📍 <strong style={{ color: "#111827" }}>{dest.label}</strong>
          </span>
          <button
            onClick={() => navigate("/ar", { state: { destination: dest } })}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "#fff", background: "linear-gradient(135deg,#a855f7,#6d28d9)", boxShadow: "0 2px 12px rgba(168,85,247,0.4)" }}>
            📷 Open AR Camera
          </button>
        </div>
      )}

      {/* BOTPRESS IFRAME */}
      <iframe
        ref={iframeRef}
        src={WEBCHAT_URL}
        style={{ flex: 1, border: "none", display: "block", width: "100%" }}
        allow="microphone; camera"
      />

    </div>
  );
}
