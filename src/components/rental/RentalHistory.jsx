import { useState, useEffect, useCallback } from "react";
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
import { 
  Search, 
  Printer, 
  ChevronLeft, 
  ChevronRight, 
  FileText,
  Filter
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const RentalHistory = () => {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    start_date: "",
    end_date: "",
  });

  const fetchRentals = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, ...filters };
      Object.keys(params).forEach(key => {
        if (!params[key] || params[key] === "all") delete params[key];
      });
      const res = await api.get("/rentals", { params });
      let responseData = res.data;
      if (responseData.success !== undefined && responseData.data) {
        responseData = responseData.data;
      }
      setRentals(responseData.data || []);
      setPagination({
        current_page: responseData.current_page || 1,
        last_page: responseData.last_page || 1,
        total: responseData.total || 0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const loadData = async () => {
      await fetchRentals(1);
    };
    loadData();
  }, [fetchRentals]);

  const handleSearch = () => {
    fetchRentals(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      fetchRentals(newPage);
    }
  };

  const statusOptions = [
    { value: "all", label: "Semua Status" },
    { value: "Menunggu Pembayaran", label: "⏳ Menunggu" },
    { value: "Disewa", label: "📦 Disewa" },
    { value: "Telat", label: "⚠️ Telat" },
    { value: "Dikembalikan", label: "✅ Dikembalikan" },
    { value: "Dibatalkan", label: "❌ Dibatalkan" },
  ];

  const getStatusBadge = (status) => {
    const map = {
      'Dikembalikan': 'bg-green-100 text-green-700 border-green-200',
      'Telat': 'bg-red-100 text-red-700 border-red-200',
      'Disewa': 'bg-blue-100 text-blue-700 border-blue-200',
      'Menunggu Pembayaran': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'Dibatalkan': 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return map[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat riwayat transaksi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Riwayat Transaksi</h1>
              <p className="text-sm text-gray-500">
                Total {pagination.total} transaksi ditemukan
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-600">Filter</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari invoice / customer..."
              className="pl-9 border-gray-200 focus:ring-blue-500 focus:border-blue-500"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Select
            value={filters.status}
            onValueChange={(val) => setFilters({ ...filters, status: val })}
          >
            <SelectTrigger className="border-gray-200 focus:ring-blue-500">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="date"
            placeholder="Mulai"
            className="border-gray-200 focus:ring-blue-500 focus:border-blue-500"
            value={filters.start_date}
            onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
          />
          <Input
            type="date"
            placeholder="Sampai"
            className="border-gray-200 focus:ring-blue-500 focus:border-blue-500"
            value={filters.end_date}
            onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
          />
          <Button 
            onClick={handleSearch} 
            className="md:col-span-4 bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
          >
            <Search className="h-4 w-4 mr-2" /> Terapkan Filter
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
              <TableHead className="text-right font-semibold text-gray-700">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rentals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Belum ada transaksi</p>
                  <p className="text-sm">Lakukan transaksi sewa pertama Anda</p>
                </TableCell>
              </TableRow>
            ) : (
              rentals.map((rental) => (
                <TableRow key={rental.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell className="font-medium text-gray-800">
                    {rental.invoice}
                  </TableCell>
                  <TableCell className="text-gray-600">{rental.customer?.nama || "-"}</TableCell>
                  <TableCell className="text-gray-600">
                    {new Date(rental.tanggal_sewa).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {new Date(rental.tanggal_kembali).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </TableCell>
                  <TableCell className="font-medium text-gray-800">
                    Rp {rental.total.toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(rental.status)}`}>
                      {rental.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/invoice/${rental.id}`)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Printer className="h-4 w-4 mr-1" />
                      Nota
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!loading && pagination.last_page > 1 && (
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Menampilkan <span className="font-medium text-gray-700">{rentals.length}</span> dari{' '}
            <span className="font-medium text-gray-700">{pagination.total}</span> transaksi
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
              className="border-gray-300 hover:bg-gray-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium text-gray-700 px-3">
              Halaman {pagination.current_page} dari {pagination.last_page}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
              className="border-gray-300 hover:bg-gray-50"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalHistory;