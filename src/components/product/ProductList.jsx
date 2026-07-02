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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Pencil, Trash2, Plus, Search, Package } from "lucide-react";

const STATIC_BRANCHES = [
  { id: 1, nama_cabang: "Cabang Pusat Jakarta" },
  { id: 2, nama_cabang: "Cabang Bandung" },
];

const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka || 0);
};

const ProductList = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [branches, setBranches] = useState(STATIC_BRANCHES);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    nama_barang: "",
    stok: 0,
    harga_sewa: 0,
    branch_id: "",
  });
  const [formError, setFormError] = useState("");
  const [hargaDisplay, setHargaDisplay] = useState("");

  const isSuperAdmin = user?.role === "super_admin";

  const fetchProducts = useCallback(async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.data);
    } catch (err) {
      console.error("Gagal fetch produk:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBranches = useCallback(async () => {
    if (isSuperAdmin) {
      try {
        const res = await api.get("/branches");
        if (res.data.data && res.data.data.length > 0) {
          setBranches(res.data.data);
        }
      } catch (err) {
        console.warn(
          "Gagal fetch cabang dari API, menggunakan data statis",
          err,
        );
      }
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    const loadData = async () => {
      await fetchProducts();
      await fetchBranches();
    };
    loadData();
  }, [fetchProducts, fetchBranches]);

  useEffect(() => {
    // Gunakan fungsi callback untuk update state
    const updateHargaDisplay = () => {
      if (formData.harga_sewa > 0) {
        setHargaDisplay(formatRupiah(formData.harga_sewa));
      } else {
        setHargaDisplay("");
      }
    };
    updateHargaDisplay();
  }, [formData.harga_sewa]);

  const handleHargaChange = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    const numeric = parseInt(raw) || 0;
    setFormData({ ...formData, harga_sewa: numeric });
  };

  const handleSave = async () => {
    if (!formData.nama_barang.trim()) {
      setFormError("Nama barang wajib diisi");
      return;
    }
    if (formData.harga_sewa <= 0) {
      setFormError("Harga sewa harus lebih dari 0");
      return;
    }
    if (isSuperAdmin && !formData.branch_id) {
      setFormError("Pilih cabang");
      return;
    }

    try {
      if (selectedProduct) {
        await api.put(`/products/${selectedProduct.id}`, formData);
      } else {
        await api.post("/products", formData);
      }
      await fetchProducts();
      setOpenDialog(false);
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || "Gagal menyimpan");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      try {
        await api.delete(`/products/${id}`);
        await fetchProducts();
      } catch (err) {
        alert(err.response?.data?.message || "Gagal menghapus");
      }
    }
  };

  const resetForm = () => {
    setSelectedProduct(null);
    setFormData({ nama_barang: "", stok: 0, harga_sewa: 0, branch_id: "" });
    setHargaDisplay("");
    setFormError("");
  };

  const openEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      nama_barang: product.nama_barang,
      stok: product.stok,
      harga_sewa: product.harga_sewa,
      branch_id: product.branch_id.toString(),
    });
    setHargaDisplay(formatRupiah(product.harga_sewa));
    setOpenDialog(true);
  };

  const filteredProducts = products.filter((p) =>
    p.nama_barang.toLowerCase().includes(search.toLowerCase()),
  );

  const getStokBadge = (stok) => {
    if (stok <= 0) return "bg-red-100 text-red-700 border-red-200";
    if (stok <= 3) return "bg-yellow-100 text-yellow-700 border-yellow-200";
    if (stok <= 10) return "bg-blue-100 text-blue-700 border-blue-200";
    return "bg-green-100 text-green-700 border-green-200";
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat produk...</p>
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Manajemen Produk
              </h1>
              <p className="text-sm text-gray-500">
                Kelola data produk dan stok
              </p>
            </div>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all">
                <Plus className="h-4 w-4 mr-2" /> Tambah Produk
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-gray-800">
                  {selectedProduct ? "Edit Produk" : "Tambah Produk"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Nama Barang *
                  </label>
                  <Input
                    placeholder="Nama barang"
                    value={formData.nama_barang}
                    onChange={(e) =>
                      setFormData({ ...formData, nama_barang: e.target.value })
                    }
                    className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Stok
                    </label>
                    <Input
                      type="number"
                      placeholder="Stok"
                      value={formData.stok}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stok: parseInt(e.target.value) || 0,
                        })
                      }
                      className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Harga Sewa
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">
                        Rp
                      </span>
                      <Input
                        type="text"
                        placeholder="0"
                        value={
                          formData.harga_sewa > 0
                            ? formData.harga_sewa.toString()
                            : ""
                        }
                        onChange={handleHargaChange}
                        className="pl-10 border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    {hargaDisplay && (
                      <p className="text-xs text-green-600 mt-1">
                        Format: {hargaDisplay}
                      </p>
                    )}
                  </div>
                </div>
                {isSuperAdmin && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Cabang *
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      value={formData.branch_id}
                      onChange={(e) =>
                        setFormData({ ...formData, branch_id: e.target.value })
                      }
                    >
                      <option value="">Pilih Cabang</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nama_cabang}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {formError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                    {formError}
                  </div>
                )}
                <Button
                  onClick={handleSave}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                >
                  Simpan
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Cari produk..."
            className="pl-10 border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-700 w-12">
                No
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Nama Barang
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Stok
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Harga Sewa
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Cabang
              </TableHead>
              <TableHead className="text-right font-semibold text-gray-700">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-gray-500"
                >
                  <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Belum ada data produk</p>
                  <p className="text-sm">
                    Klik tombol "Tambah Produk" untuk menambahkan
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((p, index) => (
                <TableRow
                  key={p.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <TableCell className="text-gray-500 text-sm">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium text-gray-800">
                    {p.nama_barang}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium border ${getStokBadge(p.stok)}`}
                    >
                      {p.stok}{" "}
                      {p.stok <= 0 ? "⚠️ Habis" : p.stok <= 3 ? "⚠️" : ""}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-blue-600">
                    {formatRupiah(p.harga_sewa)}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {p.branch?.nama_cabang || "-"}
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(p)}
                      className="hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(p.id)}
                      className="hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ProductList;
