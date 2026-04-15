import { BrowserRouter, Routes, Route } from "react-router-dom";

// AUTH PAGES
import First from "./components/first"
import Login from "./components/auth/login";
import Signup from "./components/auth/signup";
import AdminPage from "./components/auth/admin";

// MAIN FEATURES
import Home from "./components/home";
import ReportLost from "./components/reportlost";
import ReportFound from "./components/reportfound";
import BrowseFound from "./components/browsefound";
import AdminDashboard from "./components/admindashboard";
import ProvideMoreInfo from "./components/providemoreinfo";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<First />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/home" element={<Home />} />

        <Route path="/report-lost" element={<ReportLost />} />
        <Route path="/report-found" element={<ReportFound />} />
        <Route path="/browse-found" element={<BrowseFound />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/provide-info/:claimId" element={<ProvideMoreInfo />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
