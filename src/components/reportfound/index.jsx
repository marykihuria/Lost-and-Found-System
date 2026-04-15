import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, query, where, getDocs, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import { Link } from "react-router-dom";

function ReportFound() {
  const navigate = useNavigate();
  const userEmail = auth.currentUser?.email || "Unknown user";
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");

  const [formData, setFormData] = useState({
    itemName: "",
    description: "",
    locationFound: "",
    dateFound: "",
    imageBase64: "",
    reportedBy: auth.currentUser?.email, // 🔥 ADD THIS
    createdAt: serverTimestamp(),  
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files && files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, imageBase64: reader.result }));
      };
      reader.readAsDataURL(files[0]);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  const validTypes = ["image/png", "image/jpeg", "image/jpg"];

  // ❌ Invalid file type
  if (!validTypes.includes(file.type)) {
    setFileError("Only PNG, JPG, or JPEG images are allowed.");
    setFileName("");

    // Clear image from formData
    setFormData((prev) => ({ ...prev, imageBase64: "" }));
    return;
  }

  // ❌ File too large (5MB)
  if (file.size > 5 * 1024 * 1024) {
    setFileError("File size must be less than 5MB.");
    setFileName("");

    setFormData((prev) => ({ ...prev, imageBase64: "" }));
    return;
  }

  // ✅ Valid file
  setFileError("");
  setFileName(file.name);

  const reader = new FileReader();
  reader.onloadend = () => {
    setFormData((prev) => ({
      ...prev,
      imageBase64: reader.result,
    }));
  };
  reader.readAsDataURL(file);
};

  // Check if user already reported this item as Lost
  const hasUserReportedItemAsLost = async (itemName) => {
    const reportsRef = collection(db, "reports");
    const q = query(
      reportsRef,
      where("reporterEmail", "==", userEmail),
      where("status", "==", "Lost"),
      where("itemName", "==", itemName)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const alreadyLost = await hasUserReportedItemAsLost(formData.itemName);
    if (alreadyLost) {
      alert("You have already reported this item as Lost. You cannot report it as Found.");
      return;
    }

    // 1️⃣ Save the found item first
    const foundRef = await addDoc(collection(db, "reports"), {
      ...formData,
      status: "Found",
      reporterEmail: userEmail,
      createdAt: serverTimestamp(),
    });

    // 2️⃣ Query all active lost items
    const q = query(collection(db, "reports"), where("status", "==", "Lost"));
    const snapshot = await getDocs(q);

    // 3️⃣ Compare found item to lost items
    snapshot.forEach(async (lostDoc) => {
      const lostItem = lostDoc.data();

      // Simple match: name OR description includes the other
      const nameMatch = lostItem.itemName.toLowerCase().includes(formData.itemName.toLowerCase());
      const descMatch = lostItem.description.toLowerCase().includes(formData.description.toLowerCase());

      if (nameMatch || descMatch) {
        // 4️⃣ Notify the owner of the lost item
        await addDoc(collection(db, "claims"), {
          lostItemId: lostDoc.id,
          foundItemId: foundRef.id,
          itemName: lostItem.itemName,
          claimedBy: lostItem.reporterEmail, // user who lost the item
          status: "pending",
          createdAt: serverTimestamp(),
        });
      }
    });

    alert("Found item reported successfully!");
    navigate("/home");
  } catch (error) {
    console.error(error);
    alert("Error saving found item.");
  }
};

  return (
    <div className="min-h-screen w-full bg-[#F5F5F5] font-display text-[#111418] selection:bg-primary/10">
      <div className="relative flex flex-col min-h-screen w-full overflow-x-hidden ">
        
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

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center py-[32px] px-[12px] bg-white">
          <div className="w-full max-w-[650px]">
            {/* Form Card */}
            <div className="bg-white rounded-[32px] bg-[#FFFFFF] shadow-[30px]  overflow-hidden">
              <div className="p-[25px] md:p-12">
                <div className="mb-10">
                  <h1 className="text-3xl text-center font-black text-[#111418] mb-3">Report a Found Item</h1>
                  <p className="text-gray-500 text-center text-lg">Provide details about the item you've lost to help our community find it.</p>
                </div>

                <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
                  {/* Item Name */}
                  <div className="flex flex-col gap-[5px]">
                    <label className="text-sm font-bold text-[#111418] uppercase tracking-wider" htmlFor="item_name">Item Name</label>
                    <input 
                      className="w-full px-[1px] py-[15px] text-[#111418] rounded-[15px] text-[15px] border-gray bg-[#FFFFFF] focus:bg-white focus:border-primary h-14 px-5 transition-all outline-none" 
                      id="item_name" 
                      name="itemName"
                      value={formData.itemName}
                      onChange={handleChange}
                      placeholder="e.g. Silver iPhone 13, Black Leather Wallet" 
                      type="text" 
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-[5px]">
                    <label className="text-sm font-bold text-[#111418] uppercase tracking-wider" htmlFor="description">Description</label>
                    <textarea 
                      className="w-full px-[1px] py-[15px] text-[#111418] rounded-[15px] text-[15x] border-gray-20 bg-[#FFFFFF] focus:bg-white focus:border-primary p-5 transition-all outline-none" 
                      id="description" 
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe unique features, brand, color, or any specific details..." 
                      rows="4"
                      required
                    ></textarea>
                  </div>

                  {/* Location & Date Grid */}
                  <div className="grid grid-cols md:grid-cols-2 gap-[15px]">
                    <div className="flex flex-col gap-[5px]">
                      <label className="text-sm font-bold text-[#111418] uppercase tracking-wider" htmlFor="location">Location Found</label>
                      <div className="relative">
                        <input 
                        className="w-full px-[1px] py-[15px] text-[#111418] rounded-[15px] text-[15px] border-gray-20 bg-[#FFFFFF] focus:bg-white focus:border-primary  h-14 pl-12 pr-5 transition-all outline-none" 
                          id="location" 
                          name="locationFound"
                           value={formData.locationFound}
                           onChange={handleChange}
                          placeholder="Library" 
                          type="text" 
                          required
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-[5px]">
                      <label className="text-sm font-bold text-[#111418] uppercase tracking-wider" htmlFor="date_found">Date Found</label>
                      <input 
                        className="w-full pl-5 pr-2 py-[15px] text-[#111418] rounded-[15px] text-[15px] border-gray-20 bg-[#E0E0E0] focus:bg-white focus:border-primary h-14 px-5 transition-all outline-none" 
                        id="date_found" 
                        value={formData.dateFound}
                        onChange={handleChange}
                        name="dateFound"
                        type="date" 
                        required
                      />
                    </div>
                  </div>

                  {/* Upload Section */}
                  <div className="flex flex-col gap-[5px]">
                    <label className="text-sm font-bold text-[#111418] uppercase tracking-wider">Upload Images</label>
                    <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-gray-100 rounded-[15px] cursor-pointer bg-gray-50/50 hover:bg-blue-50/30 hover:border-primary/30 transition-all">
                      <div className="flex flex-col items-center justify-center pt-[1px] pb-[1px]">
                        <div className="w-[25px] h-[25px]">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M176 544C96.5 544 32 479.5 32 400C32 336.6 73 282.8 129.9 263.5C128.6 255.8 128 248 128 240C128 160.5 192.5 96 272 96C327.4 96 375.5 127.3 399.6 173.1C413.8 164.8 430.4 160 448 160C501 160 544 203 544 256C544 271.7 540.2 286.6 533.5 299.7C577.5 320 608 364.4 608 416C608 486.7 550.7 544 480 544L176 544zM337 255C327.6 245.6 312.4 245.6 303.1 255L231.1 327C221.7 336.4 221.7 351.6 231.1 360.9C240.5 370.2 255.7 370.3 265 360.9L296 329.9L296 432C296 445.3 306.7 456 320 456C333.3 456 344 445.3 344 432L344 329.9L375 360.9C384.4 370.3 399.6 370.3 408.9 360.9C418.2 351.5 418.3 336.3 408.9 327L336.9 255z"/></svg>
                        </div>
                        <p className="text-sm text-[#111418] font-bold">Click to upload photos</p>
                        <p className="text-xs text-gray-400 mt-2">PNG, JPG or JPEG (Max 5MB)</p>
                      </div>
                      <input 
                       className="hidden" 
                       type="file" 
                       accept="image/png, image/jpeg" 
                       onChange={handleImageUpload} 
                       />
                    </label>
                    {fileName && (
                    <p className="text-sm text-green-600 mt-2">
                    Uploaded: {fileName}
                    </p>
                    )}
                    {/* ✅ ERROR MESSAGE (also here) */}
                    {fileError && (
                    <p className="text-sm text-red-500 mt-2">
                    {fileError}
                    </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button 
                    className="mt-[10px] flex w-full items-center justify-center rounded-2xl h-16 bg-[#27B0F5] text-white text-lg font-bold hover:bg-primary/90 transition-all shadow-xl active:scale-[0.98]" 
                    type="submit"
                  >
                    <span>Submit Report</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white  mt-auto">
          <div className="max-w-[1280px] mx-auto px-[12px] md:px-12 py-[24px] flex flex-col-7 md:flex-row justify-between items-center gap-[30px]">
            <div className="flex items-center gap-[10px] text-primary">
              <div className="w-[30px] h-[30px]">
              <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
              </svg>
            </div>
              <span className="font-black text-[#111418]">Seek & Sought</span>
            </div>
            <div className="flex gap-[20px] text-gray-500 text-sm font-medium">
              <Link className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link className="hover:text-primary transition-colors">Contact Us</Link>
            </div>
            <div className="flex gap-[20px] text-gray-400">
                <div className="w-[40px] h-[40px]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M511.6 239C480 164.4 406.1 112 320 112C297.9 112 276.6 115.5 256.6 121.8C256.2 123.8 256 125.9 256 128L256 201.4C256 213.9 266.1 224 278.6 224C284.6 224 290.4 221.6 294.6 217.4L310.6 201.4C316.6 195.4 324.7 192 333.2 192L338.7 192C367.2 192 381.5 226.5 361.3 246.6C355.3 252.6 347.2 256 338.7 256L277.2 256C268.7 256 260.6 259.4 254.6 265.4L233.3 286.7C227.3 292.7 223.9 300.8 223.9 309.3L223.9 352C223.9 369.7 238.2 384 255.9 384L287.9 384C305.6 384 319.9 398.3 319.9 416L319.9 448C319.9 465.7 334.2 480 351.9 480L354.6 480C363.1 480 371.2 476.6 377.2 470.6L406.5 441.3C412.5 435.3 415.9 427.2 415.9 418.7L415.9 400C415.9 391.2 423.1 384 431.9 384C440.7 384 447.9 376.8 447.9 368L447.9 333.3C447.9 324.8 444.5 316.7 438.5 310.7L422.5 294.7C418.3 290.5 415.9 284.7 415.9 278.7C415.9 266.2 426 256.1 438.5 256.1L483.5 256.1C495.9 256.1 506.2 249 511.5 239.1zM64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320z"/>
                </svg>
                </div>
                <div className="w-[40px] h-[40px]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M448 256C501 256 544 213 544 160C544 107 501 64 448 64C395 64 352 107 352 160C352 165.4 352.5 170.8 353.3 176L223.6 248.1C206.7 233.1 184.4 224 160 224C107 224 64 267 64 320C64 373 107 416 160 416C184.4 416 206.6 406.9 223.6 391.9L353.3 464C352.4 469.2 352 474.5 352 480C352 533 395 576 448 576C501 576 544 533 544 480C544 427 501 384 448 384C423.6 384 401.4 393.1 384.4 408.1L254.7 336C255.6 330.8 256 325.5 256 320C256 314.5 255.5 309.2 254.7 304L384.4 231.9C401.3 246.9 423.6 256 448 256z"/></svg>
                </div>
                <div className="w-[40px] h-[40px]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M320 128C214 128 128 214 128 320C128 426 214 512 320 512C337.7 512 352 526.3 352 544C352 561.7 337.7 576 320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320L576 352C576 405 533 448 480 448C450.7 448 424.4 434.8 406.8 414.1C384 435.1 353.5 448 320 448C249.3 448 192 390.7 192 320C192 249.3 249.3 192 320 192C347.9 192 373.7 200.9 394.7 216.1C400.4 211.1 407.8 208 416 208C433.7 208 448 222.3 448 240L448 352C448 369.7 462.3 384 480 384C497.7 384 512 369.7 512 352L512 320C512 214 426 128 320 128zM384 320C384 284.7 355.3 256 320 256C284.7 256 256 284.7 256 320C256 355.3 284.7 384 320 384C355.3 384 384 355.3 384 320z"/></svg>
                </div>
              </div>
          </div>
          <div className="pb-8 text-center">
            <p className="text-gray-400 text-xs">© 2026 Seek & Sought. Reconnecting memories, one item at a time.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default ReportFound;
