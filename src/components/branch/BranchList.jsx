import { useState, useEffect } from "react";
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
import { Pencil, Trash2, Plus, Search, Building } from "lucide-react";

const STATIC_BRANCHES = [
  { id: 1, nama_cabang: "Cabang Pusat Jakarta", alamat: "Jl. Sudirman No. 1, Jakarta" },
  { id: 2, nama_cabang: "Cabang Bandung", alamat: "Jl. Asia Afrika No. 2, Bandung" },
];

const BranchList = () => {
  const { user } = useAuth();
  const [branches, setBranches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({ nama_cabang: "", alamat: "" });
  const [formError, setFormError] = useState("");

  const fetchBranches = async () => {
    try {
      const res = await api.get("/branches");
      const data = res.data.data || [];
      setBranches(data.length > 0 ? data : STATIC_BRANCHES);
    } catch (err) {
      console.error("Failed to fetch branches:", err);
      setBranches(STATIC_BRANCHES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchBranches();
    };
    loadData();
  }, []);

  const handleSave = async () => {
    if (!formData.nama_cabang.trim()) {
      setFormError("Nama cabang wajib diisi");
      return;
    }
    if (!formData.alamat.trim()) {
      setFormError("Alamat wajib diisi");
      return;
    }
    try {
      if (selectedBranch) {
        await api.put(`/branches/${selectedBranch.id}`, formData);
      } else {
        await api.post("/branches", formData);
      }
      await fetchBranches();
      setOpenDialog(false);
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || "Gagal menyimpan");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus cabang ini?")) {
      try {
        await api.delete(`/branches/${id}`);
        await fetchBranches();
      } catch (err) {
        alert(err.response?.data?.message || "Gagal menghapus");
      }
    }
  };

  const resetForm = () => {
    setSelectedBranch(null);
    setFormData({ nama_cabang: "", alamat: "" });
    setFormError("");
  };

  const openEdit = (branch) => {
    setSelectedBranch(branch);
    setFormData({ nama_cabang: branch.nama_cabang, alamat: branch.alamat });
    setOpenDialog(true);
  };

  const filteredBranches = branches.filter(b =>
    b.nama_cabang.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Memuat cabang...</p>
      </div>
    </div>
  );

  if (user?.role !== "super_admin") return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
      Akses ditolak. Hanya Super Admin yang dapat mengelola cabang.
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Building className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Manajemen Cabang</h1>
              <p className="text-sm text-gray-500">Kelola data cabang toko</p>
            </div>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all">
                <Plus className="h-4 w-4 mr-2" /> Tambah Cabang
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-gray-800">
                  {selectedBranch ? "Edit Cabang" : "Tambah Cabang"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Nama Cabang *</label>
                  <Input
                    placeholder="Nama cabang"
                    value={formData.nama_cabang}
                    onChange={(e) => setFormData({ ...formData, nama_cabang: e.target.value })}
                    className="border-gray-300 focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Alamat *</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500"
                    rows="3"
                    placeholder="Alamat lengkap"
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  />
                </div>
                {formError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                    {formError}
                  </div>
                )}
                <Button onClick={handleSave} className="w-full bg-green-600 hover:bg-green-700 text-white shadow-md">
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
            placeholder="Cari cabang..."
            className="pl-10 border-gray-300 focus:ring-green-500 focus:border-green-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-700 w-12">No</TableHead>
              <TableHead className="font-semibold text-gray-700">Nama Cabang</TableHead>
              <TableHead className="font-semibold text-gray-700">Alamat</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBranches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-gray-500">
                  <Building className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Belum ada data cabang</p>
                  <p className="text-sm">Klik tombol "Tambah Cabang" untuk menambahkan</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredBranches.map((b, index) => (
                <TableRow key={b.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell className="text-gray-500 text-sm">{index + 1}</TableCell>
                  <TableCell className="font-medium text-gray-800">{b.nama_cabang}</TableCell>
                  <TableCell className="text-gray-600">{b.alamat}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(b)} className="hover:bg-green-50 hover:text-green-600">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(b.id)} className="hover:bg-red-50 hover:text-red-600">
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

export default BranchList;