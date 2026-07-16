import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  Plus,
  Trash2,
  Receipt,
  User,
  Shield,
  Package,
  Calendar,
  Clock,
  Users,
  Building,
  CheckCircle,
  AlertCircle,
  X,
  Loader2,
  Search,
} from "lucide-react";

const STATIC_BRANCHES = [
  {
    id: 1,
    nama_cabang: "Cabang Pusat Jakarta",
    alamat: "Jl. Sudirman No. 1, Jakarta",
  },
  {
    id: 2,
    nama_cabang: "Cabang Bandung",
    alamat: "Jl. Asia Afrika No. 2, Bandung",
  },
];

const RentalForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState(STATIC_BRANCHES);
  const [selectedBranch, setSelectedBranch] = useState(null);

  // 🔥 State untuk Customer Search
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSuggestions, setCustomerSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const [rentalItems, setRentalItems] = useState([
    { product_id: "", qty: 1, harga: 0 },
  ]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [guarantees, setGuarantees] = useState([
    { jenis_jaminan: "KTP", nomor: "" },
  ]);
  const [error, setError] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State Alert
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertType, setAlertType] = useState("success");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertInvoice, setAlertInvoice] = useState("");
  const [alertBarcode, setAlertBarcode] = useState("");

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(angka || 0);
  };

  // Fetch products & branches
  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises = [api.get("/products")];
        if (user?.role === "super_admin") {
          try {
            const branchRes = await api.get("/branches");
            if (branchRes.data.data && branchRes.data.data.length > 0) {
              setBranches(branchRes.data.data);
            }
          } catch (err) {
            console.warn(
              "Gagal mengambil cabang dari API, menggunakan data statis",
              err,
            );
          }
        }
        const results = await Promise.all(promises);
        setProducts(results[0].data.data);
      } catch (err) {
        console.error(err);
        setError("Gagal mengambil data. Pastikan backend berjalan.");
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, [user]);

  // 🔥 Fungsi Search Customer
  const handleCustomerSearch = async (keyword) => {
    setCustomerSearch(keyword);
    setSelectedCustomer(null);

    if (keyword.length < 2) {
      setCustomerSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    try {
      const res = await api.get(`/customers?search=${keyword}`);
      setCustomerSuggestions(res.data.data || []);
      setShowSuggestions(true);
    } catch (err) {
      console.error("Error searching customer:", err);
      setCustomerSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.nama);
    setShowSuggestions(false);
  };

  // 🔥 FUNGSI CALCULATE TOTAL YANG SUDAH DIPERBAIKI
  const calculateTotal = () => {
    let subtotal = 0;

    // Hitung durasi sewa (jumlah hari)
    let durasi = 0;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = end.getTime() - start.getTime();
      durasi = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (durasi < 1) durasi = 1; // minimal 1 hari
    }

    rentalItems.forEach((item) => {
      const product = products.find((p) => p.id === parseInt(item.product_id));
      if (product) {
        // ✅ Total = harga_sewa × qty × durasi
        subtotal += product.harga_sewa * item.qty * durasi;
      }
    });
    return subtotal;
  };

  const handleAddItem = () => {
    setRentalItems([...rentalItems, { product_id: "", qty: 1, harga: 0 }]);
  };
  const handleRemoveItem = (index) => {
    if (rentalItems.length === 1) return;
    const newItems = [...rentalItems];
    newItems.splice(index, 1);
    setRentalItems(newItems);
  };
  const handleItemChange = (index, field, value) => {
    const newItems = [...rentalItems];
    newItems[index][field] = value;
    if (field === "product_id") {
      const product = products.find((p) => p.id === parseInt(value));
      newItems[index].harga = product ? product.harga_sewa : 0;
    }
    setRentalItems(newItems);
  };

  const handleAddGuarantee = () => {
    setGuarantees([...guarantees, { jenis_jaminan: "Lainnya", nomor: "" }]);
  };
  const handleGuaranteeChange = (index, field, value) => {
    const newGuarantees = [...guarantees];
    newGuarantees[index][field] = value;
    setGuarantees(newGuarantees);
  };

  const showAlert = (type, title, message, invoice = "", barcode = "") => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertInvoice(invoice);
    setAlertBarcode(barcode);
    setAlertOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCustomer) {
      showAlert(
        "error",
        "Pilih Customer",
        "Silakan cari dan pilih customer terlebih dahulu.",
      );
      return;
    }
    if (selectedCustomer.blacklist) {
      showAlert(
        "error",
        "Customer Blacklist",
        "Customer ini tidak bisa melakukan transaksi sewa.",
      );
      return;
    }
    if (rentalItems.some((item) => !item.product_id)) {
      showAlert(
        "error",
        "Lengkapi Item Sewa",
        "Pastikan semua item sewa sudah dipilih produknya.",
      );
      return;
    }
    if (!startDate || !endDate) {
      showAlert(
        "error",
        "Tentukan Durasi Sewa",
        "Silakan tentukan tanggal sewa dan tanggal kembali.",
      );
      return;
    }

    let branchId = user.branch_id;
    if (user?.role === "super_admin") {
      if (!selectedBranch) {
        showAlert(
          "error",
          "Pilih Cabang",
          "Silakan pilih cabang terlebih dahulu.",
        );
        return;
      }
      branchId = selectedBranch;
    }
    if (!branchId) {
      showAlert(
        "error",
        "Branch ID Tidak Valid",
        "Silakan hubungi administrator.",
      );
      return;
    }

    const payload = {
      customer_id: selectedCustomer.id,
      branch_id: branchId,
      tanggal_sewa: startDate,
      tanggal_kembali: endDate,
      items: rentalItems.map(({ product_id, qty }) => ({ product_id, qty })),
      jaminan: guarantees,
    };

    setIsSubmitting(true);
    try {
      const response = await api.post("/rentals", payload);
      // eslint-disable-next-line no-unused-vars
      const rentalId = response.data.data.id;
      const invoice = response.data.data.invoice;
      const barcode = response.data.data.barcode;

      showAlert(
        "success",
        "✅ Transaksi Berhasil!",
        "Transaksi penyewaan telah berhasil disimpan.",
        invoice,
        barcode,
      );

      setSelectedCustomer(null);
      setCustomerSearch("");
      setRentalItems([{ product_id: "", qty: 1, harga: 0 }]);
      setStartDate("");
      setEndDate("");
      setGuarantees([{ jenis_jaminan: "KTP", nomor: "" }]);
      if (user?.role === "super_admin") setSelectedBranch(null);
    } catch (err) {
      showAlert(
        "error",
        "❌ Gagal Menyimpan",
        err.response?.data?.message ||
          "Terjadi kesalahan saat menyimpan transaksi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAlertClose = () => {
    setAlertOpen(false);
    if (alertType === "success" && alertInvoice) {
      navigate(`/invoice/${alertInvoice}`);
    }
  };

  if (loadingData)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    );

  return (
    <div className="space-y-8">
      {/* Alert Dialog */}
      <Dialog open={alertOpen} onOpenChange={setAlertOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border-0 shadow-2xl overflow-hidden">
          <div
            className={`h-2 w-full ${
              alertType === "success"
                ? "bg-gradient-to-r from-green-500 to-emerald-500"
                : alertType === "error"
                  ? "bg-gradient-to-r from-red-500 to-rose-500"
                  : "bg-gradient-to-r from-blue-500 to-indigo-500"
            }`}
          />

          <DialogHeader className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${
                  alertType === "success"
                    ? "bg-green-100"
                    : alertType === "error"
                      ? "bg-red-100"
                      : "bg-blue-100"
                }`}
              >
                {alertType === "success" ? (
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full border-4 border-green-300 animate-ping opacity-75"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-green-400 animate-pulse"></div>
                    <CheckCircle className="h-12 w-12 text-green-600 relative z-10 animate-bounce-in" />
                  </div>
                ) : alertType === "error" ? (
                  <AlertCircle className="h-12 w-12 text-red-600 animate-shake" />
                ) : (
                  <AlertCircle className="h-12 w-12 text-blue-600" />
                )}
              </div>

              <DialogTitle
                className={`text-2xl font-bold ${
                  alertType === "success"
                    ? "text-green-700"
                    : alertType === "error"
                      ? "text-red-700"
                      : "text-blue-700"
                }`}
              >
                {alertTitle}
              </DialogTitle>
              <DialogDescription className="text-gray-600 mt-2 text-sm max-w-sm">
                {alertMessage}
              </DialogDescription>
            </div>
          </DialogHeader>

          {alertType === "success" && alertInvoice && (
            <div className="mx-6 p-4 bg-green-50/80 rounded-xl border border-green-100/60 animate-fade-in">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Invoice</p>
                  <p className="font-semibold text-gray-800 font-mono">
                    {alertInvoice}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Barcode</p>
                  <p className="font-semibold text-gray-800 font-mono text-xs truncate">
                    {alertBarcode}
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="px-6 pb-6 pt-2">
            {alertType === "success" ? (
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button
                  onClick={handleAlertClose}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-600/25 rounded-xl h-11"
                >
                  <Receipt className="h-4 w-4 mr-2" /> Lihat Nota
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setAlertOpen(false)}
                  className="flex-1 border-gray-300 hover:bg-gray-50 rounded-xl h-11"
                >
                  Tutup
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => setAlertOpen(false)}
                className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 rounded-xl h-11"
              >
                Tutup
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Transaksi Penyewaan
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Lengkapi data customer, pilih barang, dan tentukan durasi sewa
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 flex-shrink-0 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
          <Clock className="h-4 w-4" />
          <span className="hidden sm:inline">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          <span className="sm:hidden">
            {new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Kolom 1: Customer & Jaminan */}
        <Card className="lg:col-span-1 shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white via-blue-50/20 to-white rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-blue-600" />
          <CardHeader className="border-b border-gray-100/80 pb-4 pt-5 px-6">
            <CardTitle className="flex items-center gap-3 text-lg font-semibold text-gray-800">
              <div className="p-2 bg-blue-100 rounded-xl">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              Customer & Jaminan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 px-6 pb-6">
            {/* 🔥 SEARCH CUSTOMER - BARU */}
            {user?.role === "super_admin" && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Building className="h-4 w-4 text-blue-500" /> Pilih Cabang
                </Label>
                <Select
                  onValueChange={(val) => setSelectedBranch(parseInt(val))}
                >
                  <SelectTrigger className="border-gray-200 focus:ring-2 focus:ring-blue-500 h-11 rounded-xl">
                    <SelectValue placeholder="Pilih cabang" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.nama_cabang}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* 🔥 SEARCH CUSTOMER - KOMPONEN BARU */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-500" /> Cari Customer
              </Label>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Ketik nama atau WA customer..."
                  value={customerSearch}
                  onChange={(e) => handleCustomerSearch(e.target.value)}
                  onFocus={() =>
                    customerSearch.length >= 2 && setShowSuggestions(true)
                  }
                  className="pl-10 border-gray-200 focus:ring-2 focus:ring-blue-500 h-11 rounded-xl"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                  </div>
                )}
              </div>

              {showSuggestions && (
                <div className="relative z-10">
                  <div className="absolute w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                    {customerSuggestions.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        {customerSearch.length >= 2
                          ? "Customer tidak ditemukan"
                          : "Ketik minimal 2 karakter"}
                      </div>
                    ) : (
                      customerSuggestions.map((customer) => (
                        <div
                          key={customer.id}
                          onClick={() => selectCustomer(customer)}
                          className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-0 transition-colors flex items-center gap-3"
                        >
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs flex-shrink-0">
                            {customer.nama?.charAt(0) || "?"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-800 truncate">
                              {customer.nama}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                              {customer.wa || "Tidak ada WA"}
                            </p>
                          </div>
                          {customer.blacklist && (
                            <span className="text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full flex-shrink-0">
                              ⛔ Blacklist
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {selectedCustomer && (
                <div className="mt-2 p-4 bg-blue-50/70 rounded-xl border border-blue-100/60 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">
                      {selectedCustomer.nama}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {selectedCustomer.wa}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {selectedCustomer.alamat}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCustomer(null);
                      setCustomerSearch("");
                    }}
                    className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0 ml-2"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              )}

              {selectedCustomer?.blacklist && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  ⚠️ Customer ini masuk blacklist. Tidak bisa melakukan
                  transaksi sewa!
                </div>
              )}
            </div>

            {/* Jaminan */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-500" /> Jaminan
              </Label>
              {guarantees.map((g, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-2">
                  <Select
                    value={g.jenis_jaminan}
                    onValueChange={(val) =>
                      handleGuaranteeChange(idx, "jenis_jaminan", val)
                    }
                  >
                    <SelectTrigger className="w-full sm:w-32 border-gray-200 focus:ring-2 focus:ring-blue-500 h-11 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KTP">KTP</SelectItem>
                      <SelectItem value="SIM">SIM</SelectItem>
                      <SelectItem value="Uang Tunai">Uang Tunai</SelectItem>
                      <SelectItem value="Lainnya">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Masukkan Jika ada Tambahan jaminan"
                    value={g.nomor}
                    onChange={(e) =>
                      handleGuaranteeChange(idx, "nomor", e.target.value)
                    }
                    className="flex-1 border-gray-200 focus:ring-2 focus:ring-blue-500 h-11 rounded-xl"
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddGuarantee}
                className="mt-2 text-blue-600 border-2 border-blue-200 hover:bg-blue-50 hover:text-blue-700 w-full sm:w-auto rounded-xl px-5 py-2.5"
              >
                <Plus className="h-4 w-4 mr-2" /> Tambah Jaminan
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Kolom 2: Item Sewa & Durasi */}
        <Card className="lg:col-span-1 shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white via-green-50/20 to-white rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-green-500 to-green-600" />
          <CardHeader className="border-b border-gray-100/80 pb-4 pt-5 px-6">
            <CardTitle className="flex items-center gap-3 text-lg font-semibold text-gray-800">
              <div className="p-2 bg-green-100 rounded-xl">
                <Package className="h-5 w-5 text-green-600" />
              </div>
              Item Sewa & Durasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 px-6 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-500" /> Tanggal Sewa
                </Label>
                <Input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border-gray-200 focus:ring-2 focus:ring-green-500 h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-500" /> Tanggal
                  Kembali
                </Label>
                <Input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border-gray-200 focus:ring-2 focus:ring-green-500 h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Package className="h-4 w-4 text-green-500" /> Barang
              </Label>
              {rentalItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row gap-2 items-end"
                >
                  <Select
                    value={item.product_id}
                    onValueChange={(val) =>
                      handleItemChange(idx, "product_id", val)
                    }
                  >
                    <SelectTrigger className="flex-1 border-gray-200 focus:ring-2 focus:ring-green-500 h-11 rounded-xl">
                      <SelectValue placeholder="Pilih barang" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {products.map((p) => (
                        <SelectItem
                          key={p.id}
                          value={p.id}
                          className="flex justify-between items-center"
                        >
                          <span className="truncate">{p.nama_barang}</span>
                          {/* 🔥 HANYA SATU FORMAT RUPIAH */}
                          <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                            {formatRupiah(p.harga_sewa)}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Input
                      type="number"
                      min="1"
                      className="w-full sm:w-20 border-gray-200 focus:ring-2 focus:ring-green-500 h-11 rounded-xl"
                      value={item.qty}
                      onChange={(e) =>
                        handleItemChange(idx, "qty", parseInt(e.target.value))
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={rentalItems.length === 1}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0 h-11 w-11 rounded-xl"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddItem}
                className="mt-2 text-green-600 border-2 border-green-200 hover:bg-green-50 hover:text-green-700 w-full sm:w-auto rounded-xl px-5 py-2.5"
              >
                <Plus className="h-4 w-4 mr-2" /> Tambah Barang
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Kolom 3: Ringkasan */}
        <Card className="lg:col-span-1 shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white via-purple-50/20 to-white rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-purple-500 to-purple-600" />
          <CardHeader className="border-b border-gray-100/80 pb-4 pt-5 px-6">
            <CardTitle className="flex items-center gap-3 text-lg font-semibold text-gray-800">
              <div className="p-2 bg-purple-100 rounded-xl">
                <Receipt className="h-5 w-5 text-purple-600" />
              </div>
              Ringkasan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 px-6 pb-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-600 text-sm font-medium">
                  Subtotal
                </span>
                <span className="font-mono font-semibold text-gray-800 text-base">
                  {formatRupiah(calculateTotal())}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-600 text-sm font-medium">
                  Jaminan
                </span>
                <span className="font-medium text-gray-800">
                  {guarantees.length} item
                </span>
              </div>
              <div className="flex justify-between items-center py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl px-5 -mx-1">
                <span className="text-white font-semibold text-base">
                  Total Dibayar
                </span>
                <span className="text-white font-bold text-xl">
                  {formatRupiah(calculateTotal())}
                </span>
              </div>
            </div>
            <Button
              className="w-full h-12 text-base font-semibold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-300 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl"
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <Receipt className="h-5 w-5 mr-2" /> Simpan & Cetak Nota
                </>
              )}
            </Button>
            <div className="text-center">
              <span className="text-[11px] text-gray-400">
                * Pastikan semua data sudah benar sebelum menyimpan
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RentalForm;
