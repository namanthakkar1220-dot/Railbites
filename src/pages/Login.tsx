import { useState } from 'react';
import { Smartphone, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  const handleSendOtp = () => {
    if (phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    setOtpSent(true);
    toast.success('OTP sent to +91 ' + phone);
  };

  const handleVerify = () => {
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit OTP');
      return;
    }
    toast.success('Login successful! 🎉');
    navigate('/');
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border shadow-lg p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="gradient-primary w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Smartphone className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Welcome to RailBites</h1>
          <p className="text-muted-foreground text-sm mt-1">Login with your mobile number</p>
        </div>

        {!otpSent ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Mobile Number</label>
              <div className="flex">
                <span className="px-3 py-2.5 bg-muted border border-r-0 border-border rounded-l-lg text-sm text-muted-foreground">+91</span>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="flex-1 px-3 py-2.5 rounded-r-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="Enter mobile number"
                />
              </div>
            </div>
            <button onClick={handleSendOtp} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              Send OTP <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">OTP sent to +91 {phone}</p>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm text-center tracking-[0.5em] text-lg"
                placeholder="● ● ● ● ● ●"
              />
            </div>
            <button onClick={handleVerify} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
              Verify & Login
            </button>
            <button onClick={() => setOtpSent(false)} className="w-full text-sm text-muted-foreground hover:text-primary transition-colors">
              Change number
            </button>
          </div>
        )}
      </motion.div>
    </main>
  );
};

export default Login;
