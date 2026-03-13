import { useState } from 'react';
import { Smartphone, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { supabase } from "@/supabaseClient";

interface LoginModalProps {
  onClose?: () => void;
  onLogin?: () => void;
}

const Login = ({ onClose, onLogin }: LoginModalProps) => {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
 
  const handleSendOtp = async () => {
    if (!name.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (!phone || phone.length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    
    setProcessing(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      
      setProcessing(false);
      
      if (!res.ok) {
        toast.error(data.error || "Failed to send OTP.");
      } else {
        setOtpSent(true);
        toast.success("OTP sent to mobile");
      }
    } catch (error) {
      setProcessing(false);
      console.error(error);
      toast.error("Error communicating with server.");
    }
  };

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setProcessing(true);

    try {
      const res = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, name }),
      });
      const data = await res.json();
      
      setProcessing(false);

      if (!res.ok) {
        const msg = data.error || "Invalid OTP";
        toast.error(data.details ? `${msg}: ${data.details}` : msg);
      } else {
        // Log user in natively
        localStorage.setItem("railbites_user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("auth-change"));
        
        toast.success(`Welcome, ${data.user.name || 'User'}!`);
        
        if (onLogin) onLogin();
        if (onClose) onClose();
        navigate("/");
      }
    } catch (error) {
      setProcessing(false);
      console.error(error);
      toast.error("Error communicating with server.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-card rounded-2xl border shadow-2xl p-8 w-full max-w-md relative"
        >
          {onClose && (
            <button onClick={onClose} className="absolute right-4 top-4 p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
              <X className="h-5 w-5" />
            </button>
          )}

          <div className="text-center mb-8">
            <div className="gradient-primary w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Smartphone className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Welcome to RailBites</h1>
            <p className="text-muted-foreground text-sm mt-1">Order delicious food to your seat</p>
          </div>

          {!otpSent && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-foreground font-medium mb-1 block">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-3 mb-4 rounded-lg bg-background border border-input focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium"
                  placeholder="Enter your full name"
                />
                <label className="text-sm text-foreground font-medium mb-1 block">Mobile Number</label>
                <div className="flex">
                  <span className="px-4 py-3 bg-muted border border-r-0 border-input rounded-l-lg text-sm text-muted-foreground font-medium">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="flex-1 px-3 py-3 rounded-r-lg bg-background border border-input focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>
              <button disabled={processing} onClick={handleSendOtp} className="w-full mt-2 gradient-primary text-primary-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-70">
                {processing ? 'Sending...' : 'Continue to SMS OTP'} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {otpSent && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center bg-muted/50 py-2 rounded-lg">OTP sent securely to <span className="font-bold text-foreground">+91 {phone}</span></p>
              <div>
                <label className="text-sm text-foreground font-medium mb-2 block text-center">Enter 6-digit OTP</label>
                <input
                  type="text"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3 py-4 rounded-xl bg-background border-2 border-input focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-center tracking-[0.75em] text-2xl font-bold"
                  placeholder="••••••"
                />
              </div>
              <button disabled={processing} onClick={handleVerify} className="w-full mt-2 gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-70">
                {processing ? 'Verifying...' : 'Verify & Login'}
              </button>
              <button onClick={() => setOtpSent(false)} className="w-full text-sm text-muted-foreground hover:text-primary transition-colors py-2 font-medium">
                Change phone number
              </button>
            </div>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default Login;
