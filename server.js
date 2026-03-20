import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import twilio from 'twilio';
import SibApiV3Sdk from 'sib-api-v3-sdk';

// Load environment variables from .env file
dotenv.config();

// ============================================
// ENVIRONMENT VALIDATION
// ============================================

const requiredEnvVars = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'];
const optionalEnvVars = ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'BREVO_API_KEY', 'RAPIDAPI_KEY'];

const missingRequired = requiredEnvVars.filter(v => !process.env[v]);
if (missingRequired.length > 0) {
  console.error(`❌ CRITICAL: Missing required environment variables: ${missingRequired.join(', ')}`);
  process.exit(1);
}

const missingOptional = optionalEnvVars.filter(v => !process.env[v]);
if (missingOptional.length > 0) {
  console.warn(`⚠️  WARNING: Optional services not configured: ${missingOptional.join(', ')}`);
  
  // Only warn about services that are actually missing
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn('  - SMS/OTP verification will be in mock mode');
  }
  if (!process.env.BREVO_API_KEY) {
    console.warn('  - Email notifications will be in mock mode');
  }
  if (!process.env.RAPIDAPI_KEY) {
    console.warn('  - PNR API will use fallback data');
  }
  console.warn('');
}

// ============================================
// SUPABASE SETUP
// ============================================

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabasePublicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
// IMPORTANT: use a non-VITE env var for server secrets (to avoid leaking into frontend builds)
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY; // backward-compat if already set

// Client for frontend operations (with RLS policies)
const supabase = createClient(supabaseUrl, supabasePublicKey);

// Admin client for server operations (bypasses RLS - use sparingly)
const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

if (!supabaseAdmin) {
  console.warn('⚠️  WARNING: Supabase service role key not found. Some operations may fail.');
} else {
  // Best-effort validation: warn if a non-service token is accidentally used.
  try {
    const parts = String(supabaseServiceKey).split('.');
    if (parts.length >= 2) {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
      const role = payload?.role;
      if (role && role !== 'service_role') {
        console.warn(`⚠️  SUPABASE_SERVICE_ROLE_KEY does not look like service_role (role=${role}). OTP DB writes may still fail due to RLS.`);
        console.warn('   Get the correct service_role key from Supabase → Project Settings → API → Project API keys → service_role.');
      } else if (role === 'service_role') {
        console.log('✓ Supabase service_role key detected');
      }
    }
  } catch {
    // ignore parse errors; key may not be JWT formatted
  }
}

// ============================================
// TWILIO SETUP
// ============================================

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || '';
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const TWILIO_VERIFY_SERVICE_SID = process.env.TWILIO_VERIFY_SERVICE_SID || '';
const TWILIO_FROM_NUMBER = process.env.TWILIO_FROM_NUMBER || '';

let twilioClient = null;
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    console.log('✓ Twilio configured');
} else {
    console.warn('⚠️  Twilio not configured - SMS will be mocked');
}

// ============================================
// BREVO (SENDINBLUE) EMAIL SETUP
// ============================================

const BREVO_API_KEY = process.env.BREVO_API_KEY || process.env.SENDINBLUE_API_KEY || '';
const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || '';
const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || 'Railbites';

if (BREVO_API_KEY && BREVO_SENDER_EMAIL) {
  console.log('✓ Brevo email service configured');
} else {
  console.warn('⚠️  Brevo email not configured - emails will be mocked');
}

// ============================================
// RAPIDAPI KEY
// ============================================

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'real-time-pnr-status-api-for-indian-railways.p.rapidapi.com';

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatINR(amount) {
  const n = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  } catch {
    return `₹${Math.round(n)}`;
  }
}

function paymentLabel(method) {
  const m = String(method || '').toLowerCase();
  if (m === 'upi') return 'UPI';
  if (m === 'card') return 'Card';
  if (m === 'netbanking') return 'Net Banking';
  if (m === 'wallet') return 'Wallet';
  if (m === 'cod') return 'Cash on Delivery';
  return method || 'Unknown';
}

// Error handler wrapper for async routes
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

async function sendOrderEmail({ toEmail, order }) {
  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) {
    return { attempted: false, success: false, reason: 'Brevo not configured' };
  }
  if (!toEmail) return { attempted: false, success: false, reason: 'Missing toEmail' };

  const defaultClient = SibApiV3Sdk.ApiClient.instance;
  defaultClient.authentications['api-key'].apiKey = BREVO_API_KEY;
  const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

  const items = Array.isArray(order.items) ? order.items.filter(i => !i?._meta) : [];
  const itemsHtml = items.length
    ? `<ul style="padding-left:18px;margin:8px 0 0 0;">${items
        .map(i => `<li><b>${String(i.name || 'Item')}</b> × ${Number(i.quantity || 1)} — ${formatINR((Number(i.price) || 0) * (Number(i.quantity) || 1))}</li>`)
        .join('')}</ul>`
    : `<p style="margin:8px 0 0 0;">(No items)</p>`;

  const subject = `Railbites Order Confirmed • ${order.order_id || order.orderId || 'Order'}`;
  const htmlContent = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#111;line-height:1.5">
    <h2 style="margin:0 0 8px 0;">Your order is confirmed</h2>
    <p style="margin:0 0 12px 0;">Hi ${order.passenger_name || order.passenger?.name || 'Guest'}, your Railbites order has been placed successfully.</p>
    <div style="border:1px solid #eee;border-radius:12px;padding:14px;">
      <p style="margin:0;"><b>Order ID:</b> ${order.order_id || order.orderId || ''}</p>
      <p style="margin:4px 0 0 0;"><b>Total paid:</b> ${formatINR(order.total_amount || order.total || 0)}</p>
      <p style="margin:4px 0 0 0;"><b>Payment mode:</b> ${paymentLabel(order.payment_method || order.paymentMethod)}</p>
      <p style="margin:8px 0 0 0;"><b>Train:</b> ${order.train_name || order.trainName || ''} (${order.train_number || order.trainNumber || ''})</p>
      <p style="margin:4px 0 0 0;"><b>PNR:</b> ${order.pnr_number || order.pnr || ''}</p>
      <p style="margin:4px 0 0 0;"><b>Delivery station:</b> ${order.delivery_station || order.deliveryStation || ''}</p>
      <p style="margin:4px 0 0 0;"><b>Expected arrival:</b> ${order.expected_arrival || order.expectedArrival || '--:--'}</p>
      <p style="margin:8px 0 0 0;"><b>Items:</b></p>
      ${itemsHtml}
    </div>
    <p style="margin:12px 0 0 0;color:#555;font-size:12px;">If you didn't place this order, please ignore this email.</p>
  </div>`;

  const sendSmtpEmail = {
    sender: { email: BREVO_SENDER_EMAIL, name: BREVO_SENDER_NAME },
    to: [{ email: toEmail }],
    subject,
    htmlContent,
  };

  try {
    await apiInstance.sendTransacEmail(sendSmtpEmail);
    return { attempted: true, success: true };
  } catch (e) {
    return { attempted: true, success: false, reason: e?.message || String(e) };
  }
}

async function sendOrderSms({ toPhone, order }) {
  if (!twilioClient || !TWILIO_FROM_NUMBER) {
    return { attempted: false, success: false, reason: 'Twilio messaging not configured' };
  }
  if (!toPhone) return { attempted: false, success: false, reason: 'Missing toPhone' };

  // Normalize: if user entered 10 digits assume India
  let formatted = String(toPhone).trim();
  formatted = formatted.replace(/[^\d+]/g, '');
  if (!formatted.startsWith('+') && formatted.length === 10) formatted = `+91${formatted}`;
  if (!formatted.startsWith('+')) formatted = `+${formatted}`;

  const msg =
    `Railbites: Order confirmed (${order.order_id || order.orderId || ''}). ` +
    `Total ${formatINR(order.total_amount || order.total || 0)} via ${paymentLabel(order.payment_method || order.paymentMethod)}. ` +
    `Train ${order.train_number || order.trainNumber || ''}, Station ${order.delivery_station || order.deliveryStation || ''}.`;

  try {
    await twilioClient.messages.create({
      from: TWILIO_FROM_NUMBER,
      to: formatted,
      body: msg.slice(0, 1500),
    });
    return { attempted: true, success: true };
  } catch (e) {
    return { attempted: true, success: false, reason: e?.message || String(e) };
  }
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({ 
    error: message,
    ...(process.env.NODE_ENV === 'development' && { details: err.stack })
  });
});

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================
app.get('/api/ping', (req, res) => {
    res.json({ success: true, message: "Pong!", timestamp: new Date().toISOString() });
});

// ============================================
// OTP AUTHENTICATION ENDPOINTS (TWILIO VERIFY V2)
// ============================================

app.post('/api/send-otp', asyncHandler(async (req, res) => {
    console.log("🔐 OTP Request:", req.body.phone);
    
    const { phone, name, email } = req.body;
    if (!phone) {
        return res.status(400).json({ error: "Phone number is required." });
    }
    
    // Clean phone number - remove all non-digits and check if it starts with +
    let cleanedPhone = phone.replace(/[^\d]/g, '');
    let fullPhoneNumber;
    
    if (phone.startsWith('+')) {
        // Already has country code, just clean it
        fullPhoneNumber = '+' + cleanedPhone;
    } else if (cleanedPhone.length === 10) {
        // Indian number without country code
        fullPhoneNumber = '+91' + cleanedPhone;
    } else if (cleanedPhone.length > 10) {
        // Already includes country code
        fullPhoneNumber = '+' + cleanedPhone;
    } else {
        return res.status(400).json({ error: "Invalid phone number. Please provide a valid 10-digit number." });
    }
    
    console.log(`📱 Processing OTP for: ${fullPhoneNumber}`);

    // Generate a 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in memory for verification (in production, use Redis or database)
    if (!globalThis.__RB_OTP_STORE__) globalThis.__RB_OTP_STORE__ = new Map();
    globalThis.__RB_OTP_STORE__.set(fullPhoneNumber, {
        otp: generatedOtp,
        timestamp: Date.now(),
        name: name || 'User'
    });
    
    console.log(`� Generated OTP for ${fullPhoneNumber}: ${generatedOtp}`);

    // Try SMS first, fallback to email, then mock
    let otpSent = false;
    let deliveryMethod = 'mock';

    // Try Twilio SMS
    if (twilioClient && TWILIO_VERIFY_SERVICE_SID) {
        try {
            console.log(`🔍 Attempting Twilio SMS to: ${fullPhoneNumber}`);
            console.log(`🔍 Using Service SID: ${TWILIO_VERIFY_SERVICE_SID}`);
            console.log(`🔍 From Number: ${TWILIO_FROM_NUMBER}`);
            
            const verification = await twilioClient.verify.v2.services(TWILIO_VERIFY_SERVICE_SID)
                .verifications
                .create({ to: fullPhoneNumber, channel: 'sms' });
            
            console.log(`✅ Twilio SMS Success - Status: ${verification.status}`);
            console.log(`✅ Verification SID: ${verification.sid}`);
            otpSent = true;
            deliveryMethod = 'sms';
        } catch (twilioErr) {
            console.error("❌ Twilio SMS Error Details:");
            console.error("   - Error Code:", twilioErr.code);
            console.error("   - Error Message:", twilioErr.message);
            console.error("   - Error Status:", twilioErr.status);
            console.error("   - Full Error:", JSON.stringify(twilioErr, null, 2));
        }
    } else {
        console.log("⚠️ Twilio not configured:");
        console.log("   - twilioClient exists:", !!twilioClient);
        console.log("   - TWILIO_VERIFY_SERVICE_SID:", TWILIO_VERIFY_SERVICE_SID ? "Set" : "Not set");
    }

    // If SMS failed, try email (if email provided)
    if (!otpSent && email && BREVO_API_KEY && BREVO_SENDER_EMAIL) {
        try {
            // Send email with OTP using Brevo API
            const SibApiV3Sdk = require('sib-api-v3-sdk');
            const defaultClient = SibApiV3Sdk.ApiClient.instance;
            defaultClient.authentications['api-key'] = BREVO_API_KEY;

            const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
            const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

            sendSmtpEmail.sender = { 
                email: BREVO_SENDER_EMAIL, 
                name: BREVO_SENDER_NAME 
            };
            sendSmtpEmail.to = [{ email: email, name: name || 'User' }];
            sendSmtpEmail.subject = 'RailBites OTP Verification';
            sendSmtpEmail.htmlContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>RailBites OTP Verification</title>
                </head>
                <body style="margin: 0; padding: 0; background-color: #f8f9fa; font-family: Arial, sans-serif;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #f8f9fa; padding: 20px;">
                        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <!-- Logo/Header -->
                            <div style="text-align: center; margin-bottom: 30px;">
                                <div style="background: linear-gradient(135deg, #ff6b35, #ff8c42); color: white; padding: 15px; border-radius: 8px; display: inline-block;">
                                    <h1 style="margin: 0; font-size: 24px; font-weight: bold;">🚂 RailBites</h1>
                                </div>
                            </div>
                            
                            <h2 style="color: #ff6b35; text-align: center; margin-bottom: 20px; font-size: 20px;">OTP Verification</h2>
                            
                            <p style="font-size: 16px; color: #333; margin: 20px 0;">Hello ${name || 'User'},</p>
                            
                            <p style="font-size: 16px; color: #333; margin: 20px 0;">Your OTP for RailBites login is:</p>
                            
                            <!-- OTP Display -->
                            <div style="background: linear-gradient(135deg, #ff6b35, #ff8c42); padding: 25px; text-align: center; margin: 25px 0; border-radius: 8px;">
                                <span style="font-size: 36px; font-weight: bold; color: white; letter-spacing: 8px; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);">${generatedOtp}</span>
                            </div>
                            
                            <p style="color: #666; font-size: 14px; margin: 20px 0;">This OTP will expire in 10 minutes.</p>
                            <p style="color: #666; font-size: 14px; margin: 20px 0;">If you didn't request this OTP, please ignore this email.</p>
                            
                            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                                <p style="color: #999; font-size: 12px; margin: 0;">Thanks,<br>RailBites Team 🍽️</p>
                                <p style="color: #999; font-size: 10px; margin: 10px 0 0 0;">Order delicious food to your train seat</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
            console.log(`📧 Email OTP sent to: ${email}`);
            console.log(`📧 Email content: OTP is ${generatedOtp}`);
            
            otpSent = true;
            deliveryMethod = 'email';
        } catch (emailErr) {
            console.error("❌ Email OTP Error:", emailErr.message);
        }
    }

    // If both failed, use mock mode
    if (!otpSent) {
        console.log(`📱 MOCK OTP sent to ${fullPhoneNumber} (fallback mode)`);
        deliveryMethod = 'mock';
    }

    // Return success with the OTP for development (in production, don't return OTP)
    const responseMessage = deliveryMethod === 'mock' 
        ? `OTP sent successfully (mock mode). Use OTP: ${generatedOtp}` 
        : `OTP sent successfully via ${deliveryMethod}`;

    return res.json({ 
        success: true, 
        message: responseMessage,
        phone: fullPhoneNumber,
        deliveryMethod,
        // Include OTP only in development for testing
        ...(process.env.NODE_ENV === 'development' && { otp: generatedOtp })
    });
}));

app.post('/api/verify-otp', asyncHandler(async (req, res) => {
    const { phone, otp, name } = req.body;
    
    if (!phone || !otp) {
        return res.status(400).json({ error: "Phone and OTP are required." });
    }

    // Clean phone number - remove all non-digits and check if it starts with +
    let cleanedPhone = phone.replace(/[^\d]/g, '');
    let fullPhoneNumber;
    
    if (phone.startsWith('+')) {
        // Already has country code, just clean it
        fullPhoneNumber = '+' + cleanedPhone;
    } else if (cleanedPhone.length === 10) {
        // Indian number without country code
        fullPhoneNumber = '+91' + cleanedPhone;
    } else if (cleanedPhone.length > 10) {
        // Already includes country code
        fullPhoneNumber = '+' + cleanedPhone;
    } else {
        return res.status(400).json({ error: "Invalid phone number." });
    }
    
    console.log(`📱 Verifying OTP for: ${fullPhoneNumber}`);

    // Check if OTP exists in our store
    const otpStore = globalThis.__RB_OTP_STORE__;
    let storedOtpData = null;
    
    if (otpStore) {
        storedOtpData = otpStore.get(fullPhoneNumber);
    }

    // If no stored OTP, fall back to Twilio verification or mock
    if (!storedOtpData) {
        console.log(`🔍 No stored OTP found, trying Twilio verification...`);
        
        // Verify OTP with Twilio (if configured)
        if (twilioClient && TWILIO_VERIFY_SERVICE_SID) {
            try {
                const verificationCheck = await twilioClient.verify.v2.services(TWILIO_VERIFY_SERVICE_SID)
                    .verificationChecks
                    .create({ to: fullPhoneNumber, code: otp });

                if (verificationCheck.status !== 'approved') {
                    return res.status(400).json({ error: "Invalid or expired OTP." });
                }
            } catch (verifyErr) {
                console.error("❌ Twilio Verify Error:", JSON.stringify(verifyErr, Object.getOwnPropertyNames(verifyErr), 2));

                // Allow using mock OTP in development when Twilio is misconfigured.
                if (process.env.NODE_ENV === 'development' && otp === '000000') {
                    console.warn("⚠️ Falling back to mock OTP verification (development mode).");
                } else {
                    return res.status(400).json({
                        error: "OTP verification failed.",
                        details: process.env.NODE_ENV === 'development' ? (verifyErr?.message || String(verifyErr)) : undefined,
                    });
                }
            }
        } else {
            // Mock OTP verification
            if (otp !== '000000') {
                return res.status(400).json({ error: "Invalid OTP. Use 000000 for testing." });
            }
            console.log(`📱 MOCK OTP verified for ${fullPhoneNumber}`);
        }
    } else {
        // Verify stored OTP
        const currentTime = Date.now();
        const otpAge = currentTime - storedOtpData.timestamp;
        
        // Check if OTP is expired (10 minutes)
        if (otpAge > 10 * 60 * 1000) {
            otpStore.delete(fullPhoneNumber);
            return res.status(400).json({ error: "OTP has expired. Please request a new OTP." });
        }
        
        // Verify OTP matches
        if (storedOtpData.otp !== otp) {
            return res.status(400).json({ error: "Invalid OTP. Please try again." });
        }
        
        console.log(`✅ Stored OTP verified for ${fullPhoneNumber}`);
        
        // Clean up used OTP
        otpStore.delete(fullPhoneNumber);
    }

    // Use admin client for user operations
    const db = supabaseAdmin || supabase;

    try {
        // Check if user exists
        let { data: users, error: userSelectError } = await db
            .from('users')
            .select('*')
            .eq('phone', fullPhoneNumber)
            .limit(1);

        if (userSelectError && userSelectError.code !== 'PGRST116') {
            // If Supabase is blocked (RLS/missing service role/schema cache), fall back to in-memory user store
            console.error("❌ Database error (users select):", userSelectError);
            if (!globalThis.__RB_IN_MEMORY_USERS__) globalThis.__RB_IN_MEMORY_USERS__ = new Map();
            const mem = globalThis.__RB_IN_MEMORY_USERS__;
            const existing = mem.get(fullPhoneNumber);
            const fallbackUser = existing || {
                id: `mem-${fullPhoneNumber}`,
                phone: fullPhoneNumber,
                name: name?.trim() || storedOtpData?.name || '',
                created_at: new Date().toISOString()
            };
            if (name && name.trim()) fallbackUser.name = name.trim();
            mem.set(fullPhoneNumber, fallbackUser);
            console.warn("⚠️ Using in-memory user fallback for OTP login.");
            return res.json({ success: true, message: "Logged in successfully (fallback).", user: fallbackUser });
        }

        let user = null;

        if (users && users.length > 0) {
            user = users[0];
            // Update name if provided
            if (name && name.trim()) {
                const { data: updatedUsers, error: updateError } = await db
                    .from('users')
                    .update({ name: name.trim() })
                    .eq('id', user.id)
                    .select();

                if (updateError) {
                    console.error("❌ Update error:", updateError);
                    // Fall back to in-memory update (still let user login)
                    if (!globalThis.__RB_IN_MEMORY_USERS__) globalThis.__RB_IN_MEMORY_USERS__ = new Map();
                    const mem = globalThis.__RB_IN_MEMORY_USERS__;
                    const fallbackUser = {
                        id: user?.id || `mem-${fullPhoneNumber}`,
                        phone: fullPhoneNumber,
                        name: name.trim(),
                        created_at: user?.created_at || new Date().toISOString()
                    };
                    mem.set(fullPhoneNumber, fallbackUser);
                    console.warn("⚠️ Using in-memory user fallback after update error.");
                    return res.json({ success: true, message: "Logged in successfully (fallback).", user: fallbackUser });
                } else if (updatedUsers && updatedUsers.length > 0) {
                    user = updatedUsers[0];
                }
            }
        } else {
            // Create new user
            const { data: newUsers, error: insertError } = await db
                .from('users')
                .insert({
                    phone: fullPhoneNumber,
                    name: name?.trim() || storedOtpData?.name || '',
                    created_at: new Date().toISOString()
                })
                .select();

            if (insertError) {
                console.error("❌ Database error (users insert):", insertError);
                // Fallback to in-memory
                console.error("❌ User creation failed:", insertError);
                // Fall back to in-memory create (still let user login)
                if (!globalThis.__RB_IN_MEMORY_USERS__) globalThis.__RB_IN_MEMORY_USERS__ = new Map();
                const mem = globalThis.__RB_IN_MEMORY_USERS__;
                const fallbackUser = {
                    id: `mem-${fullPhoneNumber}`,
                    phone: fullPhoneNumber,
                    name: name?.trim() || '',
                    created_at: new Date().toISOString()
                };
                mem.set(fullPhoneNumber, fallbackUser);
                console.warn("⚠️ Using in-memory user fallback after creation error.");
                return res.json({ success: true, message: "Logged in successfully (fallback).", user: fallbackUser });
            }

            if (insertedUsers && insertedUsers.length > 0) {
                user = insertedUsers[0];
            }
        }

        if (!user) {
            return res.status(500).json({ error: "Failed to retrieve or create user." });
        }

        console.log(`✓ User authenticated: ${user.id}`);
        return res.json({ success: true, message: "Logged in successfully.", user });
    } catch (err) {
        console.error("❌ Unexpected error in /api/verify-otp:", err);
        return res.status(500).json({
            error: "Internal server error.",
            details: process.env.NODE_ENV === 'development' ? err?.message : undefined,
        });
    }
}));

// ============================================
// NOTIFICATION ENDPOINTS
// ============================================

// Send SMS Confirmation
app.post('/api/send-sms', asyncHandler(async (req, res) => {
    const { to, message } = req.body;
    
    if (!to || !message) {
        return res.status(400).json({ error: 'Phone number and message are required' });
    }

    if (!TWILIO_FROM_NUMBER || !twilioClient) {
        // Mock SMS for development
        console.log('📱 MOCK SMS:', { to, message });
        return res.json({ success: true, message: 'SMS sent successfully (mock mode)' });
    }

    try {
        const twilioMessage = await twilioClient.messages.create({
            body: message,
            from: TWILIO_FROM_NUMBER,
            to: `+91${to}`
        });

        console.log(`✓ SMS sent to ${to} (SID: ${twilioMessage.sid})`);
        res.json({ success: true, messageId: twilioMessage.sid });
    } catch (error) {
        console.error('❌ SMS send failed:', error.message);
        throw error;
    }
}));

// Send Email Confirmation
app.post('/api/send-email', asyncHandler(async (req, res) => {
    const { to, order } = req.body;
    
    if (!to || !order) {
        return res.status(400).json({ error: 'Email and order details are required' });
    }

    if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) {
        // Mock Email for development
        console.log('📧 MOCK EMAIL:', { to, orderId: order.order_id });
        return res.json({ success: true, message: 'Email sent successfully (mock mode)' });
    }

    try {
        const result = await sendOrderEmail({ toEmail: to, order });
        
        if (result.success) {
            console.log(`✓ Email sent to ${to}`);
            res.json({ success: true, message: 'Email sent successfully' });
        } else {
            throw new Error(result.reason || 'Failed to send email');
        }
    } catch (error) {
        console.error('❌ Email send failed:', error.message);
        throw error;
    }
}));

// ============================================
// REAL-TIME FOOD ORDERS API (IN-MEMORY FALLBACK)
// ============================================

let IN_MEMORY_ORDERS = [
    {
        id: 'mock-1', order_id: 'mock-1', pnr_number: '1234567890', train_number: '12951',
        delivery_station: 'Kanpur Central', restaurant_id: 'Vendor A', total_amount: 450,
        order_status: 'PLACED', items: [{name: 'Thali', quantity: 2, _meta:false}, {name: 'META', _meta:true, expectedArrival: '14:20'}],
        user_phone: '9876543210', created_at: new Date().toISOString()
    }
];

// Patient/Passenger: Place a new order
app.post('/api/orders', asyncHandler(async (req, res) => {
    const {
      pnr_number,
      train_number,
      train_name,
      delivery_station,
      restaurant_id,
      restaurant_name,
      total_amount,
      tax_amount,
      discount_amount,
      delivery_charge,
      expected_arrival,
      payment_method,
      items,
      user_phone,
      user_email,
      passenger,
      order_id_client
    } = req.body;
    
    if (!pnr_number || !total_amount) {
        return res.status(400).json({ error: "PNR and total amount are required." });
    }

    const newOrder = {
        id: 'ord-' + Date.now(),
        order_id: 'ord-' + Date.now(),
        order_id_client: order_id_client || null,
        pnr_number,
        train_number: train_number || 'Unknown',
        train_name: train_name || 'Unknown Train',
        delivery_station: delivery_station || 'Unknown',
        restaurant_id,
        restaurant_name: restaurant_name || '',
        total_amount,
        tax_amount: tax_amount || 0,
        discount_amount: discount_amount || 0,
        delivery_charge: delivery_charge || 0,
        expected_arrival: expected_arrival || null,
        payment_method: payment_method || 'upi',
        items: items || [],
        user_phone,
        user_email,
        passenger: passenger || null,
        order_status: 'PLACED', 
        created_at: new Date().toISOString()
    };

    IN_MEMORY_ORDERS.unshift(newOrder);

    // Fire-and-forget notifications (best-effort)
    try {
        await Promise.all([
            sendOrderEmail({ toEmail: user_email, order: newOrder }),
            sendOrderSms({ toPhone: user_phone, order: newOrder }),
        ]);
    } catch (notificationErr) {
        console.warn('⚠️  Notification failed but order was created:', notificationErr.message);
    }
    
    console.log(`✓ Order placed: ${newOrder.order_id}`);
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: newOrder
    });
}));

// Passenger: Track order by PNR
app.get('/api/orders/:pnr', asyncHandler(async (req, res) => {
    const pnr = req.params.pnr.trim();
    
    if (!/^\d{10}$/.test(pnr)) {
        return res.status(400).json({ error: "Invalid PNR format." });
    }

    const orders = IN_MEMORY_ORDERS.filter(o => o.pnr_number === pnr);
    
    const formattedOrders = orders.map(o => ({
         ...o,
         vendor_id: o.restaurant_id,
         passenger: { name: 'User', phone: o.user_phone || '', coach: 'TBD', seat: 'TBD' }
    }));

    return res.json({ success: true, orders: formattedOrders });
}));

// Vendor: Get all orders for their station
app.get('/api/vendor/orders/:station', asyncHandler(async (req, res) => {
    const station = req.params.station;
    
    if (!station) {
        return res.status(400).json({ error: "Station is required." });
    }

    const orders = IN_MEMORY_ORDERS.filter(o => o.delivery_station === station || station === 'all');
    
    const formattedOrders = orders.map(o => ({
         ...o,
         vendor_id: o.restaurant_id
    }));

    return res.json({ success: true, orders: formattedOrders });
}));

// Vendor: Update Order Status
app.put('/api/orders/:id/status', asyncHandler(async (req, res) => {
    const orderId = req.params.id;
    const { status, vendor_id } = req.body;
    
    if (!status) {
        return res.status(400).json({ error: "Status is required." });
    }

    const validStatuses = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'READY', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const orderIndex = IN_MEMORY_ORDERS.findIndex(o => o.id === orderId || o.order_id === orderId);
    
    if (orderIndex === -1) {
        return res.status(404).json({ error: "Order not found" });
    }

    IN_MEMORY_ORDERS[orderIndex].order_status = status;

    if (status === 'ACCEPTED' && vendor_id) {
        IN_MEMORY_ORDERS[orderIndex].vendor_id = vendor_id;
        IN_MEMORY_ORDERS[orderIndex].accepted_at = new Date().toISOString();
    }

    const updatedOrder = IN_MEMORY_ORDERS[orderIndex];
    console.log(`✓ Order ${orderId} status updated to ${status}`);

    return res.json({ success: true, message: "Order updated successfully", order: updatedOrder });
}));

// ============================================
// PNR STATUS ENDPOINT
// ============================================

app.get('/api/pnr/:pnr', asyncHandler(async (req, res) => {
    const pnr = req.params.pnr.trim();
    
    // Validate PNR format
    if (!/^\d{10}$/.test(pnr)) {
        return res.status(400).json({ error: "Invalid PNR format. PNR must be 10 digits." });
    }

    console.log(`🚂 Fetching PNR status for: ${pnr}`);

    // Attempt 1: RapidAPI (if configured)
    if (RAPIDAPI_KEY) {
        try {
            const rapidApiUrl = `https://indian-railway-pnr-status.p.rapidapi.com/getPNRStatus/${pnr}`;
            const response = await fetch(rapidApiUrl, {
                method: 'GET',
                headers: {
                    'X-RapidAPI-Key': RAPIDAPI_KEY,
                    'X-RapidAPI-Host': RAPIDAPI_HOST
                },
                timeout: 5000
            });

            if (response.ok) {
                const data = await response.json();
                if (data) {
                    const root = data.data || data;
                    console.log('✓ RapidAPI PNR data received');
                    return res.json({
                        pnr: pnr,
                        trainNumber: root.trainInfo?.trainNo || root.trainNo || 'Unknown',
                        trainName: root.trainInfo?.name || root.trainName || 'Unknown Train',
                        boardingStation: root.boardingInfo?.stationCode || root.sourceStation || 'SRC',
                        destinationStation: root.destinationInfo?.stationCode || root.destinationStation || 'DST',
                        dateOfJourney: root.trainInfo?.dt || root.journeyDate || root.date || new Date().toISOString(),
                        passengerInfo: (root.passengerInfo || root.passengers || []).map((p, i) => ({
                            coach: p.currentCoach || p.coach || 'B1',
                            seatNumber: p.currentBerthNo || p.seat || (23 + i).toString(),
                            status: p.currentStatus || p.status || 'CNF'
                        })),
                        route: (root.route || []).length > 0 ? root.route.map(r => ({
                            code: r.stationCode || r.code || '',
                            name: r.stationName || r.name || '',
                            arrivalTime: r.arrivalTime || r.arrival || '',
                            departureTime: r.departureTime || r.departure || ''
                        })) : []
                    });
                }
            }
        } catch (rapidErr) {
            console.warn(`⚠️  RapidAPI failed (${rapidErr.message}), trying fallback...`);
        }
    }

    // Attempt 2: Free fallback API
    try {
        const fallbackResponse = await fetch(`https://pnr-status.vercel.app/api/${pnr}`, {
            timeout: 5000
        });

        if (fallbackResponse.ok) {
            const data = await fallbackResponse.json();
            if (data && data.trainInfo) {
                console.log('✓ Fallback API PNR data received');
                return res.json({
                    pnr: data.pnrInfo?.pnr || pnr,
                    trainNumber: data.trainInfo?.trainNo || '12345',
                    trainName: data.trainInfo?.name || 'Vande Bharat Exp',
                    boardingStation: data.boardingInfo?.stationCode || 'NDLS',
                    destinationStation: data.destinationInfo?.stationCode || 'CNB',
                    dateOfJourney: data.trainInfo?.dt || new Date().toISOString(),
                    passengerInfo: data.passengerInfo?.map((p, i) => ({
                        coach: p.currentCoach || 'B1',
                        seatNumber: p.currentBerthNo || (23 + i).toString(),
                        status: p.currentStatus || 'CNF'
                    })) || [{ coach: 'B1', seatNumber: '25', status: 'CNF' }],
                    route: [
                        { code: 'NDLS', name: 'New Delhi', arrivalTime: '06:00', departureTime: '06:00' },
                        { code: 'CNB', name: 'Kanpur Central', arrivalTime: '10:30', departureTime: '10:35' },
                        { code: 'PRYJ', name: 'Allahabad Junction', arrivalTime: '12:45', departureTime: '12:50' },
                    ]
                });
            }
        }
    } catch (fallbackErr) {
        console.warn(`⚠️  Fallback API failed (${fallbackErr.message}), using generated data...`);
    }

    // Attempt 3: Generated realistic data (always works)
    // Fallback: Generated realistic data (always works)
    console.log('💾 Generating synthetic PNR data');
    const hash = parseInt(pnr.substring(0, 4)) % 5;
    
    const trains = [
        { num: '12952', name: 'Mumbai Rajdhani', src: 'NDLS', dest: 'MMCT' },
        { num: '12004', name: 'Swarna Shatabdi', src: 'NDLS', dest: 'LKO' },
        { num: '12628', name: 'Karnataka Express', src: 'NDLS', dest: 'SBC' },
        { num: '12260', name: 'Sealdah Duronto', src: 'NDLS', dest: 'SDAH' },
        { num: '22436', name: 'Vande Bharat Exp', src: 'NDLS', dest: 'BSB' }
    ];
    
    const selectedTrain = trains[hash];
    const dt = new Date();
    dt.setDate(dt.getDate() + (hash % 5));
    
    const numPassengers = (hash % 4) + 1;
    const passengers = Array.from({ length: numPassengers }).map((_, i) => ({
        coach: ['A1', 'A2', 'B1', 'B2', 'B3', 'C1'][hash],
        seatNumber: (15 + i + (hash % 10)).toString(),
        status: (hash === 0 && i > 0) ? 'RAC' : 'CNF'
    }));

    const route = [
        { code: 'NDLS', name: 'New Delhi', arrivalTime: '06:00', departureTime: '06:15' },
        { code: 'CNB', name: 'Kanpur Central', arrivalTime: '11:20', departureTime: '11:25' },
        { code: 'PRYJ', name: 'Allahabad Junction', arrivalTime: '13:40', departureTime: '13:45' },
        { code: 'DDU', name: 'Mughal Sarai', arrivalTime: '15:20', departureTime: '15:30' },
        { code: 'HWH', name: 'Howrah Junction', arrivalTime: '22:15', departureTime: '22:15' }
    ];

    return res.json({
        pnr: pnr,
        trainNumber: selectedTrain.num,
        trainName: selectedTrain.name,
        boardingStation: selectedTrain.src,
        destinationStation: selectedTrain.dest,
        dateOfJourney: dt.toISOString(),
        passengerInfo: passengers,
        route: route
    });
}));

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 RailBites Backend Server Started');
    console.log('='.repeat(60));
    console.log(`📍 Port: ${PORT}`);
    console.log(`🌍 API URL: http://localhost:${PORT}`);
    console.log('\n📌 Available Endpoints:');
    console.log(`   - GET  /api/ping                    (Health check)`);
    console.log(`   - POST /api/send-otp                (Send OTP)`);
    console.log(`   - POST /api/verify-otp              (Verify OTP)`);
    console.log(`   - GET  /api/pnr/:pnr                (Fetch PNR status)`);
    console.log(`   - POST /api/orders                  (Place order)`);
    console.log(`   - GET  /api/orders/:pnr             (Track orders)`);
    console.log(`   - GET  /api/vendor/orders/:station  (Vendor orders)`);
    console.log(`   - PUT  /api/orders/:id/status       (Update order status)`);
    console.log(`   - POST /api/send-sms                (Send SMS)`);
    console.log(`   - POST /api/send-email              (Send email)`);
    console.log('\n✅ Environment Status:');
    console.log(`   - Supabase: ${supabaseUrl ? '✓' : '✗'}`);
    console.log(`   - Twilio: ${twilioClient ? '✓' : '✗ (mock mode)'}`);
    console.log(`   - Brevo Email: ${BREVO_API_KEY ? '✓' : '✗ (mock mode)'}`);
    console.log(`   - RapidAPI: ${RAPIDAPI_KEY ? '✓' : '✗ (fallback mode)'}`);
    console.log('='.repeat(60) + '\n');
    
    // Start server
    app.listen(PORT, () => {
        console.log('='.repeat(60));
        console.log(`🚀 RailBites Server Started Successfully!`);
        console.log(`📍 Port: ${PORT}`);
        console.log(`🌍 API URL: http://localhost:${PORT}`);
        console.log('\n📌 Available Endpoints:');
        console.log(`   - GET  /api/ping                    (Health check)`);
        console.log(`   - POST /api/send-otp                (Send OTP)`);
        console.log(`   - POST /api/verify-otp              (Verify OTP)`);
        console.log(`   - GET  /api/pnr/:pnr                (Fetch PNR status)`);
        console.log(`   - POST /api/orders                  (Place order)`);
        console.log(`   - GET  /api/orders/:pnr             (Track orders)`);
        console.log(`   - GET  /api/vendor/orders/:station  (Vendor orders)`);
        console.log(`   - PUT  /api/orders/:id/status       (Update order status)`);
        console.log(`   - POST /api/send-sms                (Send SMS)`);
        console.log(`   - POST /api/send-email              (Send email)`);
        console.log('\n✅ Environment Status:');
        console.log(`   - Supabase: ${supabaseUrl ? '✓' : '✗'}`);
        console.log(`   - Twilio: ${twilioClient ? '✓' : '✗ (mock mode)'}`);
        console.log(`   - Brevo Email: ${BREVO_API_KEY ? '✓' : '✗ (mock mode)'}`);
        console.log(`   - RapidAPI: ${RAPIDAPI_KEY ? '✓' : '✗ (fallback mode)'}`);
        console.log('='.repeat(60) + '\n');
    });
});
