import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://nviqpxnuyhcjnyeekftl.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52aXFweG51eWhjam55ZWVrZnRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwNzgxNDIsImV4cCI6MjA4NjY1NDE0Mn0.kxlTp3T0LNUTs6moR14DQ-aWcb6Ieny6LMNxr1W0o8g";
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  const { data, error } = await supabase.from('food_orders').select('*').limit(1);
  if (error) console.error("Error", error);
  else console.log("Columns:", Object.keys(data[0] || {}));
}

checkSchema();
