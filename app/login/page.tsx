"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    console.log("Attempting login for:", email);
    
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    });

    if (error) {
      alert("Login Error: " + error.message);
      setLoading(false);
    } else if (data.session) {
      console.log("Login Success! Token:", data.session.access_token);
      // Hard redirect to bypass any Next.js routing issues
      window.location.assign("/dashboard");
    } else {
      alert("No session created. Check if user is confirmed in Supabase.");
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 style={{color: 'white'}}>HackFest Admin</h2>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input 
              type="email" 
              placeholder="Admin Email"
              required 
              onChange={(e) => setEmail(e.target.value)} 
              style={{padding: '12px', width: '100%', marginBottom: '10px'}}
            />
          </div>
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Password"
              required 
              onChange={(e) => setPassword(e.target.value)} 
              style={{padding: '12px', width: '100%', marginBottom: '10px'}}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Authenticating..." : "Enter Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}