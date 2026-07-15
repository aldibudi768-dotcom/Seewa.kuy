import { useState, useEffect } from "react";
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
import {
  Pencil,
  Trash2,
  Ban,
  CheckCircle,
  Plus,
  Search,
  Users,
} from "lucide-react";

const CustomerList = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    nama: "",
    wa: "",
    alamat: "",
    blacklist: false,
  });
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await api.get("/customers");
      setCustomers(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchCustomers();
    };
    loadData();
  }, []);

  //  Validasi & Format WA
  const handleWaChange = (e) => {
    // Hanya izinkan angka (0-9)
    const value = e.target.value.replace(/\D/g, "");
    setFormData({ ...formData, wa: value });
  };
  const handleSave = async () => {
    // Cegah double submit
    if (isSaving) return;

    if (!formData.nama.trim()) {
      setFormError("Nama wajib diisi");
      return;
    }

    if (formData.wa.trim()) {
      const waRegex = /^[0-9]{10,13}$/;
      if (!waRegex.test(formData.wa)) {
        setFormError("Nomor WhatsApp harus berupa angka (10-13 digit)");
        return;
      }
    }

    setIsSaving(true);
    setFormError("");

    try {
      if (selectedCustomer) {
        await api.put(`/customers/${selectedCustomer.id}`, formData);
      } else {
        await api.post("/customers", formData);
      }
      await fetchCustomers();
      setOpenDialog(false);
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || "Gagal menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus customer ini?")) {
      await api.delete(`/customers/${id}`);
      await fetchCustomers();
    }
  };

  const toggleBlacklist = async (id) => {
    await api.patch(`/customers/${id}/toggle-blacklist`);
    await fetchCustomers();
  };

  const resetForm = () => {
    setSelectedCustomer(null);
    setFormData({ nama: "", wa: "", alamat: "", blacklist: false });
    setFormError("");
  };

  const openEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      nama: customer.nama,
      wa: customer.wa || "",
      alamat: customer.alamat || "",
      blacklist: customer.blacklist,
    });
    setOpenDialog(true);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.nama.toLowerCase().includes(search.toLowerCase()) ||
      (c.wa && c.wa.includes(search)),
  );

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat customer...</p>
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Manajemen Customer
              </h1>
              <p className="text-sm text-gray-500">
                Kelola data customer dan blacklist
              </p>
            </div>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all">
                <Plus className="h-4 w-4 mr-2" /> Tambah Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-gray-800">
                  {selectedCustomer ? "Edit Customer" : "Tambah Customer"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Nama Lengkap *
                  </label>
                  <Input
                    placeholder="Nama lengkap"
                    value={formData.nama}
                    onChange={(e) =>
                      setFormData({ ...formData, nama: e.target.value })
                    }
                    className="border-gray-300 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                {/*  INPUT WA DENGAN VALIDASI */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Nomor WhatsApp
                  </label>
                  <Input
                    placeholder="081234567890"
                    value={formData.wa}
                    onChange={handleWaChange}
                    className="border-gray-300 focus:ring-purple-500 focus:border-purple-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Masukkan 10-13 digit angka
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Alamat
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-purple-500 focus:border-purple-500"
                    rows="3"
                    placeholder="Alamat lengkap"
                    value={formData.alamat}
                    onChange={(e) =>
                      setFormData({ ...formData, alamat: e.target.value })
                    }
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.blacklist}
                    onChange={(e) =>
                      setFormData({ ...formData, blacklist: e.target.checked })
                    }
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">Blacklist</span>
                </label>
                {formError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                    {formError}
                  </div>
                )}
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-md"
                >
                  {isSaving ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></span>
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search & Table - sama seperti sebelumnya */}
      <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Cari nama atau WA..."
            className="pl-10 border-gray-300 focus:ring-purple-500 focus:border-purple-500"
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
                #
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Nama
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                WhatsApp
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Alamat
              </TableHead>
              <TableHead className="font-semibold text-gray-700">
                Status
              </TableHead>
              <TableHead className="text-right font-semibold text-gray-700">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-gray-500"
                >
                  <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Belum ada data customer</p>
                  <p className="text-sm">
                    Klik tombol "Tambah Customer" untuk menambahkan
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((c, index) => (
                <TableRow
                  key={c.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <TableCell className="text-gray-500 text-sm">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium text-gray-800">
                    {c.nama}
                  </TableCell>
                  <TableCell className="text-gray-600">{c.wa || "-"}</TableCell>
                  <TableCell className="max-w-xs truncate text-gray-600">
                    {c.alamat || "-"}
                  </TableCell>
                  <TableCell>
                    {c.blacklist ? (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                        ⛔ Blacklist
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                        ✅ Aktif
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(c)}
                      className="hover:bg-purple-50 hover:text-purple-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleBlacklist(c.id)}
                      className="hover:bg-yellow-50 hover:text-yellow-600"
                    >
                      {c.blacklist ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Ban className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(c.id)}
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

export default CustomerList;
