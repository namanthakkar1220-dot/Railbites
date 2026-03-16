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
    if (!name || !phone) {
      toast.error('Please fill in all fields');
      return;
    }

    if (phone.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setProcessing(true);
    try {
      // Send raw phone number (with +91 prefix already added by server)
      const response = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phone: phone, // Send raw 10-digit number, server will add +91
          name 
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success(`OTP sent to +91 ${phone}`);
        setOtpSent(true);
      } else {
        toast.error(data.error || 'Failed to send OTP');
      }
    } catch (err: any) {
      console.error('OTP send error:', err);
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setProcessing(true);
    console.log('🔍 Verifying OTP for:', phone, 'with code:', otp);

    try {
      const res = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, name }),
      });
      const data = await res.json();
      
      console.log('✅ Verify Response:', data);
      setProcessing(false);

      if (!res.ok) {
        const msg = data.error || "Invalid OTP";
        toast.error(data.details ? `${msg}: ${data.details}` : msg);
      } else {
        // Log user in natively
        localStorage.setItem("railbites_user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("auth-change"));
        
        toast.success(`Welcome, ${data.user.name || 'User'}! 🎉`);
        
        if (onLogin) onLogin();
        if (onClose) onClose();
        navigate("/");
      }
    } catch (error) {
      setProcessing(false);
      console.error('❌ Verify Error:', error);
      toast.error("Error communicating with server. Make sure backend is running on port 5000.");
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
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-800 text-center">
                  <strong>📱 OTP sent to +91 {phone}</strong><br/>
                  <span className="text-xs">Please check your SMS messages for the 6-digit code</span>
                </p>
              </div>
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
