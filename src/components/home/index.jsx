import { useNavigate, useLocation } from "react-router-dom";
import { auth, db } from "../../firebase/firebase.js";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import jsPDF from "jspdf";


function Home() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedApprovedItem, setSelectedApprovedItem] = useState(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);


const userEmail = auth.currentUser?.email || "Unknown user";
  const handleNavigate = (path) => {
    navigate(path);
  };

  useEffect(() => {
  if (!userEmail || userEmail === "Unknown user") return;

  const q = query(
    collection(db, "claims"),
    where("claimedBy", "==", userEmail)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const updates = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(claim => {
     if (
        claim.status !== "approved" &&
        claim.status !== "rejected" &&
        claim.status !== "needs_info" &&
        claim.status !== "pending"
        ) {
        return false;
        }

       // 🔒 Hide used tickets (when admin adds this later)
       if (claim.ticketUsed === true) return false;

       // ⏳ Hide expired tickets (when admin adds expiry later)
       if (
       claim.expiresAt &&
       claim.expiresAt.toDate &&
       claim.expiresAt.toDate() < new Date()
       ) {
      return false;
      }

      return true;
      });

    setNotifications(updates);
  });

  return () => unsubscribe();
}, [userEmail]);

const downloadPDF = (ticket) => {
  const pdf = new jsPDF();

  pdf.setFontSize(16);
  pdf.text("Seek & Sought – Claim Approval Ticket", 20, 20);

  pdf.setFontSize(12);
  pdf.text(`Ticket Number: ${ticket.ticketNumber}`, 20, 40);
  pdf.text(`Item Name: ${ticket.itemName}`, 20, 50);
  pdf.text(`Status: APPROVED`, 20, 60);

  if (ticket.reviewedAt?.toDate) {
    pdf.text(
      `Approved On: ${ticket.reviewedAt.toDate().toLocaleDateString()}`,
      20,
      70
    );
  }

  pdf.text(
    "Present this ticket at the admin office to collect your item.",
    20,
    90
  );

  pdf.save(`Seek&Sought-${ticket.ticketNumber}.pdf`);
};

  return (
    <div 
     onClick={() => setShowNotifications(false)} 
     className="min-h-screen w-full bg-white font-display text-[#1e293b] selection:bg-primary/10"
     >
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        
        {/* Header Navigation */}
        <header className="flex items-center justify-between px-[10px] md:px-12 py-[15px] bg-[#FFFFFF] sticky top-0 z-50">
          <div className="flex items-center gap-[30px] text-primary">
            <div className="w-[30px] h-[30px]">
              <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
              </svg>
            </div>
            <h2 className="text-[#111418] text-xl font-bold tracking-tight">Seek & Sought</h2>
          </div>

          <div className="flex items-center gap-[30px]">
              {/* 🔔 Notification Bell */}
  <div className="relative">
    <button
     onClick={(e) => {
     e.stopPropagation(); // 👈 ADD THIS LINE
     setShowNotifications(!showNotifications);
     }}
      className="relative p-2 rounded-full hover:bg-gray-100 transition bg-[#FFFFFF]"
    >
      <svg 
      className="w-[30px] h-[30px]"
      fill="#27B0F5"
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 640 640">
      <path d="M320 64C302.3 64 288 78.3 288 96L288 99.2C215 114 160 178.6 160 256L160 277.7C160 325.8 143.6 372.5 113.6 410.1L103.8 422.3C98.7 428.6 96 436.4 96 444.5C96 464.1 111.9 480 131.5 480L508.4 480C528 480 543.9 464.1 543.9 444.5C543.9 436.4 541.2 428.6 536.1 422.3L526.3 410.1C496.4 372.5 480 325.8 480 277.7L480 256C480 178.6 425 114 352 99.2L352 96C352 78.3 337.7 64 320 64zM258 528C265.1 555.6 290.2 576 320 576C349.8 576 374.9 555.6 382 528L258 528z"/></svg>

      {/* 🔴 Badge */}
      {notifications.length > 0 && (
        <span className="absolute -top-[2px] -right-1 bg-red-500 text-[#000000] text-[15px] font-bold rounded-full px-1.5">
          {notifications.length}
        </span>
      )}
    </button>

    {/* 🔽 Dropdown */}
    {showNotifications && (
      <div onClick={(e) => e.stopPropagation()} // 👈 ADD THIS LINE 
      className="absolute right-0 mt-[10px] w-[360px] bg-[#000000]/50 rounded-[20px] shadow-xl border border-gray-200 z-50">
        <div className="p-[12px] border-b font-bold text-[#111418] text-[20px]">
          Notifications
        </div>

        <div className="max-h-[320px] overflow-y-auto p-[10px] space-y-[9px]">
          {notifications.length === 0 ? (
            <p className="text-sm text-gray-500 text-center">
              No notifications yet
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-xl text-sm font-medium ${
                  n.status === "approved"
                    ? "bg-[#42F527]/50 text-green-700 border border-green-200"
                    : n.status === "rejected"
                    ? "bg-[#F70000]/50 text-red-700 border border-red-200"
                    : "bg-[#F7C100]/50 text-yellow-700 border border-yellow-200"
                }`}
              >
                {n.status === "approved" && (
                 <button
                onClick={() => {
                if (n.ticketUsed === true) {
                alert("This ticket has already been used.");
                  return;
                  }

                  if (
                  n.expiresAt &&
                  n.expiresAt.toDate &&
                  n.expiresAt.toDate() < new Date()
                  ) {
                  alert("This ticket has expired.");
                  return;
                  }

                  setSelectedApprovedItem(n);
                  setShowApprovalModal(true);
                }}
                 className="text-left w-full"
                 >
                 ✅ Your claim for <b>{n.itemName}</b> was approved.
                 <span className="block text-xs underline mt-1">
                 Click to view approval ticket
                 </span>
                 </button>
              )}
                {n.status === "rejected" && (
                  <>❌ Your claim for <b>{n.itemName}</b> was rejected.</>
                )}
                {n.status === "needs_info" && (
                <button
                onClick={() => {
                navigate(`/provide-info/${n.id}`);
                setNotifications(prev => prev.filter(notif => notif.id !== n.id));
                }}
                className="text-left w-full bg-[#000000]/50"
                >
                ⚠️ More info needed for <b>{n.itemName}</b>.  
               <span className="block text-xs underline mt-1">Click to provide details</span>
               </button>
               )}

                {n.status === "pending" && (
                <button
                 onClick={() => {
                 // Navigate to the item
                 navigate("/browse-found", { state: { selectedItemId: n.foundItemId } });
                 // Remove notification locally
                 setNotifications(prev => prev.filter(notif => notif.id !== n.id));
                 }}
                className="text-left w-full bg-[#000000]/50"
                >
               🔔 A match found for <b>{n.itemName}</b>! Click to claim.
               </button>
                )}


              </div>
            ))
          )}
        </div>
      </div>
    )}
  </div>
            <span className="sm:inline text-sm text-gray-500 font-medium">{userEmail} </span>
            
            <button 
              onClick={() => navigate('/')}
              className="flex items-center gap-[12px] bg-[#27B0F5] text-[#111418] text-sm font-bold hover:text-primary transition-colors"
            >
              <div className="w-[25px] h-[25px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M304 70.1C313.1 61.9 326.9 61.9 336 70.1L568 278.1C577.9 286.9 578.7 302.1 569.8 312C560.9 321.9 545.8 322.7 535.9 313.8L527.9 306.6L527.9 511.9C527.9 547.2 499.2 575.9 463.9 575.9L175.9 575.9C140.6 575.9 111.9 547.2 111.9 511.9L111.9 306.6L103.9 313.8C94 322.6 78.9 321.8 70 312C61.1 302.2 62 287 71.8 278.1L304 70.1zM320 120.2L160 263.7L160 512C160 520.8 167.2 528 176 528L224 528L224 424C224 384.2 256.2 352 296 352L344 352C383.8 352 416 384.2 416 424L416 528L464 528C472.8 528 480 520.8 480 512L480 263.7L320 120.3zM272 528L368 528L368 424C368 410.7 357.3 400 344 400L296 400C282.7 400 272 410.7 272 424L272 528z"/></svg>
              </div>
              Log Out
            </button>
          </div>
        </header>

        {/* Dashboard Actions Section */}
        <main className="flex-1 flex flex-col items-center justify-center p-[16px] bg-[#F2F0F0]">
          <div className="w-[1200px] max-w-6xl mx-auto">
            <div className="grid grid-cols-3 md:grid-cols-3 gap-[30px] md:gap-12">
              
              {/* Lost Items Card */}
              <button 
                onClick={() => navigate('/report-lost')}
                className="group block bg-[#D9D9D9] hover:bg-[#C4C4C4] rounded-[40px] p-12 transition-all duration-300 shadow-sm hover:shadow-2xl text-center flex flex-col items-center justify-center aspect-square border border-gray-100 hover:border-primary/20"
              >
                <div className="mb-[20px] p-[20px] bg-[#FFFFFF] rounded-[40px] text-primary shadow-md group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  <div className="h-[40px] w-[40px]">
                  <svg fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"/></svg>
                </div>
                </div>
                <h2 className="text-2xl font-black text-[#111418] tracking-tight">Lost Items</h2>
                <p className="mt-4 text-[#3D3D3D] font-medium leading-relaxed">Report something you've misplaced</p>
              </button>

              {/* Found Items Card */}
              <button 
                onClick={() => navigate('/report-found')}
                className="group block bg-[#D9D9D9] hover:bg-[#C4C4C4] rounded-[40px] p-12 transition-all duration-300 shadow-sm hover:shadow-2xl text-center flex flex-col items-center justify-center aspect-square border border-gray-100 hover:border-orange-400/20"
              >
                <div className="mb-[20px] p-[20px] bg-[#FFFFFF] rounded-[40px] text-[#f97316] shadow-md group-hover:scale-110 group-hover:bg-[#FFFFFF] group-hover:text-white transition-all duration-300">
                  <div className="h-[50px] w-[50px]">
                  <svg fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM320 112C205.1 112 112 205.1 112 320C112 434.9 205.1 528 320 528C434.9 528 528 434.9 528 320C528 205.1 434.9 112 320 112zM390.7 233.9C398.5 223.2 413.5 220.8 424.2 228.6C434.9 236.4 437.3 251.4 429.5 262.1L307.4 430.1C303.3 435.8 296.9 439.4 289.9 439.9C282.9 440.4 276 437.9 271.1 433L215.2 377.1C205.8 367.7 205.8 352.5 215.2 343.2C224.6 333.9 239.8 333.8 249.1 343.2L285.1 379.2L390.7 234z"/></svg>
                </div>
                </div>
                <h2 className="text-2xl font-black text-[#111418] tracking-tight">Found Items</h2>
                <p className="mt-4 text-[#3D3D3D] font-medium leading-relaxed">Help return a found item to its owner</p>
              </button>

              {/* Browse Items Card */}
              <button 
                onClick={() => navigate('/browse-found')}
                className="group block bg-[#D9D9D9] hover:bg-[#C4C4C4] rounded-[40px] p-12 transition-all duration-300 shadow-sm hover:shadow-2xl text-center flex flex-col items-center justify-center aspect-square border border-gray-100 hover:border-gray-300"
              >
                <div className="w-[50px] h-[50px] mb-[20px] p-[20px] bg-[#FFFFFF] rounded-[40px] text-gray-700 shadow-md group-hover:scale-110 group-hover:bg-gray-800 group-hover:text-white transition-all duration-300">
                  <svg fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M152 160C174.1 160 192 177.9 192 200L192 248C192 270.1 174.1 288 152 288L104 288C81.9 288 64 270.1 64 248L64 200C64 177.9 81.9 160 104 160L152 160zM344 288L296 288C273.9 288 256 270.1 256 248L256 200C256 177.9 273.9 160 296 160L344 160C366.1 160 384 177.9 384 200L384 248C384 270.1 366.1 288 344 288zM536 288L488 288C465.9 288 448 270.1 448 248L448 200C448 177.9 465.9 160 488 160L536 160C558.1 160 576 177.9 576 200L576 248C576 270.1 558.1 288 536 288zM536 480L488 480C465.9 480 448 462.1 448 440L448 392C448 369.9 465.9 352 488 352L536 352C558.1 352 576 369.9 576 392L576 440C576 462.1 558.1 480 536 480zM344 352C366.1 352 384 369.9 384 392L384 440C384 462.1 366.1 480 344 480L296 480C273.9 480 256 462.1 256 440L256 392C256 369.9 273.9 352 296 352L344 352zM152 480L104 480C81.9 480 64 462.1 64 440L64 392C64 369.9 81.9 352 104 352L152 352C174.1 352 192 369.9 192 392L192 440C192 462.1 174.1 480 152 480z"/></svg>
                </div>
                <h2 className="text-2xl font-black text-[#111418] tracking-tight">Browse Items</h2>
                <p className="mt-4 text-[#3D3D3D] font-medium leading-relaxed">Explore all reported lost and found items</p>
              </button>

            </div>
            {showApprovalModal && selectedApprovedItem && (
  <div className="fixed inset-[1px] backdrop-blur-[10px] bg-[#000000]/40 z-40 flex items-center justify-center px-[250px] py-[10px]">
    <div className="bg-[#ffffff]/50 p-[50px] rounded-[20px] w-[400px] relative space-y-[8px]">
      
      <h2 className="text-xl font-bold text-center mb-4">
        🎟 Claim Approval Ticket
      </h2>

      <div id="approval-ticket" className="space-y-3 text-sm">
        <p>
          <b>Ticket Number:</b> {selectedApprovedItem.ticketNumber}
        </p>

        <p>
          <b>Item Name:</b> {selectedApprovedItem.itemName}
        </p>

        {selectedApprovedItem.additionalImageBase64 && (
          <img
            src={selectedApprovedItem.additionalImageBase64}
            alt="Item"
            className="w-[180px] h-[180px] object-cover rounded-[20px] border"
          />
        )}

        <p className="text-xs text-gray-500 mt-2">
          Present this ticket at the admin office to collect your item.
        </p>
      </div>

      <div className="flex gap-[15px] mt-6">
        <button
          onClick={() => downloadPDF(selectedApprovedItem)}
          className="flex-1 bg-[#27B0F5] text-white py-2 rounded-lg font-bold"
        >
          Download Ticket
        </button>

        <button
          onClick={() => setShowApprovalModal(false)}
          className="flex-1 bg-gray-200 py-2 rounded-lg font-bold"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
          </div>
        </main>

        <footer className="py-10 bg-white text-center">
          <p className="text-gray-400 text-xs font-medium tracking-wide uppercase">
            © 2026 Seek & Sought. Reconnecting memories, one item at a time.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
