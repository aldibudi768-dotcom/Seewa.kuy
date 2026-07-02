import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FileDown, Printer, FileText, Filter } from "lucide-react";
import * as XLSX from "xlsx";

const Reports = () => {
  const { user } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("all");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");

  const isSuperAdmin = user?.role === "super_admin";

  useEffect(() => {
    if (isSuperAdmin) {
      const fetchBranches = async () => {
        try {
          const res = await api.get("/branches");
          setBranches(res.data.data || []);
        } catch (err) {
          console.error(err);
        }
      };
      fetchBranches();
    }
  }, [isSuperAdmin]);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (status && status !== "all") params.status = status;
      if (isSuperAdmin && selectedBranch && selectedBranch !== "all") {
        params.branch_id = selectedBranch;
      }

      const res = await api.get("/reports/transactions", { params });
      setRentals(res.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil laporan:", err);
      setRentals([]);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, status, selectedBranch, isSuperAdmin]);

  useEffect(() => {
    const loadData = async () => {
      await fetchReports();
    };
    loadData();
  }, [fetchReports]);

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rentals.map(r => ({
      Invoice: r.invoice,
      Customer: r.customer?.nama || "-",
      "Tanggal Sewa": new Date(r.tanggal_sewa).toLocaleDateString(),
      "Tanggal Kembali": new Date(r.tanggal_kembali).toLocaleDateString(),
      Total: r.total,
      Status: r.status,
      Cabang: r.branch?.nama_cabang || "-",
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan");
    XLSX.writeFile(wb, `laporan_transaksi_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  const totalPendapatan = rentals.reduce((sum, r) => {
    const total = parseFloat(r.total) || 0;
    return sum + total;
  }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat laporan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Laporan Transaksi</h1>
              <p className="text-sm text-gray-500">Filter dan ekspor data transaksi</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportToExcel} className="bg-green-600 hover:bg-green-700 text-white shadow-md">
              <FileDown className="h-4 w-4 mr-2" /> Export Excel
            </Button>
            <Button variant="outline" onClick={handlePrint} className="border-gray-300 hover:bg-gray-50">
              <Printer className="h-4 w-4 mr-2" /> Cetak
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Transaksi</p>
          <p className="text-2xl font-bold text-gray-800">{rentals.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Pendapatan</p>
          <p className="text-2xl font-bold text-green-600">
            Rp {totalPendapatan.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Periode</p>
          <p className="text-sm font-medium text-gray-700">
            {startDate || endDate ? `${startDate || '...'} s/d ${endDate || '...'}` : 'Semua waktu'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <h3 className="font-semibold text-gray-700">Filter Laporan</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input
            type="date"
            placeholder="Tanggal Mulai"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border-gray-300 focus:ring-orange-500 focus:border-orange-500"
          />
          <Input
            type="date"
            placeholder="Tanggal Sampai"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border-gray-300 focus:ring-orange-500 focus:border-orange-500"
          />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="border-gray-300 focus:ring-orange-500">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="Menunggu Pembayaran">Menunggu Pembayaran</SelectItem>
              <SelectItem value="Disewa">Disewa</SelectItem>
              <SelectItem value="Telat">Telat</SelectItem>
              <SelectItem value="Dikembalikan">Dikembalikan</SelectItem>
              <SelectItem value="Dibatalkan">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>
          {isSuperAdmin && (
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="border-gray-300 focus:ring-orange-500">
                <SelectValue placeholder="Cabang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Cabang</SelectItem>
                {branches.map(b => (
                  <SelectItem key={b.id} value={b.id.toString()}>
                    {b.nama_cabang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button onClick={fetchReports} className="md:col-span-4 bg-orange-600 hover:bg-orange-700 text-white shadow-md">
            <Filter className="h-4 w-4 mr-2" /> Tampilkan Laporan
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-700">Invoice</TableHead>
              <TableHead className="font-semibold text-gray-700">Customer</TableHead>
              <TableHead className="font-semibold text-gray-700">Tanggal Sewa</TableHead>
              <TableHead className="font-semibold text-gray-700">Tanggal Kembali</TableHead>
              <TableHead className="font-semibold text-gray-700">Total</TableHead>
              <TableHead className="font-semibold text-gray-700">Status</TableHead>
              <TableHead className="font-semibold text-gray-700">Cabang</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rentals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Tidak ada data transaksi</p>
                  <p className="text-sm">Ubah filter atau tunggu transaksi baru</p>
                </TableCell>
              </TableRow>
            ) : (
              rentals.map((r) => (
                <TableRow key={r.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell className="font-medium text-gray-800">{r.invoice}</TableCell>
                  <TableCell className="text-gray-600">{r.customer?.nama || "-"}</TableCell>
                  <TableCell className="text-gray-600">{new Date(r.tanggal_sewa).toLocaleDateString()}</TableCell>
                  <TableCell className="text-gray-600">{new Date(r.tanggal_kembali).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium text-gray-800">Rp {r.total.toLocaleString()}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border
                      ${r.status === 'Dikembalikan' ? 'bg-green-100 text-green-700 border-green-200' :
                        r.status === 'Telat' ? 'bg-red-100 text-red-700 border-red-200' :
                        r.status === 'Disewa' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        'bg-yellow-100 text-yellow-700 border-yellow-200'}`}
                    >
                      {r.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-600">{r.branch?.nama_cabang || "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-gray-500 text-right">
        Total {rentals.length} transaksi ditemukan
      </div>
    </div>
  );
};

export default Reports;