import React, { useEffect, useState } from "react";
import { collection, getDocs, addDoc, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../../firebase/firebase";
import { useNavigate, useLocation } from "react-router-dom";

const BrowseItems = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedItemId } = location.state || {}; // read state from navigation

  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [status, setStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimedItems, setClaimedItems] = useState([]);

  const userEmail = auth.currentUser?.email || "Unknown user";

  // Detail component for modal
  const Detail = ({ label, value }) => (
    <div>
      <label className="block text-[10px] font-medium text-[#828282] uppercase mb-1">
        {label}
      </label>
      <p className="text-[15px] font-bold text-[#000000]">{value || "-"}</p>
    </div>
  );


const fetchItems = async () => {
  try {
    const reportsRef = collection(db, "reports");
    let q;

    // We only want items where the status is strictly "Lost" or "Found"
    // This automatically excludes "pending", "approved", and "self_resolved"
    if (status === "All") {
      q = query(
        reportsRef,
        where("status", "in", ["Lost", "Found"])
      );
    } else {
      q = query(
        reportsRef,
        where("status", "==", status)
      );
    }

    const snapshot = await getDocs(q);
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setItems(data);
  } catch (error) {
    console.error("Error fetching items:", error);
  }
};

  // 🔥 FETCH USER CLAIMS
 // ✅ NEW CODE
const fetchUserClaims = async () => {
  if (!auth.currentUser) return;

  const q = query(
    collection(db, "claims"),
    where("claimedBy", "==", auth.currentUser.email),
    where("status", "in", ["pending", "approved"]) // 👈 Only track active/successful claims
  );

  const snapshot = await getDocs(q);
  const claimedReportIds = snapshot.docs.map((doc) => doc.data().reportId);
  setClaimedItems(claimedReportIds);
};

  // 🔥 INITIAL LOAD
  useEffect(() => {
    fetchItems();
    fetchUserClaims();
  }, [status]);

  // 🔥 AUTO-OPEN MODAL IF selectedItemId IS PROVIDED
  useEffect(() => {
    if (selectedItemId && items.length > 0) {
      const item = items.find((i) => i.id === selectedItemId);
      if (item) setSelectedItem(item);

      // Clear state to avoid reopening modal on refresh
      navigate(location.pathname, { replace: true });
    }
  }, [selectedItemId, items]);

  // 🔥 CLAIM ITEM
  const handleClaimItem = async (item) => {
    if (!auth.currentUser) {
      alert("Please login to claim an item.");
      return;
    }
// 🚫 BLOCK SELF-RESOLVED ITEMS
  if (item.status === "self_resolved" || item.status === "approved") {
  alert("This item has already been resolved.");
  return;
}
    try {
      setClaiming(true);
      const ticketNumber = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;

      await addDoc(collection(db, "claims"), {
        reportId: item.id,
        itemName: item.itemName,
        claimedBy: auth.currentUser.email,
        ticketNumber,
        status: "pending",
        claimedAt: new Date(),
      });
      // Update report status so admin can see pending
        await updateDoc(doc(db, "reports", item.id), {
        status: "pending",
})

      setClaimedItems((prev) => [...prev, item.id]);
      alert(
        `Claim submitted!\nTicket Number: ${ticketNumber}\nStatus: pending review`
      );
      setSelectedItem(null);
    } catch (error) {
      console.error(error);
      alert("Failed to submit claim.");
    } finally {
      setClaiming(false);
    }
  };

// 🔥 USER SELF-RESOLVE LOST ITEM (updated)
const handleSelfResolve = async (item) => {
  if (!auth.currentUser) {
    alert("Please login first.");
    return;
  }

  try {
    // 1️⃣ Update report status
    await updateDoc(doc(db, "reports", item.id), {
      status: "self_resolved",
      resolvedAt: serverTimestamp(), // ✅ date user resolved it
      resolvedBy: auth.currentUser.email,
    });

    // 2️⃣ Save to resolvedCases collection
    await addDoc(collection(db, "resolvedCases"), {
      reportId: item.id,
      itemName: item.itemName,
      imageBase64: item.imageBase64 || "",
      claimedBy: item.reportedBy || auth.currentUser.email,
      locationLost: item.locationLost || "N/A",
      dateLost: item.dateLost || "N/A",
      approvedAt: serverTimestamp(), // ✅ treated like approval date
      type: "self_resolved",
    });

    alert("Item successfully marked as found 🎉");

    // Refresh items
    fetchItems();
    setSelectedItem(null);

  } catch (error) {
    console.error("Self resolve failed:", error);
    alert("Failed to resolve item.");
  }
};

// Filter items by search query AND ensure they aren't in the user's claimed list
const filteredItems = items.filter((item) => {
  const matchesSearch = item.itemName?.toLowerCase().includes(searchQuery.toLowerCase());
  const isNotClaimedByUser = !claimedItems.includes(item.id);
  
  // Only show if it matches search AND hasn't been claimed by this user yet
  return matchesSearch && isNotClaimedByUser;
});

// Check if selected item is already claimed or self-resolved
const alreadyClaimed =
  selectedItem &&
  (
    claimedItems.includes(selectedItem.id) ||
    selectedItem.status === "self_resolved" ||
    selectedItem.status === "approved"
  );

  return (
    <div className="min-h-screen w-full bg-white font-display text-[#1e293b]">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">

        {/* HEADER */}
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
            <span className="sm:inline text-sm text-gray-500 font-medium">{userEmail} </span>
            <button 
              onClick={() => navigate('/home')}
              className="flex items-center gap-[12px] bg-[#27B0F5] text-[#111418] text-sm font-bold hover:text-primary transition-colors"
            >
              <div className="w-[25px] h-[25px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M304 70.1C313.1 61.9 326.9 61.9 336 70.1L568 278.1C577.9 286.9 578.7 302.1 569.8 312C560.9 321.9 545.8 322.7 535.9 313.8L527.9 306.6L527.9 511.9C527.9 547.2 499.2 575.9 463.9 575.9L175.9 575.9C140.6 575.9 111.9 547.2 111.9 511.9L111.9 306.6L103.9 313.8C94 322.6 78.9 321.8 70 312C61.1 302.2 62 287 71.8 278.1L304 70.1zM320 120.2L160 263.7L160 512C160 520.8 167.2 528 176 528L224 528L224 424C224 384.2 256.2 352 296 352L344 352C383.8 352 416 384.2 416 424L416 528L464 528C472.8 528 480 520.8 480 512L480 263.7L320 120.3zM272 528L368 528L368 424C368 410.7 357.3 400 344 400L296 400C282.7 400 272 410.7 272 424L272 528z"/></svg>
              </div>
              Back to Dashboard
            </button>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full bg-[#F0EDED]">
          <h1 className="text-4xl font-black text-center mb-14">
            Browse Lost & Found Items
          </h1>
          <div className="flex flex-col-3 md:flex-row gap-[30px] justify-center items-center max-w-[500px] mx-auto py-[20px] px-[20px]">
      <div className="relative w-[450px] gap-[15px]">
        <div className="absolute inset-y-[15px] left-[8px] flex items-center pointer-events-none text-gray-400 w-[20px] h-[20px]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"/></svg>
        </div>
        <input 
          className="w-[300px] pl-[60px] pr-[20px] py-[17px] rounded-[12px] border border-gray-200 bg-[#FFFFFF] text-[#000000] focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all" 
          placeholder="Search for items..." 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      <div className="flex gap-[20px] w-full md:w-auto">
        <select 
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="px-[15px] py-[15px] w-[150px] rounded-[10px] border border-gray-200 bg-[#FFFFFF] text-[#000000] text-sm font-medium focus:ring-2 focus:ring-primary outline-none min-w-[140px]">
          <option value="All">All</option>
          <option value="Lost">Lost</option>
          <option value="Found">Found</option>
        </select>
        
        <button 
         onClick={fetchItems}
         className="bg-[#27B0F5] text-white px-[15px] py-[15px] rounded-xl font-semibold hover:bg-slate-800 transition-colors flex items-center gap-2">
          <div className="w-[20px] h-[20px]">
          <svg  fill="#FFFFFF" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M96 128C83.1 128 71.4 135.8 66.4 147.8C61.4 159.8 64.2 173.5 73.4 182.6L256 365.3L256 480C256 488.5 259.4 496.6 265.4 502.6L329.4 566.6C338.6 575.8 352.3 578.5 364.3 573.5C376.3 568.5 384 556.9 384 544L384 365.3L566.6 182.7C575.8 173.5 578.5 159.8 573.5 147.8C568.5 135.8 556.9 128 544 128L96 128z"/></svg>
        </div>
        </button>
      </div>
    </div>

          {/* GRID */}
          <div className="grid grid-cols-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[20px] px-[20px] py-[30px]">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="bg-white w-[250px] h-[280px] px-[10px] py-[10px] rounded-[32px] bg-[#FFFFFF] overflow-hidden  shadow-sm hover:shadow-2xl transition cursor-pointer group"
              >
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden relative">
                  <img
                    src={item.imageBase64}
                    alt={item.itemName}
                    className="w-full h-full object-cover item-center rounded-[20px] group-hover:scale-110 transition-transform duration-700"
                  />
                  <span
                    className={`absolute bottom-[1px] left-[8px] px-[10px] py-[4px] rounded-full text-[10px] font-black uppercase tracking-widest text-white ${
                      item.status === "Lost"
                        ? "bg-[#FC5332]"
                        : "bg-[#27B0F5]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-[1px]">
                  <h3 className="text-xl text-center font-bold group-hover:text-primary transition">
                    {item.itemName}
                  </h3>
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    {item.locationLost || item.locationFound}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </main>



        <footer className="py-[20px] text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
            © 2024 Seek & Sought
          </p>
        </footer>
                {/* MODAL */}
        {selectedItem && (
          
    <div className="fixed inset-[1px] backdrop-blur-[10px] min-h-screen bg-[#000000]/40 z-40 flex items-center justify-center px-[250px] py-[10px]">
      <div className="bg-[#FFFFFF] w-full w-[500px] max-w-5xl rounded-[10px] shadow-[20px] overflow-hidden relative flex flex-col-2 md:flex-row p-6 md:p-12">
 
        <button onClick={() => setSelectedItem(null)} 
        className="absolute top-[10px] left-[10px] z-20 size-10 flex items-center justify-center rounded-full bg-[#FFFFFF]/80 hover:bg-white text-navy-dark shadow-sm transition-colors" > 
        <div className="w-[30px] h-[30px]"> 
          <svg fill="#000000" 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 640 640">
            <path d="M128 128C92.7 128 64 156.7 64 192L64 448C64 483.3 92.7 512 128 512L512 512C547.3 512 576 483.3 576 448L576 192C576 156.7 547.3 128 512 128L128 128zM231 231C240.4 221.6 255.6 221.6 264.9 231L319.9 286L374.9 231C384.3 221.6 399.5 221.6 408.8 231C418.1 240.4 418.2 255.6 408.8 264.9L353.8 319.9L408.8 374.9C418.2 384.3 418.2 399.5 408.8 408.8C399.4 418.1 384.2 418.2 374.9 408.8L319.9 353.8L264.9 408.8C255.5 418.2 240.3 418.2 231 408.8C221.7 399.4 221.6 384.2 231 374.9L286 319.9L231 264.9C221.6 255.5 221.6 240.3 231 231z"/>
          </svg> 
        </div> 
        </button>


        <div className="w-full md:w-1/2 bg-gray-50 relative aspect-square md:aspect-auto">
          <img
            alt={selectedItem.itemName}
            className="w-full h-full object-cover rounded-[10px]"
            src={selectedItem.imageBase64}
          />
        </div>

        <div className="w-full md:w-1/2 flex flex-col justify-between px-[10px]">
          <div>
            <h2 className="text-[20px] font-bold text-navy-dark mb-[8px]">Item Details</h2>
            <div className="space-y-[10px]">
              <Detail label="Item Name" value={selectedItem.itemName}/>
              <Detail label="Status" value={selectedItem.status} />
              <Detail
                label="Location"
                value={selectedItem.status === "Found" ? selectedItem.locationFound : selectedItem.locationLost}
              />
              <Detail
                label="Date"
                value={selectedItem.status === "Found" ? selectedItem.dateFound : selectedItem.dateLost}
              />
              <Detail label="Description" value={selectedItem.description} />
            </div>
          </div>

          
       {/* 🔥 SELF-RESOLVE BUTTON (ONLY OWNER OF LOST ITEM) */}
       {/* 🔥 ACTION BUTTONS */}
      {/* 🔥 SELF-RESOLVE BUTTON (FIXED FIELD NAME) */}
    <div className="grid grid-cols-1 gap-[10px] mt-[32px] py-[10px]">
       {selectedItem.status === "Lost" &&
        selectedItem.reporterEmail === auth.currentUser?.email && ( // 👈 Changed to reporterEmail
       <button
        onClick={() => handleSelfResolve(selectedItem)}
        className="w-full py-[15px] mb-2 rounded-xl font-bold text-lg bg-green-600 text-white hover:bg-green-700 transition-all"
        >
        I Found My Item
       </button>
        )}
        {/* Only show Claim button if the user is NOT the one who reported it */}
        {selectedItem.reporterEmail !== auth.currentUser?.email && ( // 👈 Changed to reporterEmail
        <button
        onClick={() => handleClaimItem(selectedItem)}
        disabled={claiming || alreadyClaimed}
        className={`w-full py-[15px] rounded-xl font-bold text-lg transition-all shadow-lg
        ${alreadyClaimed ? "bg-gray-300 text-gray-600" : "bg-[#27B0F5] text-black hover:bg-slate-800 hover:text-white"}`}
        >
       {alreadyClaimed ? "Claim Submitted" : "Claim This Item"}
       </button>
       )}
      </div>
        </div>
      </div>
    </div>
    
  )}
      </div>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
      {label}
    </p>
    <p className="font-medium text-[#111418]">{value || "-"}</p>
  </div>
);

export default BrowseItems;
