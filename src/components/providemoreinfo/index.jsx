import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";


const ProvideMoreInfo = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState("");
  const [fileName, setFileName] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [loading, setLoading] = useState(false);


  // Dark mode
  const [isDark, setIsDark] = useState(
  localStorage.getItem("theme") === "dark"
);

const [userEmail, setUserEmail] = useState("");

// 🔁 Dark mode persistence
useEffect(() => {
  if (isDark) {
    document.documentElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  } else {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", "light");
  }
}, [isDark]);

// 🔐 Auth listener (fixes email issue)
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) setUserEmail(user.email);
  });

  return () => unsubscribe();
}, []);

 

  // Image upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Submit info to Firestore
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!claimId) {
    alert("Invalid claim reference.");
    return;
  }

  setLoading(true);

  try {
    await updateDoc(doc(db, "claims", claimId), {
      additionalDetails: details,
      additionalImageBase64: imageBase64 || "",
      status: "info_submitted",
      infoSubmittedAt: serverTimestamp(),
    });

    alert("Information submitted successfully.");
    navigate("/home");
  } catch (error) {
    console.error(error);
    alert("Failed to submit information.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen transition-colors duration-200 font-['Inter']">
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FFFFFF] dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-[15px] py-[15px]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-[30px] text-primary">
            <div className="w-[30px] h-[30px]">
              <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
              </svg>
            </div>
            <h2 className="text-[#111418] text-xl font-bold tracking-tight">Seek & Sought</h2>
          </div>

          <div className="flex items-center gap-[20px]">
            <div className="flex items-center gap-[15px] text-primary">
                <svg 
                className="w-[20px] h-[20px]"
                fill="#27B0F5"
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 640 640">
                <path d="M320 312C386.3 312 440 258.3 440 192C440 125.7 386.3 72 320 72C253.7 72 200 125.7 200 192C200 258.3 253.7 312 320 312zM290.3 368C191.8 368 112 447.8 112 546.3C112 562.7 125.3 576 141.7 576L498.3 576C514.7 576 528 562.7 528 546.3C528 447.8 448.2 368 349.7 368L290.3 368z"/></svg>
            <span className="sm:inline text-sm text-[#000000] font-medium">{userEmail} </span>
            </div>
            <button 
              onClick={() => navigate('/home')}
              className="flex items-center gap-[12px] bg-[#27B0F5] text-[#111418] text-sm font-bold hover:text-primary transition-colors"
            >
              <div className="w-[25px] h-[25px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M304 70.1C313.1 61.9 326.9 61.9 336 70.1L568 278.1C577.9 286.9 578.7 302.1 569.8 312C560.9 321.9 545.8 322.7 535.9 313.8L527.9 306.6L527.9 511.9C527.9 547.2 499.2 575.9 463.9 575.9L175.9 575.9C140.6 575.9 111.9 547.2 111.9 511.9L111.9 306.6L103.9 313.8C94 322.6 78.9 321.8 70 312C61.1 302.2 62 287 71.8 278.1L304 70.1zM320 120.2L160 263.7L160 512C160 520.8 167.2 528 176 528L224 528L224 424C224 384.2 256.2 352 296 352L344 352C383.8 352 416 384.2 416 424L416 528L464 528C472.8 528 480 520.8 480 512L480 263.7L320 120.3zM272 528L368 528L368 424C368 410.7 357.3 400 344 400L296 400C282.7 400 272 410.7 272 424L272 528z"/></svg>
              </div>
              Back Home
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-[300px] py-[40px] text-[#000000] bg-[#E6E4E3]">
        <div className="bg-[#FFFFFF] dark:bg-slate-900 rounded-[20px] item-center py-[10px] px-[20px] w-[700px] shadow-xl  overflow-hidden">
          
          {/* Header */}
          <div className="px-[16px] py-[20px] border-b border-slate-100 text-center dark:border-slate-800">
            <div className="flex items-center gap-[9px] mb-2">
              <svg 
              fill="#27B0F5"
              className="w-[30px] h-[30px]"
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 640 640">
              <path d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM288 224C288 206.3 302.3 192 320 192C337.7 192 352 206.3 352 224C352 241.7 337.7 256 320 256C302.3 256 288 241.7 288 224zM280 288L328 288C341.3 288 352 298.7 352 312L352 400L360 400C373.3 400 384 410.7 384 424C384 437.3 373.3 448 360 448L280 448C266.7 448 256 437.3 256 424C256 410.7 266.7 400 280 400L304 400L304 336L280 336C266.7 336 256 325.3 256 312C256 298.7 266.7 288 280 288z"/></svg>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                Item Verification
              </span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Provide More Information
            </h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Help us identify the item correctly by providing specific details and visual evidence.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-[16px] space-y-[20px]">
            
            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Detailed Description
              </label>
              <textarea
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-4 py-3 text-[#000000] rounded-[10px] border border-[#000000] dark:border-slate-700 bg-[#FFFFFF]/50 dark:bg-slate-800/50 text-slate-900 dark:text-white outline-none"
                rows="6"
                placeholder="Describe the item in detail (marks, scratches, serial numbers, etc.)"
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Visual evidence for better results (Optional)
              </label>

              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[20px] bg-slate-50 dark:bg-slate-800/50 p-10 hover:border-primary transition">
                <svg 
                fill="#27B0F5"
                className="w-[100px] h-[100px]"
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 640 640">
                <path d="M176 544C96.5 544 32 479.5 32 400C32 336.6 73 282.8 129.9 263.5C128.6 255.8 128 248 128 240C128 160.5 192.5 96 272 96C327.4 96 375.5 127.3 399.6 173.1C413.8 164.8 430.4 160 448 160C501 160 544 203 544 256C544 271.7 540.2 286.6 533.5 299.7C577.5 320 608 364.4 608 416C608 486.7 550.7 544 480 544L176 544zM337 255C327.6 245.6 312.4 245.6 303.1 255L231.1 327C221.7 336.4 221.7 351.6 231.1 360.9C240.5 370.2 255.7 370.3 265 360.9L296 329.9L296 432C296 445.3 306.7 456 320 456C333.3 456 344 445.3 344 432L344 329.9L375 360.9C384.4 370.3 399.6 370.3 408.9 360.9C418.2 351.5 418.3 336.3 408.9 327L336.9 255z"/></svg>

                <label className="cursor-pointer font-semibold text-primary">
                  {fileName ? `Selected: ${fileName}` : "Upload an image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>

            {/* Submit */}
            <button
              disabled={loading}
              className="w-full bg-[#27B0F5] hover:bg-sky-500 text-white font-bold py-4 rounded-xl shadow-lg transition"
            >
              {loading ? "Submitting..." : "Submit Information"}
            </button>
          </form>
        </div>
      </main>
      <footer className="py-[10px] bg-[#E6E4E3] text-center ">
          <p className="text-[#000000] text-xs font-medium tracking-wide uppercase">
            © 2026 Seek & Sought. Reconnecting memories, one item at a time.
          </p>
        </footer>
    </div>
  );
};

export default ProvideMoreInfo;
