import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ARView() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const [heading, setHeading] = useState(null); // device compass heading
  const [error, setError] = useState(null);
  const destination = state?.destination;

  // Start camera
  useEffect(() => {
    if (!destination) {
      navigate("/");
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      })
      .catch(() => setError("Camera access denied. Please allow camera permission."));

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, [destination, navigate]);

  // Device orientation (compass)
  useEffect(() => {
    const handleOrientation = (e) => {
      // webkitCompassHeading is iOS, alpha is Android (needs adjustment)
      if (e.webkitCompassHeading !== undefined) {
        setHeading(e.webkitCompassHeading);
      } else if (e.alpha !== null) {
        setHeading(360 - e.alpha);
      }
    };

    if (typeof DeviceOrientationEvent?.requestPermission === "function") {
      // iOS 13+
      DeviceOrientationEvent.requestPermission()
        .then((res) => {
          if (res === "granted") {
            window.addEventListener("deviceorientation", handleOrientation, true);
          }
        })
        .catch(() => {});
    } else {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }

    return () => window.removeEventListener("deviceorientation", handleOrientation, true);
  }, []);

  // Draw AR arrow on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Calculate arrow rotation
      // arrowAngle = how much to rotate arrow so it points to destination
      let arrowAngle = 0;
      if (heading !== null && destination?.bearing !== undefined) {
        arrowAngle = ((destination.bearing - heading + 360) % 360) * (Math.PI / 180);
      }

      // Draw semi-transparent overlay at bottom
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, canvas.height - 80, canvas.width, 80);

      // Destination label
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`→ ${destination?.label || "Destination"}`, cx, canvas.height - 30);

      if (heading === null) {
        ctx.fillStyle = "#facc15";
        ctx.font = "14px sans-serif";
        ctx.fillText("Compass not available — point phone toward destination", cx, canvas.height - 55);
      }

      // Draw arrow
      ctx.save();
      ctx.translate(cx, cy - 20);
      ctx.rotate(arrowAngle);

      const arrowLen = Math.min(canvas.width, canvas.height) * 0.22;

      // Arrow shadow
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 12;

      // Arrow body
      ctx.beginPath();
      ctx.moveTo(0, -arrowLen);
      ctx.lineTo(arrowLen * 0.3, arrowLen * 0.3);
      ctx.lineTo(0, arrowLen * 0.1);
      ctx.lineTo(-arrowLen * 0.3, arrowLen * 0.3);
      ctx.closePath();
      ctx.fillStyle = "#22c55e";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      // Compass heading display
      if (heading !== null) {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath();
        ctx.roundRect(cx - 55, 16, 110, 32, 8);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`Heading: ${Math.round(heading)}°`, cx, 37);
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [heading, destination]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-6 text-center">
        <div className="text-5xl mb-4">📷</div>
        <p className="text-red-400 text-lg">{error}</p>
        <button
          onClick={() => navigate("/")}
          className="mt-6 px-6 py-2 bg-blue-600 rounded-xl hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {/* Camera feed */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        playsInline
        muted
      />

      {/* AR overlay canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: "none" }}
      />

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-4 left-4 bg-black/60 text-white px-4 py-2 rounded-xl text-sm hover:bg-black/80 z-10"
      >
        ← Back
      </button>
    </div>
  );
}
