import { Link, useNavigate } from "react-router-dom";


const SeekAndSought = () => {
    const navigate = useNavigate();

  const handleNavigate = (path) => {
    navigate(path);
  };
  return (
    <div className="min-h-screen w-full bg-white font-display text-[#111418] selection:bg-primary/10 transition-colors duration-300">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between px-[6px] py-[4px] md:px-12 bg-white sticky top-0 z-50">
          <div className="flex items-center gap-[15px] text-primary">
            <div className="w-[30px] h-[30px]">
              <svg fill="#27B0F5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
              </svg>
            </div>
            <h2 className="text-[#111418] text-[30px] font-bold tracking-tight">Seek & Sought</h2>
          </div>
          <div className="flex items-center gap-[30px] md:gap-[20px]">
            <button onClick={() => handleNavigate("/Admin")}
             className="px-[12px] py-[10px] md:block text-[#000000] bg-[#ffffff] text-sm font-semibold hover:text-primary transition-colors" href="#">Admin</button>
            <button onClick={() => handleNavigate("/login")}
            className="px-[12px] py-[10px] border border-[#dbe0e6] text-[#000000] bg-[#ffffff] rounded-lg text-sm font-bold hover:bg-gray-50 transition-all">
              Login
            </button>
            <button onClick={() => handleNavigate("/Signup")}
            className="px-[12px] py-[10px] bg-[#27C5F5] text-white rounded-lg text-sm font-bold hover:bg-primary/90 shadow-md transition-all">
              Sign Up
            </button>
          </div>
        </header>

        <main className="flex-1 bg-[#EDEDED]">
          <div className="max-w-[1280px] mx-auto px-[12px] md:px-[24px]">
            
            {/* Hero Section */}
            <section className="flex flex-col-2 lg:flex-row items-center gap-[20px] py-[20px] md:py-[48px]">
              <div className="flex flex-col gap-[8px] lg:w-1/2">
                <h1 className="text-[#111418] text-[70px] md:text-7xl font-bold leading-[1.1] tracking-tight">
                  Reconnecting what’s lost with <span className="text-[#27B0F5]">where it belongs.</span>
                </h1>
                <p className="text-[#4b5563] text-lg md:text-xl leading-relaxed max-w-[560px]">
                  The most trusted community-driven platform for finding lost items and returning found belongings. Join thousands of helpful neighbors today.
                </p>
                <div className="flex flex-wrap gap-[8px] pt-2">
                  <button onClick={() => handleNavigate("/Login")}
                  className="px-[16px] py-[8px] bg-[#27B0F5] text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all active:scale-95">
                    Report an Item
                  </button>
                  <button onClick={() => handleNavigate("/Login")}
                  className="px-[16px] py-[8px] bg-[#fdf2e9] text-[#f97316] rounded-xl font-bold text-lg hover:bg-[#fbe5d3] transition-all">
                    Browse All Items
                  </button>
                </div>
              </div>
              <div className="w-[750px] lg:w-1/2 aspect-[4/3] rounded-[20px] overflow-hidden shadow-2xl">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCpCVOqxcmZ1maRLN7B4IrbVOfrdlg0t6A7nQh8jnGaSnKUAcI9_xBjVWbfXRgWIt4RjIwMgnUeuusUFPLbwfvgz3_HKyJqoTW_fJu9trly4juV8It5LsFt7-C0Smg99CkdfpuZIagzsBM_UPCc11xvtF_JyLfKml3KYXGbYRC8x0HL0n1L8FD5LqfZhrDjscGz4fls1lowxXP-w9sidIL4ja2NExahGsHJOqhnjK9YJJt_YOwBnE3ZzxDpRlmiVQuwlXFAD0SH4hk"

                  alt="Finding lost items illustration" 
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            {/* How it Works Section */}
            <section className="py-20">
              <div className="text-center mb-16">
                <h2 className="text-[#111418] text-[50px] font-bold mb-6">How it Works</h2>
                <p className="text-[#6b7280] text-[20px] max-w-[600px] mx-auto text-center">
                  Our simple three-step process is designed to bring peace of mind and help you recover your valued belongings quickly.
                </p>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-3 gap-[30px]">
                {/* Step Card 1 */}
                <div className="relative w-[350px] bg-[#E3E1E1] p-[20px] rounded-[32px] shadow-sm hover:shadow-[30px] transition-all group">
                  <div className="w-[50px] h-[50px] bg-[#27C5F5]/50 text-primary rounded-[15px] flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                    <svg 
                    className="w-[30px] h-[30px]"
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 640 640">
                    <path d="M535.6 85.7C513.7 63.8 478.3 63.8 456.4 85.7L432 110.1L529.9 208L554.3 183.6C576.2 161.7 576.2 126.3 554.3 104.4L535.6 85.7zM236.4 305.7C230.3 311.8 225.6 319.3 222.9 327.6L193.3 416.4C190.4 425 192.7 434.5 199.1 441C205.5 447.5 215 449.7 223.7 446.8L312.5 417.2C320.7 414.5 328.2 409.8 334.4 403.7L496 241.9L398.1 144L236.4 305.7zM160 128C107 128 64 171 64 224L64 480C64 533 107 576 160 576L416 576C469 576 512 533 512 480L512 384C512 366.3 497.7 352 480 352C462.3 352 448 366.3 448 384L448 480C448 497.7 433.7 512 416 512L160 512C142.3 512 128 497.7 128 480L128 224C128 206.3 142.3 192 160 192L256 192C273.7 192 288 177.7 288 160C288 142.3 273.7 128 256 128L160 128z"/></svg>
                  </div>
                  <h3 className="text-[30px] font-bold mb-3 text-center">Report</h3>
                  <p className="text-gray-500 leading-relaxed text-center">
                    Found something or lost something? Create a detailed report in seconds with photos and descriptions.
                  </p>
                </div>
                {/* Step Card 2 */}
                <div className=" relative w-[350px] bg-[#E3E1E1] p-[20px] rounded-[32px] shadow-sm hover:shadow-[20px] transition-all group item-center">
                  <div className="w-[50px] h-[50px] bg-[#27C5F5]/50 text-primary rounded-[15px] flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                    <svg 
                    className="w-[30px] h-[30px]"
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 640 640">
                    <path d="M128 192C110.3 192 96 206.3 96 224C96 241.7 110.3 256 128 256L512 256C529.7 256 544 241.7 544 224C544 206.3 529.7 192 512 192L128 192zM128 384C110.3 384 96 398.3 96 416C96 433.7 110.3 448 128 448L512 448C529.7 448 544 433.7 544 416C544 398.3 529.7 384 512 384L128 384z"/></svg>
                  </div>
                  <h3 className="text-[30px] font-bold mb-3 text-center">Match</h3>
                  <p className="text-gray-500 leading-relaxed text-center">
                    Our smart matching engine continuously scans reports and notifies you when a potential match is identified.
                  </p>
                </div>
                {/* Step Card 3 */}
                <div className="relative w-[350px] bg-[#E3E1E1] p-[20px] rounded-[32px] shadow-sm hover:shadow-[40px] transition-all group">
                  <div className="w-[50px] h-[50px] bg-[#27C5F5]/50 text-primary rounded-[15px] flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                    <svg 
                    className="w-[30px] h-[30px]"
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 640 640">
                    <path d="M300.9 149.2L184.3 278.8C179.7 283.9 179.9 291.8 184.8 296.7C215.3 327.2 264.8 327.2 295.3 296.7L327.1 264.9C331.3 260.7 336.6 258.4 342 258C348.8 257.4 355.8 259.7 361 264.9L537.6 440L608 384L608 96L496 160L472.2 144.1C456.4 133.6 437.9 128 418.9 128L348.5 128C347.4 128 346.2 128 345.1 128.1C328.2 129 312.3 136.6 300.9 149.2zM148.6 246.7L255.4 128L215.8 128C190.3 128 165.9 138.1 147.9 156.1L144 160L32 96L32 384L188.4 514.3C211.4 533.5 240.4 544 270.3 544L286 544L279 537C269.6 527.6 269.6 512.4 279 503.1C288.4 493.8 303.6 493.7 312.9 503.1L353.9 544.1L362.9 544.1C382 544.1 400.7 539.8 417.7 531.8L391 505C381.6 495.6 381.6 480.4 391 471.1C400.4 461.8 415.6 461.7 424.9 471.1L456.9 503.1L474.4 485.6C483.3 476.7 485.9 463.8 482 452.5L344.1 315.7L329.2 330.6C279.9 379.9 200.1 379.9 150.8 330.6C127.8 307.6 126.9 270.7 148.6 246.6z"/></svg>
                  </div>
                  <h3 className="text-[30px] font-bold mb-3 text-center">Recover</h3>
                  <p className="text-gray-500 leading-relaxed text-center">
                    Securely coordinate with the finder or owner through our encrypted platform to safely retrieve your item.
                  </p>
                </div>
              </div>
            </section>

            {/* CTA Section */}
            <section className="py-[80px] md:py-[48px]">
              <div className="bg-[#27B0F5] to-primary  rounded-[40px] px-[30px] py-[30px] text-center text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10">
                  <h2 className="text-[50px] md:text-6xl font-bold mb-6">Ready to find what you've lost?</h2>
                  <p className="text-white/90 text-[20px] md:text-xl mb-10 max-w-[650px] mx-auto">
                    Join over 50,000 active users in our global network. Every item deserves to find its way back home.
                  </p>
                  <button onClick={() => handleNavigate("/Signup")}
                  className="bg-[#FFFFFF] text-[#27B0F5] px-10 py-4 rounded-xl font-bold text-lg hover:bg-gray-50 transition-all shadow-lg active:scale-95">
                    Get Started Now
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        {/* Footer */}
        <footer className=" mt-[48px] bg-white">
          <div className="max-w-[1280px] mx-auto px-[30px] md:px-[30px] py-[30px]">
            <div className="flex flex-col-7 md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-[10px] text-primary opacity-90 text-center text-center">
                <div className="w-[20px] h-[20px]">
                  <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
                  </svg>
                </div>
                <span className="font-bold text-[#111418]">Seek & Sought</span>
              </div>
              <div className="flex gap-[50px] text-gray-500 text-sm font-medium">
                <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-primary transition-colors">Contact Us</a>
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
            <div className="mt-[20px] pt-[20px] border-t border-gray-50 text-center text-gray-400 text-sm">
              © 2024 Seek & Sought. Reconnecting memories, one item at a time.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default SeekAndSought;