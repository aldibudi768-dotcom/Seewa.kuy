import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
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
  QrCode, 
  CheckCircle, 
  AlertCircle, 
  User, 
  Calendar, 
  Clock, 
  DollarSign,
  Package,
  Shield,
  AlertTriangle,
  ArrowLeft,
  Scan,
  CreditCard,
  X,
  Loader2
} from "lucide-react";

const BarcodeScanner = () => {
  const navigate = useNavigate();
  const [barcode, setBarcode] = useState("");
  const [rental, setRental] = useState(null);
  const [denda, setDenda] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // State untuk Alert
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertType, setAlertType] = useState("success");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertInvoice, setAlertInvoice] = useState("");

  const handleScan = async () => {
    if (!barcode.trim()) {
      setError("Masukkan barcode terlebih dahulu");
      return;
    }
    setScanning(true);
    setError("");
    setRental(null);
    setSuccess(false);
    try {
      const res = await api.get(`/returns/scan/${barcode}`);
      const data = res.data.data;
      setRental(data.rental);
      setDenda(data.denda);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Barcode tidak ditemukan");
      setRental(null);
      setDenda(0);
    } finally {
      setScanning(false);
    }
  };

  const showAlert = (type, title, message, invoice = "") => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertInvoice(invoice);
    setAlertOpen(true);
  };

  const handleReturn = async () => {
    if (!rental) return;
    setIsProcessing(true);
    try {
      await api.post("/returns/process", { 
        rental_id: rental.id, 
        denda_dibayar: denda 
      });
      
      showAlert(
        "success",
        "✅ Pengembalian Berhasil!",
        "Stok produk telah dikembalikan dan status jaminan diperbarui.",
        rental.invoice
      );
      
      setTimeout(() => {
        setRental(null);
        setBarcode("");
        setDenda(0);
        setSuccess(false);
      }, 500);
      
    } catch (err) {
      showAlert(
        "error",
        "❌ Gagal Memproses",
        err.response?.data?.message || "Terjadi kesalahan saat memproses pengembalian."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Disewa': { label: 'Disewa', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'Telat': { label: '⚠️ Telat', color: 'bg-red-100 text-red-700 border-red-200' },
      'Dikembalikan': { label: '✅ Dikembalikan', color: 'bg-green-100 text-green-700 border-green-200' },
      'Menunggu Pembayaran': { label: '⏳ Menunggu', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'Dibatalkan': { label: '❌ Dibatalkan', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    };
    return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-700 border-gray-200' };
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(angka || 0);
  };

  const handleAlertClose = () => {
    setAlertOpen(false);
    if (alertType === "success" && alertInvoice) {
      navigate("/history");
    }
  };

  return (
    <div className="space-y-8">
      {/* Alert Dialog Modern dengan Animasi */}
      <Dialog open={alertOpen} onOpenChange={setAlertOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border-0 shadow-2xl overflow-hidden">
          <div className={`h-2 w-full ${
            alertType === "success" ? "bg-gradient-to-r from-green-500 to-emerald-500" :
            alertType === "error" ? "bg-gradient-to-r from-red-500 to-rose-500" :
            "bg-gradient-to-r from-blue-500 to-indigo-500"
          }`} />
          
          <DialogHeader className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${
                alertType === "success" ? "bg-green-100" :
                alertType === "error" ? "bg-red-100" :
                "bg-blue-100"
              }`}>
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

              <DialogTitle className={`text-2xl font-bold ${
                alertType === "success" ? "text-green-700" :
                alertType === "error" ? "text-red-700" :
                "text-blue-700"
              }`}>
                {alertTitle}
              </DialogTitle>
              <DialogDescription className="text-gray-600 mt-2 text-sm max-w-sm">
                {alertMessage}
              </DialogDescription>
            </div>
          </DialogHeader>

          {alertType === "success" && alertInvoice && (
            <div className="mx-6 p-4 bg-green-50/80 rounded-xl border border-green-100/60 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs">Invoice</p>
                  <p className="font-semibold text-gray-800 font-mono">{alertInvoice}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-xs">Status</p>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Selesai
                  </span>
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
                  <CheckCircle className="h-4 w-4 mr-2" /> Lihat Riwayat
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
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
            Pengembalian Barang
          </h1>
          <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
            <Scan className="h-4 w-4 text-green-500" />
            Scan barcode untuk memproses pengembalian dan hitung denda otomatis
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 flex-shrink-0 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
          <Clock className="h-4 w-4" />
          <span className="hidden sm:inline">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span className="sm:hidden">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Card Scan */}
      <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white via-green-50/20 to-white rounded-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-green-500 to-teal-500" />
        <CardHeader className="border-b border-gray-100/80 pb-4 pt-5 px-6">
          <CardTitle className="flex items-center gap-3 text-lg font-semibold text-gray-800">
            <div className="p-2 bg-green-100 rounded-xl">
              <QrCode className="h-5 w-5 text-green-600" />
            </div>
            Scan Barcode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-5 px-6 pb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Input
                placeholder="Masukkan atau scan barcode"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
                className="h-12 text-base border-gray-200 focus:ring-2 focus:ring-green-500 pr-12 rounded-xl pl-5"
                autoFocus
              />
              {barcode && (
                <button
                  onClick={() => setBarcode("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button 
              onClick={handleScan} 
              disabled={scanning}
              className="h-12 px-8 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 shadow-lg shadow-green-600/25 hover:shadow-green-600/40 transition-all duration-300 rounded-xl font-semibold"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Scan className="h-5 w-5 mr-2" /> Scan
                </>
              )}
            </Button>
          </div>

          {error && (
            <div className="mt-3 p-4 bg-red-50/80 border border-red-200 rounded-xl flex items-start gap-3 text-red-700">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {success && !rental && (
            <div className="mt-3 p-4 bg-green-50/80 border border-green-200 rounded-xl flex items-start gap-3 text-green-700">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span className="text-sm">Barcode valid! Menampilkan detail transaksi...</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Transaksi */}
      {rental && (
        <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white via-blue-50/20 to-white rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-purple-500" />
          <CardHeader className="border-b border-gray-100/80 pb-4 pt-5 px-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="flex items-center gap-3 text-lg font-semibold text-gray-800">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <CheckCircle className="h-5 w-5 text-blue-600" />
                </div>
                Detail Transaksi
              </CardTitle>
              <span className={`px-4 py-1.5 rounded-full text-sm font-semibold border text-center ${getStatusBadge(rental.status).color}`}>
                {getStatusBadge(rental.status).label}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 px-6 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-100/60">
                <div className="flex items-center gap-2 text-blue-600 text-sm font-medium mb-2">
                  <User className="h-4 w-4" />
                  Customer
                </div>
                <p className="font-semibold text-gray-800">{rental.customer?.nama}</p>
                <p className="text-sm text-gray-500">{rental.customer?.wa}</p>
                <p className="text-sm text-gray-500">{rental.customer?.alamat}</p>
              </div>
              
              <div className="space-y-3">
                <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-100/60">
                  <div className="flex items-center gap-2 text-purple-600 text-sm font-medium mb-1">
                    <Calendar className="h-4 w-4" />
                    Tanggal Kembali
                  </div>
                  <p className="font-semibold text-gray-800">
                    {new Date(rental.tanggal_kembali).toLocaleDateString('id-ID', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(rental.tanggal_kembali).toLocaleTimeString('id-ID', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
                
                <div className={`p-4 rounded-xl border ${denda > 0 ? 'bg-red-50/60 border-red-200' : 'bg-green-50/60 border-green-200'}`}>
                  <div className="flex items-center gap-2 text-sm font-medium mb-1">
                    <DollarSign className={`h-4 w-4 ${denda > 0 ? 'text-red-500' : 'text-green-500'}`} />
                    Denda
                  </div>
                  <p className={`font-bold text-lg ${denda > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {denda > 0 ? formatRupiah(denda) : 'Tidak ada denda ✅'}
                  </p>
                  {denda > 0 && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Terlambat {Math.ceil((new Date() - new Date(rental.tanggal_kembali)) / (1000 * 60 * 60 * 24))} hari
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50/60 rounded-xl border border-gray-100/60">
              <div className="flex items-center gap-2 text-gray-600 text-sm font-medium mb-3">
                <Package className="h-4 w-4" />
                Barang yang disewa
              </div>
              <div className="space-y-2">
                {rental.items?.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-700">
                      <span className="font-medium">{item.qty}x</span> {item.product?.nama_barang}
                    </span>
                    <span className="text-sm font-medium text-gray-600">
                      {formatRupiah(item.harga)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-yellow-50/60 rounded-xl border border-yellow-100/60">
              <div className="flex items-center gap-2 text-yellow-600 text-sm font-medium mb-2">
                <Shield className="h-4 w-4" />
                Jaminan yang ditahan
              </div>
              {rental.customer?.guarantees?.filter(g => g.status === 'Ditahan').length > 0 ? (
                <ul className="space-y-1 text-sm text-gray-700">
                  {rental.customer.guarantees.filter(g => g.status === 'Ditahan').map((g, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                      {g.jenis_jaminan} - {g.nomor || g.nominal || '-'}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Tidak ada jaminan yang ditahan</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setRental(null);
                  setBarcode("");
                  setSuccess(false);
                }}
                className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl h-11"
              >
                <ArrowLeft className="h-4 w-4 mr-2" /> Kembali
              </Button>
              <Button
                onClick={handleReturn}
                disabled={isProcessing || rental.status === 'Dikembalikan'}
                className="flex-[2] bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 shadow-lg shadow-green-600/25 hover:shadow-green-600/40 transition-all duration-300 rounded-xl h-11 font-semibold"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {rental.status === 'Dikembalikan' ? 'Sudah Dikembalikan' : 'Barang Sudah Dikembalikan'}
                  </>
                )}
              </Button>
            </div>

            {rental.status === 'Dikembalikan' && (
              <div className="text-center text-sm text-green-600 bg-green-50 p-3 rounded-xl border border-green-200">
                ✅ Transaksi ini sudah dikembalikan sebelumnya
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!rental && !error && !scanning && (
        <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200">
          <CardContent className="py-16 text-center">
            <div className="inline-flex p-5 bg-gray-100 rounded-full mb-5">
              <QrCode className="h-16 w-16 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600">Belum Ada Transaksi Discan</h3>
            <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto">
              Masukkan barcode di atas atau scan menggunakan scanner untuk memproses pengembalian
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-50 px-4 py-2 rounded-full border border-gray-200">
              <CreditCard className="h-3 w-3" />
              <span>Pastikan barcode yang dimasukkan benar</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BarcodeScanner;