import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, getDoc, deleteDoc, doc, updateDoc, query, orderBy, addDoc, serverTimestamp, onSnapshot, where } from "firebase/firestore";
import { db } from "../../firebase/firebase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [claims, setClaims] = useState([]);
  const [users, setUsers] = useState([]);
  const [resolvedCases, setResolvedCases] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [pendingClaimsCount, setPendingClaimsCount] = useState(0);
  const [claimsSeen, setClaimsSeen] = useState(false);
  const [claimFilter, setClaimFilter] = useState("all"); // "all" | "pending"
  const [toast, setToast] = useState({ show: false, message: "" });


  // Fetch reports and compute stats
 useEffect(() => {
   const fetchAllData = async () => {
    try {
      // Fetch reports
      const reportsSnap = await getDocs(collection(db, "reports"));
      const reportsData = reportsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // ✅ REMOVE pending reports from admin reports view
      const visibleReports = reportsData.filter(
      r => r.status !== "pending"
      );
      setReports(visibleReports);

      // ✅ FETCH USERS (PUT THIS HERE)
      const usersSnap = await getDocs(collection(db, "users"));
      const usersData = usersSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()}));
      setUsers(usersData);
      
      //RESOLVED CASES
      const resolvedSnap = await getDocs(collection(db, "resolvedCases"));
      const resolvedData = resolvedSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setResolvedCases(resolvedData);

      // Fetch claims and merge report data
      const claimsSnapshot = await getDocs(query(collection(db, "claims"), orderBy("claimedAt", "desc")));

      const claimsWithDetails = await Promise.all(
      claimsSnapshot.docs.map(async (docSnap) => {
      const claimData = { id: docSnap.id, ...docSnap.data() };

      // Fetch the report data using reportId
      const reportRef = doc(db, "reports", claimData.reportId);
      const reportSnap = await getDoc(reportRef); // <-- Actually getDoc is correct

      const reportData = reportSnap.exists() ? reportSnap.data() : {};

      // Merge report fields into the claim
      return {
        ...reportData,
        ...claimData,
        id: claimData.id,
        itemName: reportData.itemName || claimData.itemName,  // ensure itemName exists
        imageBase64: reportData.imageBase64 || claimData.imageBase64,
        locationLost: reportData.locationLost || claimData.locationLost,
        locationFound: reportData.locationFound || claimData.locationFound,
        dateLost: reportData.dateLost || claimData.dateLost,
        dateFound: reportData.dateFound || claimData.dateFound,
        claimantEmail: claimData.claimedBy || "N/A",
        status: (claimData.status || "pending")
       .toString()
       .toLowerCase()
       .replace(/\s+/g, "_"),
        proofImageBase64: claimData.proofImageBase64 || "",
      };
    })
  );

  setClaims(claimsWithDetails);

      const lost = visibleReports.filter(r => r.status === "Lost").length;
      const found = visibleReports.filter(r => r.status === "Found").length;

// ✅ SELF RESOLVED
      const selfResolvedCount = visibleReports.filter(
      r => r.status === "self_resolved" || r.resolutionType === "self"
      ).length;

// ✅ ADMIN RESOLVED
      const adminResolvedCount = resolvedData.length;

      const resolvedCount = selfResolvedCount + adminResolvedCount;


    setStats([
      {
        title: "Total Reports",
        value: visibleReports.length,
        icon: (
          <svg className="w-[50px] h-[50px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
            <path d="M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z"/>
          </svg>
        ),
        filter: "All",
      },
      {
        title: "Lost Items",
        value: lost,
        icon: (
          <svg className="w-[50px] h-[50px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
            <path d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"/>
          </svg>
        ),
        filter: "Lost",
      },
      {
        title: "Found Items",
        value: found,
        icon: (
          <svg className="w-[50px] h-[50px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
            <path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM320 112C205.1 112 112 205.1 112 320C112 434.9 205.1 528 320 528C434.9 528 528 434.9 528 320C528 205.1 434.9 112 320 112zM390.7 233.9C398.5 223.2 413.5 220.8 424.2 228.6C434.9 236.4 437.3 251.4 429.5 262.1L307.4 430.1C303.3 435.8 296.9 439.4 289.9 439.9C282.9 440.4 276 437.9 271.1 433L215.2 377.1C205.8 367.7 205.8 352.5 215.2 343.2C224.6 333.9 239.8 333.8 249.1 343.2L285.1 379.2L390.7 234z"/>
          </svg>
        ),
        filter: "Found",
      },
       {
        title: "Users",
        value: usersData.length,
        icon: (
          <svg className="w-[50px] h-[50px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
            <path d="M320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64zM320 112C359.8 112 392 144.2 392 184C392 223.8 359.8 256 320 256C280.2 256 248 223.8 248 184C248 144.2 280.2 112 320 112zM320 304C371.5 304 416 348.5 416 400V448H224V400C224 348.5 268.5 304 320 304z"/>
          </svg>
        ),
        filter: "Users",
      },
       { title: "Resolved Cases", 
        value: resolvedCount,
         icon: (
          <svg 
          className="w-[50px] h-[50px]" fill="#27B0F5"
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 640 640">
          <path d="M528 320C528 205.1 434.9 112 320 112C205.1 112 112 205.1 112 320C112 434.9 205.1 528 320 528C434.9 528 528 434.9 528 320zM64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320zM241.3 383.4C256.3 399 282.4 416 320 416C357.6 416 383.7 399 398.7 383.4C407.9 373.8 423.1 373.5 432.6 382.7C442.1 391.9 442.5 407.1 433.3 416.6C411.2 439.6 373.3 464 320 464C266.7 464 228.8 439.6 206.7 416.6C197.5 407 197.8 391.8 207.4 382.7C217 373.6 232.2 373.8 241.3 383.4zM208 272C208 254.3 222.3 240 240 240C257.7 240 272 254.3 272 272C272 289.7 257.7 304 240 304C222.3 304 208 289.7 208 272zM400 240C417.7 240 432 254.3 432 272C432 289.7 417.7 304 400 304C382.3 304 368 289.7 368 272C368 254.3 382.3 240 400 240z"/></svg>
         ),
        filter: "Resolved" },
    ]);
  } 

  catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  fetchAllData();
}, []);

useEffect(() => {
  const q = query(
    collection(db, "claims"),
    where("status", "==", "pending")
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    setPendingClaimsCount(snapshot.size);

    // Reset "seen" if a new claim comes in
    if (snapshot.size > pendingClaimsCount) {
     setClaimsSeen(false); // This ensures the bell "wakes up" when a brand new claim arrives
}
  });

  return () => unsubscribe();
}, [pendingClaimsCount]); 

const handleDelete = async (id) => {
    await deleteDoc(doc(db, "reports", id));
    setReports(reports.filter((r) => r.id !== id));
  };
  
const approveClaim = async (claim) => {
  try {
    //CHECK FIRST
    const alreadyResolved = resolvedCases.find(
    r => r.claimId === claim.id
   );

   if (alreadyResolved) {
   alert("This claim has already been approved.");
   return;
   }

    await addDoc(collection(db, "resolvedCases"), {
      claimId: claim.id,
      itemName: claim.itemName,
      imageBase64: claim.imageBase64 || "",
      claimedBy: claim.claimedBy,
      approvedAt: serverTimestamp(),
      // ✅ Smart location & date handling
      location: claim.locationLost || claim.locationFound || null,
      date: claim.dateLost || claim.dateFound || null,

      resolutionType: "claim",
    });

    await updateDoc(doc(db, "claims", claim.id), {
      status: "approved",
      reviewedAt: serverTimestamp(),
      ticketUsed: false,     // ✅ important
      collectedAt: null,     // ✅ placeholder
    });

    // Refresh resolved cases from Firestore
    const resolvedSnap = await getDocs(collection(db, "resolvedCases"));
    setResolvedCases(resolvedSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    // Refresh claims
    const claimsSnap = await getDocs(query(collection(db, "claims"), orderBy("claimedAt", "desc")));
    const claimsWithDetails = await Promise.all(
      claimsSnap.docs.map(async (docSnap) => {
        const claimData = { id: docSnap.id, ...docSnap.data() };
        const reportSnap = await getDoc(doc(db, "reports", claimData.reportId));
        const reportData = reportSnap.exists() ? reportSnap.data() : {};
        return { ...reportData, ...claimData, itemName: reportData.itemName || claimData.itemName,
          proofImageBase64: claimData.proofImageBase64 || "", // ✅ ADD THIS
         };
      })
    );
    setClaims(claimsWithDetails);

    console.log("CLAIM STATUS:", claim.status);
    setClaims(prev =>
  prev.map(c =>
    c.id === claim.id ? { ...c, status: "approved" } : c
  )
);

  } catch (error) {
    console.error("Approve failed:", error);
  }
};


const rejectClaim = async (claim) => {
  try {
    // 1. Update claim status to 'rejected' in the claims collection
    await updateDoc(doc(db, "claims", claim.id), {
      status: "rejected",
      reviewedAt: serverTimestamp(), // using serverTimestamp for consistency
    });

    // 2. Reset the main report status to its original type (Lost or Found)
    // We fetch the report first to ensure we don't accidentally mark a 'Lost' item as 'Found'
    const reportRef = doc(db, "reports", claim.reportId);
    const reportSnap = await getDoc(reportRef);

    if (reportSnap.exists()) {
      const reportData = reportSnap.data();
      // Use the 'type' field which stores whether it was 'Lost' or 'Found' originally
      const originalStatus = reportData.type || "Found"; 

      await updateDoc(reportRef, {
        status: originalStatus, // This makes it reappear in BrowseItems for EVERYONE
        available: true,        // Ensures the claim button works again
      });
    }

    alert(
      `Notification sent to ${claim.claimedBy}: Your claim for "${claim.itemName}" was rejected.`
    );

    // 3. Update the admin UI state locally
    setClaims((prev) =>
      prev.map((c) =>
        c.id === claim.id ? { ...c, status: "rejected" } : c
      )
    );
    
    // Close the detail view if one is open
    setSelectedClaim(null);

  } catch (error) {
    console.error("Rejection failed:", error);
    alert("Failed to reject claim. Check your console for details.");
  }
};


const requestMoreInfo = async (claim) => {
  try {
    await updateDoc(doc(db, "claims", claim.id), {
      status: "needs_info",
      moreInfoRequestedAt: serverTimestamp(),
    });

    setClaims(prev =>
      prev.map(c =>
        c.id === claim.id ? { ...c, status: "needs_info" } : c
      )
    );

    alert(`Request sent to ${claim.claimedBy}`);
  } catch (error) {
    console.error(error);
    alert("Failed to request more info.");
  }
};

const handleDeleteUser = async (userId) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;
  try {
    await deleteDoc(doc(db, "users", userId)); // 'users' collection, userId is document ID
    alert("User deleted successfully!");
    // Optionally, update local state to remove deleted user
    setUsers((prev) => prev.filter((user) => user.id !== userId));
  } catch (error) {
    console.error("Error deleting user:", error);
    alert("Failed to delete user. Try again.");
  }
};
const selfResolvedReports = reports
  .filter(
    r =>
      r.status === "self_resolved" ||
      r.resolutionType === "self"
  )
  .map(r => ({
    id: r.id,
    itemName: r.itemName,
    imageBase64: r.imageBase64 || "",
    claimedBy: "Owner (Self)",
    locationLost: r.locationLost || "N/A",
    dateLost: r.dateLost || "N/A",
    approvedAt: r.resolvedAt || r.updatedAt || null,
    resolutionType: "self",
  }));

const allResolvedCases = [
  ...resolvedCases.map(r => ({ ...r, resolutionType: "claim" })),
  ...selfResolvedReports,
];

const markAsCollected = async (claim) => {
  try {
    if (claim.ticketUsed) {
      setToast({ show: true, message: "Already collected!" });
      setTimeout(() => setToast({ show: false, message: "" }), 3000);
      return;
    }

    // 1. Update Firestore
    await updateDoc(doc(db, "claims", claim.id), {
      ticketUsed: true,
      collectedAt: serverTimestamp(),
      status: "resolved", // This "archives" it from your active list
    });

    // 2. Update Local State (UI)
    setClaims(prev => prev.filter(c => c.id !== claim.id));

    // 3. Trigger Success Notification
    setToast({ show: true, message: `✅ ${claim.itemName} marked as collected!` });
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      setToast({ show: false, message: "" });
    }, 3000);

  } catch (error) {
    console.error("Mark collected failed:", error);
    setToast({ show: true, message: "❌ Failed to update. Try again." });
  }
};

const validateTicketFromQR = async (claimId) => {
  const ref = doc(db, "claims", claimId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    return { valid: false, reason: "Invalid ticket" };
  }

  const data = snap.data();

  if (data.ticketUsed) {
    return { valid: false, reason: "Ticket already used" };
  }

  if (data.status !== "approved") {
    return { valid: false, reason: "Ticket not approved" };
  }

  return { valid: true, claim: data };
};

const downloadReportPDF = (report) => {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Lost & Found Report", 14, 15);

  const tableData = [
    ["Item Name", report.itemName || "N/A"],
    ["Status", report.status || "N/A"],
    ["Location", report.locationLost || report.locationFound || "N/A"],
    ["Date", report.dateLost || report.dateFound || "N/A"],
    ["Description", report.description || "N/A"],
  ];

  autoTable(doc, {
    startY: 25,
    head: [["Field", "Details"]],
    body: tableData,
  });

  doc.save(`${report.itemName || "report"}.pdf`);
};

  return (
    <div className="flex min-h-screen bg-background-light font-sans text-slate-800">
      {/* SIDEBAR */}
      <aside className="w-[250px] h-full bg-white bg-[#FFFFFF] px-[20px] border-r border-slate-200 flex flex-col fixed inset-y-0 left-0 z-50">
        <div className="p-[20px] border-b border-slate-100 border-[#000000]">
          <div className="flex items-center gap-[15px]">
            <div className="w-[20px] h-[20px]">
              <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
              </svg>
            </div>
            <h1 className="text-[20px] text-[#000000] font-bold tracking-tight">Seek & Sought</h1>
          </div>
        </div>

        <nav className="flex-1 px-[20px] py-[20px] space-y-[20px] text-[#000000]">
          {[
            {
              label: "Dashboard",
              filter: "All",
              icon: (
                <svg fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" className="w-[20px] h-[20px]">
                  <path d="M152 160C174.1 160 192 177.9 192 200L192 248C192 270.1 174.1 288 152 288L104 288C81.9 288 64 270.1 64 248L64 200C64 177.9 81.9 160 104 160L152 160zM344 288L296 288C273.9 288 256 270.1 256 248L256 200C256 177.9 273.9 160 296 160L344 160C366.1 160 384 177.9 384 200L384 248C384 270.1 366.1 288 344 288zM536 288L488 288C465.9 288 448 270.1 448 248L448 200C448 177.9 465.9 160 488 160L536 160C558.1 160 576 177.9 576 200L576 248C576 270.1 558.1 288 536 288zM536 480L488 480C465.9 480 448 462.1 448 440L448 392C448 369.9 465.9 352 488 352L536 352C558.1 352 576 369.9 576 392L576 440C576 462.1 558.1 480 536 480zM344 352C366.1 352 384 369.9 384 392L384 440C384 462.1 366.1 480 344 480L296 480C273.9 480 256 462.1 256 440L256 392C256 369.9 273.9 352 296 352L344 352zM152 480L104 480C81.9 480 64 462.1 64 440L64 392C64 369.9 81.9 352 104 352L152 352C174.1 352 192 369.9 192 392L192 440C192 462.1 174.1 480 152 480z"/>
                </svg>
              ),
            },
            { label: "Lost Items", filter: "Lost", icon: (
              <svg className="w-[20px] h-[20px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"/>
              </svg>
            )},
            { label: "Found Items", filter: "Found", icon: (
              <svg className="w-[20px] h-[20px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM320 112C205.1 112 112 205.1 112 320C112 434.9 205.1 528 320 528C434.9 528 528 434.9 528 320C528 205.1 434.9 112 320 112zM390.7 233.9C398.5 223.2 413.5 220.8 424.2 228.6C434.9 236.4 437.3 251.4 429.5 262.1L307.4 430.1C303.3 435.8 296.9 439.4 289.9 439.9C282.9 440.4 276 437.9 271.1 433L215.2 377.1C205.8 367.7 205.8 352.5 215.2 343.2C224.6 333.9 239.8 333.8 249.1 343.2L285.1 379.2L390.7 234z"/>
              </svg>
            )},
            { label: "Users", filter: "Users", icon: (
              <svg className="w-[20px] h-[20px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M463 448.2C440.9 409.8 399.4 384 352 384L288 384C240.6 384 199.1 409.8 177 448.2C212.2 487.4 263.2 512 320 512C376.8 512 427.8 487.3 463 448.2zM64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320zM320 336C359.8 336 392 303.8 392 264C392 224.2 359.8 192 320 192C280.2 192 248 224.2 248 264C248 303.8 280.2 336 320 336z"/>
              </svg>
            )},
            { label: "Reports", filter: "Reports", icon: (
              <svg className="w-[20px] h-[20px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z"/>
              </svg>
            )},
            { label: "Claims", filter: "Claims", icon: (
               <svg className="w-[20px] h-[20px]" fill="#27B0F5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
               <path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L308 576C285.3 544.5 272 505.8 272 464C272 363.4 349.4 280.8 448 272.7L448 234.6C448 217.6 441.3 201.3 429.3 189.3L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM464 608C543.5 608 608 543.5 608 464C608 384.5 543.5 320 464 320C384.5 320 320 384.5 320 464C320 543.5 384.5 608 464 608zM464 508C475 508 484 517 484 528C484 539 475 548 464 548C453 548 444 539 444 528C444 517 453 508 464 508zM464 368C472.8 368 480 375.2 480 384L480 464C480 472.8 472.8 480 464 480C455.2 480 448 472.8 448 464L448 384C448 375.2 455.2 368 464 368z"/></svg>
            )},

          ].map((item) => (
            <div key={item.label} onClick={() => {
             setActiveFilter(item.filter);
             if (item.filter === "Claims") {
             setClaimFilter("all"); // reset when manually opening Claims
             }
             }}
             className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${activeFilter === item.filter ? "bg-primary/10 text-primary font-semibold" : "text-navy-blue hover:bg-slate-100"}`}>
              <div className="w-[50px] h-[50px] flex items-center justify-center">{item.icon}</div>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        <div className="p-[20px] border-t border-slate-100 border-[#000000]">
          <div className="flex items-center text-[#000000] gap-[15px] px-[15px] py-[10px] rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer">
            <svg  className="w-[20px] h[20px]" fill="#000000" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M341.8 72.6C329.5 61.2 310.5 61.2 298.3 72.6L74.3 280.6C64.7 289.6 61.5 303.5 66.3 315.7C71.1 327.9 82.8 336 96 336L112 336L112 512C112 547.3 140.7 576 176 576L464 576C499.3 576 528 547.3 528 512L528 336L544 336C557.2 336 569 327.9 573.8 315.7C578.6 303.5 575.4 289.5 565.8 280.6L341.8 72.6zM304 384L336 384C362.5 384 384 405.5 384 432L384 528L256 528L256 432C256 405.5 277.5 384 304 384z"/></svg>
            <span className="font-medium" onClick={() => navigate("/")}>Logout</span>
          </div>
        </div>
      </aside>
      {/* MAIN CONTENT */}
      <main className="ml-[290px] flex-1 py-[15px] px-[15px] lg:p-12 bg-[#EDEDED]">
        <header className="mb-[8px] gap-[1px] grid grid-cols-2">
          <div>
          <h2 className="text-[30px] font-bold text-[#000000] px-[20px]">ADMIN DASHBOARD</h2>
          <p className="text-slate-500 text-[#000000] mt-1 px-[20px]">
            Monitor activity and manage reports across the platform.
          </p>
          </div>
          
          {/* Notification Bell */}
          <div className="flex justify-end items-center px-[20px]">
          <div 
          className="relative cursor-pointer group transition-transform hover:scale-110"
          onClick={() => {
          setClaimsSeen(true);
          setActiveFilter("Claims");
          setClaimFilter("pending");
       }}
        >
        {/* The Bell Icon */}
        <svg 
        className={`w-[30px] h-[30px] transition-colors ${pendingClaimsCount > 0 && !claimsSeen ? "text-[#F2F527]-500 animate-pulse" : "text-slate-400"}`} 
        fill="#000000" 
        viewBox="0 0 20 20"
        >
        <path d="M10 2a6 6 0 0 0-6 6v3.586l-.707.707A1 1 0 0 0 4 14h12a1 1 0 0 0 .707-1.707L16 11.586V8a6 6 0 0 0-6-6zM10 18a2 2 0 0 0 2-2H8a2 2 0 0 0 2 2z"/>
        </svg>

        {/* The Red Badge - Only shows if there are unseen pending claims */}
        {pendingClaimsCount > 0 && !claimsSeen && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-[#000000] rounded-full w-[6px] h-[6px] flex items-center justify-center text-[10px] font-bold border-2 border-[#EDEDED] shadow-sm">
        {pendingClaimsCount}
        </span>
         )}
        </div>
        </div>
        </header>

        {/* STATS GRID */}
        <div className="grid grid-cols-4 md:grid-cols-3 xl:grid-cols-3 gap-[20px] mb-10 py-[20px] px-[20px]">
          {stats.map((stat, index) => (
            <div
              key={index}
              onClick={() => setActiveFilter(stat.filter)}
              className="bg-[#FFFFFF] text-[#000000] p-[20px] rounded-[12px] flex items-center justify-between cursor-pointer hover:shadow-md transition-all"
            >
              <div>
                <p className="text-sm text-gray-400 uppercase tracking-wider">{stat.title}</p>
                <h3 className="text-2xl text-white font-bold mt-1">{stat.value}</h3>
              </div>
              <div className="w-[50px] h-[50px] rounded-full bg-[#FFFFFF] flex items-center justify-center">
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* RECENT REPORTS TABLE */}
        {activeFilter !== "Claims" && 
         activeFilter !== "Users" && 
         activeFilter !== "Resolved" ? (
        <div className="bg-[#FFFFFF] rounded-[25px] shadow-sm border border-slate-100 overflow-hidden space-y-[15px]">
          <div className="px-[10px] py-[10px] border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-[#000000] text-lg">Recent Reports</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse py-[15px] px-[15px]">
              <thead>
                <tr className="bg-slate-50/50 text-center">
                  <th className="px-6 py-4 text-xs text-center text-[#000000] font-semibold text-slate-500 uppercase tracking-wider">Image</th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#000000] text-slate-500 uppercase tracking-wider">Item</th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#000000] text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#000000] text-slate-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#000000] text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#000000] text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 space-y-[15px] text-center">
                {reports
                  .filter(r => r.status !== "pending") // ✅ hard block
                  .filter((r) => activeFilter === "All" || r.status === activeFilter)
                  .map((report) => (
                    <tr key={report.id}>
                      <td className="px-6 py-4">
                        <img
                          alt="Item"
                          className="w-[50px] h-[50px] rounded-lg object-cover"
                          src={report.imageBase64 || "https://via.placeholder.com/40"}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#000000]">{report.itemName}</div>
                        
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-[15px] py-[10px] rounded-full text-xs font-bold ${
                          report.status === "Lost"
                          ? "bg-[#FF900F]/50 text-[#000000]"
                          : report.status === "Found"
                          ? "bg-[#5CB6FF]/50 text-[#000000]"
                          : report.status === "self_resolved"
                          ? "bg-[#42F527]/50 text-[#000000]"   // ✅ green for resolved
                          : "bg-gray-300 text-[#000000]"
                        }`}

                        >
                          {report.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#000000] text-slate-600">
                          {report.status === "Lost"
                          ? report.locationLost || "N/A"
                          : report.status === "Found"
                          ? report.locationFound || "N/A"
                          : report.status === "self_resolved"
                          ? report.locationLost || "N/A"   // ✅ use lost location
                          : "N/A"}
                         </td>


                      <td className="px-6 py-4 text-sm text-[#000000] text-slate-600">
                          {report.status === "Lost"
                          ? report.dateLost || "N/A"
                          : report.status === "Found"
                          ? report.dateFound || "N/A"
                          : report.status === "self_resolved"
                          ? report.resolvedAt?.toDate().toLocaleDateString() || "N/A"  // ✅ use resolved date
                          : "N/A"}
                      </td>


                      <td className="px-[15px] py-[10px] space-x-[15px]">

                  {/* DOWNLOAD BUTTON */}
                     <button
                     onClick={() => downloadReportPDF(report)}
                     className="text-green-500 hover:text-green-700 bg-[#FFFFFF]"
                     title="Download PDF"
                      >
                     <svg
                     className="w-[15px] h-[15px]" 
                     fill="#000000"
                     xmlns="http://www.w3.org/2000/svg" 
                     viewBox="0 0 640 640">
                     <path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM303 505C312.4 514.4 327.6 514.4 336.9 505L400.9 441C410.3 431.6 410.3 416.4 400.9 407.1C391.5 397.8 376.3 397.7 367 407.1L344 430.1L344 344C344 330.7 333.3 320 320 320C306.7 320 296 330.7 296 344L296 430.1L273 407.1C263.6 397.7 248.4 397.7 239.1 407.1C229.8 416.5 229.7 431.7 239.1 441L303.1 505z"/></svg>
                     </button>

                  {/* DELETE BUTTON */}
                     <button
                     onClick={() => handleDelete(report.id)}
                     className="text-slate-400 bg-[#FFFFFF] hover:text-red-500 transition-colors"
                     >
                     <svg className="w-[15px] h-[15px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                     <path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/>
                     </svg>
                     </button>
                  </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
        ) : activeFilter === "Claims" ? (
  <div className="bg-[#FFFFFF] rounded-[25px] shadow-sm border border-slate-100 overflow-hidden p-[10px]">
    <h3 className="font-bold text-lg mb-4 text-[#000000] px-[15px]">Claims</h3>

    <table className="w-full text-center text-[#000000]">
      <thead>
  <tr className="bg-slate-50/50 text-center">
    <th>Image</th>
    <th>Item</th>
    <th>Claimant Email</th>
    <th>Status</th>
    <th>Actions</th>
  </tr>
</thead>


      <tbody className="divide-y divide-slate-100 text-center text-[#000000]">
  {claims
  .filter(claim => claim.status !== "resolved") // 🚫 hide resolved
  .filter(claim =>
    claimFilter === "pending"
      ? claim.status === "pending"
      : true
  )
  .map((claim) => (
  <tr key={claim.id}>
      <td className="px-[20px] py-[15px]">
        <img
          alt="Item"
          className="w-[50px] h-[50px] rounded-lg object-cover"
          src={claim.imageBase64 || "https://via.placeholder.com/40"}
        />
      </td>
      <td className="px-[15px] py-[15px] text-[#000000]">{claim.itemName}</td>
      <td className="px-[10px] py-[10px] text-[#000000]">{users.find(u => u.email === claim.claimedBy)?.email || claim.claimedBy}</td>
      <td className="px-[12px] py-[8px]">
          <span
            className={`px-[12px] py-[10px] rounded-full text-xs font-bold ${
              claim.status === "approved"
              ? "bg-[#42F527]/50 text-[#000000]"
              : claim.status === "rejected"
              ? "bg-[#F70000]/50 text-[#000000]"
              : claim.status === "needs_info"
              ? "bg-[#27B0F5]/50 text-[#000000]"
              : "bg-[#F7C100]/50 text-[#000000]"

            }`}
          >
            {claim.status}
          </span>
           {claim.ticketUsed && (
           <span className="px-[20px] py-[10px] text-xs bg-gray-300 text-gray-700 rounded-full">
           Collected
           </span>
  )}
        </td>
      <td className="px-[15px] py-[10px] text-right space-x-[5px]">
  {/* 1. APPROVED STATUS */}
  {claim.status === "approved" && !claim.ticketUsed && (
    <button
      onClick={() => markAsCollected(claim)}
      className="px-[12px] py-[10px] bg-[#ffffff] text-[#000000] rounded"
      title="Mark as Collected"
    >
      <svg className="w-[20px] h-[20px]" fill="#0f5132" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
        <path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z" />
      </svg>
    </button>
  )}

  {/* 2. PENDING or NEEDS_INFO STATUS: Show Approve, Reject, and Request Info */}
  {(claim.status === "pending" || claim.status === "needs_info") && (
    <>
      <button onClick={() => approveClaim(claim)} className="px-[12px] py-[10px] text-[#000000] bg-[#ffffff] rounded">
        <svg className="w-[20px] h-[20px]" fill="#034419" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z" />
        </svg>
      </button>
      <button onClick={() => rejectClaim(claim)} className="px-[12px] py-[10px] bg-[#ffffff] text-red-800 rounded">
        <svg className="w-[20px] h-[20px]" fill="#F70000" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M320 112C434.9 112 528 205.1 528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112zM320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM231 231C221.6 240.4 221.6 255.6 231 264.9L286 319.9L231 374.9C221.6 384.3 221.6 399.5 231 408.8C240.4 418.1 255.6 418.2 264.9 408.8L319.9 353.8L374.9 408.8C384.3 418.2 399.5 418.2 408.8 408.8C418.1 399.4 418.2 384.2 408.8 374.9L353.8 319.9L408.8 264.9C418.2 255.5 418.2 240.3 408.8 231C399.4 221.7 384.2 221.6 374.9 231L319.9 286L264.9 231C255.5 221.6 240.3 221.6 231 231z" />
        </svg>
      </button>
      <button onClick={() => requestMoreInfo(claim)} className="px-[12px] py-[10px] bg-[#ffffff] rounded">
        <svg className="w-[20px] h-[20px]" fill="#F7C100" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z" />
        </svg>
      </button>
    </>
  )}

  {/* 3. INFO SUBMITTED: Show Approve, Reject + View Info button */}
  {claim.status === "info_submitted" && (
    <>
      <button onClick={() => approveClaim(claim)} className="px-[12px] py-[10px] text-[#000000] bg-[#ffffff] rounded">
        <svg className="w-[20px] h-[20px]" fill="#034419" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z" />
        </svg>
      </button>
      <button onClick={() => rejectClaim(claim)} className="px-[12px] py-[10px] bg-[#ffffff] text-red-800 rounded">
        <svg className="w-[20px] h-[20px]" fill="#F70000" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M320 112C434.9 112 528 205.1 528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112zM320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM231 231C221.6 240.4 221.6 255.6 231 264.9L286 319.9L231 374.9C221.6 384.3 221.6 399.5 231 408.8C240.4 418.1 255.6 418.2 264.9 408.8L319.9 353.8L374.9 408.8C384.3 418.2 399.5 418.2 408.8 408.8C418.1 399.4 418.2 384.2 408.8 374.9L353.8 319.9L408.8 264.9C418.2 255.5 418.2 240.3 408.8 231C399.4 221.7 384.2 221.6 374.9 231L319.9 286L264.9 231C255.5 221.6 240.3 221.6 231 231z" />
        </svg>
      </button>
      <button onClick={() => setSelectedClaim(claim)} className="px-[12px] py-[10px] bg-[#ffffff] text-white rounded">
        <svg className="w-[20px] h-[20px]" fill="#000000" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
          <path d="M272 112C272 85.5 293.5 64 320 64C346.5 64 368 85.5 368 112C368 138.5 346.5 160 320 160C293.5 160 272 138.5 272 112zM224 256C224 238.3 238.3 224 256 224L320 224C337.7 224 352 238.3 352 256L352 512L384 512C401.7 512 416 526.3 416 544C416 561.7 401.7 576 384 576L256 576C238.3 576 224 561.7 224 544C224 526.3 238.3 512 256 512L288 512L288 288L256 288C238.3 288 224 273.7 224 256z" />
        </svg>
      </button>
    </>
  )}
</td>

    </tr>
  ))}
</tbody>

    </table>
  </div>
) :activeFilter === "Users" && (
  <div className="bg-[#FFFFFF] rounded-[25px] shadow-sm border border-slate-100 overflow-hidden p-[15px]">
    <h3 className="font-bold text-lg mb-4 text-[#000000] px-[15px]">Users</h3>

    <table className="w-full text-center text-[#000000]">
      <thead>
        <tr className="bg-slate-50/50 text-center">
          <th>Email</th>
          <th>Registered On</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 text-center text-[#000000]">
        {users.map((user) => (
          <tr key={user.id}>
            <td className="px-6 py-4">{user.email}</td>
            <td className="px-6 py-4">{user.createdAt?.toDate().toLocaleDateString() || "N/A"}</td>
            <td className="px-6 py-4 text-right">
            <button
          onClick={() => handleDeleteUser(user.id)}
          className="px-3 py-1 bg-[#27B0F5]/40 hover:bg-red-600 text-white rounded transition-colors"
        >
          <svg 
          className="w-[20px] h-[20px]"
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 640 640">
          <path d="M232.7 69.9C237.1 56.8 249.3 48 263.1 48L377 48C390.8 48 403 56.8 407.4 69.9L416 96L512 96C529.7 96 544 110.3 544 128C544 145.7 529.7 160 512 160L128 160C110.3 160 96 145.7 96 128C96 110.3 110.3 96 128 96L224 96L232.7 69.9zM128 208L512 208L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 208zM216 272C202.7 272 192 282.7 192 296L192 488C192 501.3 202.7 512 216 512C229.3 512 240 501.3 240 488L240 296C240 282.7 229.3 272 216 272zM320 272C306.7 272 296 282.7 296 296L296 488C296 501.3 306.7 512 320 512C333.3 512 344 501.3 344 488L344 296C344 282.7 333.3 272 320 272zM424 272C410.7 272 400 282.7 400 296L400 488C400 501.3 410.7 512 424 512C437.3 512 448 501.3 448 488L448 296C448 282.7 437.3 272 424 272z"/></svg>
        </button>
      </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)} 
{activeFilter === "Resolved" && (
  <div className="bg-[#FFFFFF] rounded-[25px] shadow-sm border border-slate-100 overflow-hidden p-[15px]">
    <h3 className="font-bold text-lg mb-4 text-[#000000] px-[15px]">
      Resolved Cases
    </h3>

    <table className="w-full text-center text-[#000000]">
      <thead>
        <tr className="bg-slate-50/50">
          <th>Image</th>
          <th>Item</th>
          <th>Claimed By</th>
          <th>Location</th>
          <th>Date</th>
          <th>Approved On</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100">
        {allResolvedCases.map((item) => (
          <tr key={item.id}>
            <td className="px-[20px] py-[15px]">
              <img
                alt="Item"
                className="w-[50px] h-[50px] rounded-lg object-cover"
                src={item.imageBase64 || "https://via.placeholder.com/40"}
              />
            </td>

            <td className="px-[15px] py-[15px]">
              {item.itemName || "N/A"}
            </td>

            <td className="px-[15px] py-[15px]">
              {item.resolutionType === "self"
                ? "Owner (Self)"
                : item.claimedBy || "N/A"}
            </td>

            <td className="px-6 py-4 text-sm text-slate-600">
  {item.location || item.locationLost || item.locationFound || "N/A"}
</td>

            <td className="px-6 py-4 text-sm text-slate-600">
  {item.date || item.dateLost || item.dateFound || "N/A"}
</td>



            <td className="px-[15px] py-[15px]">
              {item.approvedAt?.toDate().toLocaleDateString() || "N/A"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

{selectedClaim && (
  <div className="fixed inset-[1px] backdrop-blur-[10px] bg-[#000000]/40 z-40 flex items-center justify-center px-[250px] py-[10px]">
    <div className="bg-[#000000]/50 p-[50px] rounded-[20px] w-[400px] relative space-y-[8px]">
       <button
        className="absolute top-[5px] left-[8px] text-red-500 rounded-full bg-transparent item-center "
      >
       <svg 
       onClick={() => setSelectedClaim(null)}
       className="w-[30px] h-[30px] item-center"
       fill="#FFFFFF"
       xmlns="http://www.w3.org/2000/svg" 
       viewBox="0 0 640 640">
       <path d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM231 231C240.4 221.6 255.6 221.6 264.9 231L319.9 286L374.9 231C384.3 221.6 399.5 221.6 408.8 231C418.1 240.4 418.2 255.6 408.8 264.9L353.8 319.9L408.8 374.9C418.2 384.3 418.2 399.5 408.8 408.8C399.4 418.1 384.2 418.2 374.9 408.8L319.9 353.8L264.9 408.8C255.5 418.2 240.3 418.2 231 408.8C221.7 399.4 221.6 384.2 231 374.9L286 319.9L231 264.9C221.6 255.5 221.6 240.3 231 231z"/></svg>
      </button>
<div className="space-y-[10px]">
      {/* Item name */}
      <h2 className="font-bold text-lg">
        {selectedClaim.itemName}
      </h2>

      {/* ORIGINAL proof image */}
      {selectedClaim.proofImageBase64 ? (
        <img
          src={selectedClaim.proofImageBase64}
          alt="Initial Proof"
          className="w-full h-auto rounded"
        />
      ) : (
        <p className="text-sm text-gray-500">
          No initial proof provided.
        </p>
      )}

      {/* ✅ ADDITIONAL DETAILS (FROM ProvideMoreInfo) */}
      <div>
        <h3 className="font-semibold text-sm text-gray-600 uppercase mb-1">
          Additional Information
        </h3>
        <p className="text-sm text-gray-800">
          {selectedClaim.additionalDetails || "No additional details submitted yet."}
        </p>
      </div>

      {/* ✅ ADDITIONAL IMAGE (FROM ProvideMoreInfo) */}
      <div>
        <h3 className="font-semibold text-sm text-gray-600 uppercase mb-1">
          Additional Image
        </h3>
        {selectedClaim.additionalImageBase64 ? (
          <img
            src={selectedClaim.additionalImageBase64}
            alt="Additional Evidence"
            className="w-[200px] h-[200px] rounded"
          />
        ) : (
          <p className="text-sm text-gray-500">
            No additional image uploaded.
          </p>
        )}
      </div>

      {/* Status */}
      <p className="text-xs text-gray-500">
        Status: <span className="font-medium">{selectedClaim.status}</span>
      </p>

     </div>
      

    </div>
  </div>
)}

      </main>
      {/* SUCCESS TOAST NOTIFICATION */}
{toast.show && (
  <div className="fixed bottom-[20px] left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-500">
    <div className="bg-[#000000]/50 text-[#ffffff] px-[30px] py-[20px] rounded-full shadow-2xl flex items-center gap-[15px] border border-slate-700 animate-bounce">
      <span className="font-medium">{toast.message}</span>
      <button onClick={() => setToast({ show: false })} className="text-gray-400 hover:text-[#ffffff]">
        ✕
      </button>
    </div>
  </div>
)}
    </div>
  );
};

export default AdminDashboard;
