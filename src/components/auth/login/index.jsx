import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../../firebase/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";


export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
       setError("Access denied. You are not registered in the system.");
       await auth.signOut();
    return;
}


      navigate("/home", { state: { email: user.email } });
    } catch (err) {
      console.error(err);
      setError("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="bg-[#F5F5F5] min-h-screen font-display">
      <main className="flex min-h-screen items-center justify-center p-[10px]">
        <div className="w-[450px] max-w-md">

          {/* Card */}
          <div className="bg-[#FFFFFF] px-[10px] rounded-[20px] shadow-xl overflow-hidden">

            <div className="p-[50px] md:p-10 flex flex-col items-center">
              <div className="flex items-center gap-[15px] text-primary mb-8">
                <div className="w-[30px] h-[30px]">
                  <svg fill="#27B0F5" viewBox="0 0 48 48">
                    <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
                  </svg>
                </div>
                <span className="text-[30px] font-bold text-[#111418]">
                  Seek & Sought
                </span>
              </div>

              <div className="text-center mb-[10px]">
                <h1 className="text-2xl font-bold text-[#111418]">
                  User Login
                </h1>
                <p className="text-[#111418] mt-2">
                  Enter your credentials to access the dashboard
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="w-full space-y-[20px]">

                {/* Email */}
                <div className="space-y-[10px]">
                  <label className="text-sm font-semibold text-[#111418]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="student@seekandsought.ac.ke"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-[1px] py-[15px] text-[15px] rounded-[15px] border border-[#dbe0e6] bg-[#FFFFFF] text-[#000000] focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>

                {/* Password */}
                <div className="space-y-[10px]">
                  <div className="flex justify-between">
                    <label className="text-sm font-semibold text-[#111418]">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-[1px] py-[15px] text-[15px] rounded-[15px] text-[#000000] border border-[#dbe0e6] bg-white focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>

                {/* Error */}
                {error && (
                  <p className="text-sm text-[#000000] text-center">{error}</p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full h-[50px] bg-[#0081FC] font-bold text-white text-lg rounded-xl hover:bg-primary/90 shadow-md active:scale-[0.98]"
                >
                  Login
                </button>
              </form>
            </div>

            {/* Footer */}
            <div className="px-[15px] py-[20px] bg-gray-50 border-t border-[#E3E3E3] flex justify-center">
              <Link
                to="/"
                className="text-[#617589] hover:text-primary text-sm font-medium"
              >
                Back to Home
              </Link>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-[#617589]">
            © 2026 Seek & Sought.
          </p>
        </div>
      </main>
    </div>
  );
}
