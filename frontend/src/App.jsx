import { BrowserRouter, Routes, Route } from "react-router-dom";
import ChatbotPage from "./pages/ChatbotPage";
import ARView from "./pages/ARView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ChatbotPage />} />
        <Route path="/ar" element={<ARView />} />
      </Routes>
    </BrowserRouter>
  );
}
