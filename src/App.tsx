import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IntroSplash from "@/components/IntroSplash";
import Index from "./pages/Index";
import Restaurants from "./pages/Restaurants";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import OrderTracking from "./pages/OrderTracking";
import OrderConfirmation from "./pages/OrderConfirmation";
import Profile from "./pages/Profile";
import ComboMeals from "./pages/ComboMeals";
import TrainRoutePage from "./pages/TrainRoutePage";
import NotFound from "./pages/NotFound";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Gateway from "./pages/Gateway";
import Dashboard from "./pages/Dashboard";
import GroupOrder from "./pages/GroupOrder";
import VendorDashboard from "./pages/VendorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import OrderIssues from "./pages/OrderIssues";
import RefundSystem from "./pages/RefundSystem";
import LiveTracking from "./pages/LiveTracking";
import NotificationService from "./pages/NotificationService";

const queryClient = new QueryClient();

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Theme has been locked to light mode
    document.documentElement.classList.remove('dark');
  }, [user]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <CartProvider>
            <Toaster />
            <Sonner />

            <BrowserRouter>

              {/* Animated intro on first visit */}
              <IntroSplash />

              {/* ✅ LOGIN POPUP */}
              {showLogin && (
                <Login
                  onClose={() => setShowLogin(false)}
                  onLogin={() => setShowLogin(false)}
                />
              )}

              <Navbar onLoginClick={() => setShowLogin(true)} />

              <Routes>
                <Route path="/" element={user ? <Dashboard /> : <Index />} />
                <Route path="/dashboard" element={user ? <Dashboard /> : <Index />} />
                <Route path="/route" element={<TrainRoutePage />} />
                <Route path="/restaurants" element={<Restaurants />} />
                <Route path="/combos" element={<ComboMeals />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/gateway" element={<Gateway />} />
                <Route path="/group-order" element={<GroupOrder />} />
                <Route path="/order-confirmation" element={<OrderConfirmation />} />
                <Route path="/track" element={<OrderTracking />} />
                <Route path="/live-tracking" element={<LiveTracking />} />
                <Route path="/notifications" element={<NotificationService />} />
                <Route path="/vendor" element={<VendorDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/order-issues" element={<OrderIssues />} />
                <Route path="/refunds" element={<RefundSystem />} />
                <Route path="*" element={<NotFound />} />
            
      
              </Routes>

              <Footer />

            </BrowserRouter>
          </CartProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;