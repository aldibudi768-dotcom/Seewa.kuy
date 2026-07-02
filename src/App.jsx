import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import MainLayout from "./components/layout/MainLayout";
import Login from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import RentalForm from "./components/rental/RentalForm";
import BarcodeScanner from "./components/return/BarcodeScanner";
import CustomerList from "./components/customer/CustomerList";
import ProductList from "./components/product/ProductList";
import BranchList from "./components/branch/BranchList";
import UserList from "./components/user/UserList";
import RentalHistory from "./components/rental/RentalHistory";
import Reports from "./components/reports/Reports";
import InvoicePage from "./components/invoice/InvoicePage";
import BackupPage from "./components/backup/BackupPage";
import Settings from "./components/settings/Settings";

const AppRoutes = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductList />} />
        <Route path="customers" element={<CustomerList />} />
        <Route path="rentals" element={<RentalForm />} />
        <Route path="returns" element={<BarcodeScanner />} />
        <Route path="reports" element={<Reports />} />
        <Route path="branches" element={<BranchList />} />
        <Route path="users" element={<UserList />} />
        <Route path="history" element={<RentalHistory />} />
        <Route path="invoice/:id" element={<InvoicePage />} />
        <Route path="backup" element={<BackupPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<AppRoutes />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;