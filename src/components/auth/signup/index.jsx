import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../../firebase/firebase"; // Make sure db is exported from firebase.js
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore"; 

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!email || !password || !confirmPassword) {
      alert("Please fill all fields!");
      return;
    }
    // ✅ PUT IT RIGHT HERE
  const emailPattern = /^[a-zA-Z0-9._%+-]+@students\.ac\.ke$/;

    if (!emailPattern.test(email)) {
     setError("Email must be a valid @students.ac.ke address.");
     return;
  }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      // 1. Create a new user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Save user info to Firestore
      await setDoc(doc(db, "users", user.uid), {
      email: user.email,
      role: "student",
      createdAt: serverTimestamp()
});

      console.log("Signed up user:", user.email);
      alert("Sign up successful!");
      navigate("/"); // Redirect to login or dashboard
    } catch (error) {
      console.error("Sign up error:", error.message);
      alert(error.message);
    }
  };

  return (
    /* Forced white background to maintain brand consistency and clean aesthetic */
    <div className="min-h-screen w-full bg-[#F5F5F5] font-display text-[#111418] selection:bg-primary/10 transition-colors duration-300">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <main className="flex-1 flex flex-col items-center justify-center p-[15px] bg-white">
          <div className="w-[450px] max-w-md">
            
            {/* Sign Up Card */}
            <div className="bg-[#FFFFFF] rounded-[20px] shadow-[40px] overflow-hidden">
              <div className="p-[40px] md:p-10 flex flex-col items-center">
                
                {/* Logo Section */}
                <div className="flex items-center gap-[20px] text-primary mb-8">
                  <div className="w-[30px] h-[30px]">
                    <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
                    </svg>
                  </div>
                  <span className="text-[30px] font-black tracking-tight text-[#111418]">Seek & Sought</span>
                </div>

                <div className="w-full text-center mb-8">
                  <h1 className="text-2xl font-bold text-[#111418]">Create Account</h1>
                  <p className="text-[#617589] mt-2">Join our community to help find what's lost</p>
                </div>

                {/* Registration Form */}
                <form className="w-full space-y-[15px]" onSubmit={handleSignUp}>
                  <div className="space-y-[5px]">
                    <label className="text-sm font-semibold text-[#111418]" htmlFor="email">Email Address</label>
                    <div className="relative">
                      <input 
                        className="w-full text-[15px] px-[1px] py-[15px] rounded-[15px] border border-gray-200 bg-[#FFFFFF] text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        id="email" 
                        placeholder="name@example.com" 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                      {error && (
                        <p className="text-sm text-red-600 mt-2">
                        {error}
                       </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#111418]" htmlFor="password">Create Password</label>
                    <div className="relative">
                      <input 
                        className="w-full text-[15px] px-[1px] py-[15px] rounded-[15px] border border-gray-200 bg-[#FFFFFF] text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        id="password" 
                        placeholder="••••••••" 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#111418]" htmlFor="confirm-password">Confirm Password</label>
                    <div className="relative">
                      <input 
                        className="w-full text-[15px] px-[1px] py-[15px] rounded-[15px] border border-gray-200 bg-[#FFFFFF] text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        id="confirm-password" 
                        placeholder="••••••••" 
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full h-14 mt-4 bg-[#27B0F5] text-white text-lg font-bold rounded-xl hover:bg-primary/90 transition-all shadow-md active:scale-[0.98]"
                  >
                    Sign Up
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-sm text-[#617589]">
                    Already have an account?&nbsp;
                    <Link
                    to="/login"
                      className="text-[#00007D] font-bold hover:underline"
                    >
                      Log In
                    </Link>
                  </p>
                </div>
              </div>

              {/* Back Navigation */}
              <div className="px-[16px] py-[12px] bg-gray-50/50 border-t border-[#F5F5F5] flex justify-center">
                <Link 
                to="/"
                  className="flex items-center gap-2 text-[#617589] hover:text-primary transition-colors text-sm font-bold"
                >
                  Back to Home
                </Link>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-[#617589] text-xs">© 2024 Seek & Sought. All rights reserved.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
