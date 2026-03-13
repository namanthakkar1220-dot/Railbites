import { useState } from "react";
import { supabase } from "./supabaseClient";
import { useNavigate } from "react-router-dom";

interface Props {
  onClose: () => void;
  onLogin: () => void;
}

export default function OtpPopup({ onClose, onLogin }: Props) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();

  // ✅ Send OTP
  const sendOtp = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || "Failed to send OTP.");
      } else {
        setOtpSent(true);
        alert("OTP sent successfully");
      }
    } catch (err) {
      console.error(err);
      alert("Error calling send-otp API.");
    }
  };

  // ✅ Verify OTP
  const verifyOtp = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || "Invalid OTP";
        alert(data.details ? `${msg}: ${data.details}` : msg);
      } else {
        // Save user session natively
        localStorage.setItem("railbites_user", JSON.stringify(data.user));
        // Dispatch custom event to notify App and Navbar
        window.dispatchEvent(new Event("auth-change"));
        
        alert("Login success");
        onLogin();   // ✅ mark login
        onClose();   // ✅ close popup
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      alert("Error calling verify-otp API.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-[350px] text-center">

        <h2 className="text-xl font-bold mb-2">Welcome to RailBites</h2>
        <p className="text-sm mb-4">Login with mobile number</p>

        {!otpSent ? (
          <>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-2 w-full mb-4 rounded"
            />
            <input
              type="tel"
              placeholder="Enter mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border p-2 w-full mb-4 rounded"
            />

            <button
              onClick={sendOtp}
              className="bg-orange-500 text-white px-4 py-2 w-full rounded"
            >
              Send OTP
            </button>
          </>
        ) : (
          <>
            <p className="mb-2">OTP sent to +91 {phone}</p>

            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="border p-2 w-full mb-4 text-center"
            />

            <button
              onClick={verifyOtp}
              className="bg-orange-500 text-white px-4 py-2 w-full rounded"
            >
              Verify & Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}