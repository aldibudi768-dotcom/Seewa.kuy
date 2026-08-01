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
import { Pencil, Trash2, Plus, Search, KeyRound, Users } from "lucide-react";

const UserList = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    password: "",
    role: "admin_toko",
    branch_id: "",
  });
  const [formError, setFormError] = useState("");
  const [resetPasswordDialog, setResetPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Error fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await api.get("/branches");
      setBranches(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchUsers();
      await fetchBranches();
    };
    loadData();
  }, []);

  const handleSave = async () => {
    if (!formData.nama.trim()) return setFormError("Nama wajib diisi");
    if (!formData.email.trim()) return setFormError("Email wajib diisi");
    if (!selectedUser && !formData.password)
      return setFormError("Password wajib diisi untuk user baru");
    if (formData.role !== "super_admin" && !formData.branch_id)
      return setFormError("Pilih cabang untuk role selain Super Admin");

    try {
      if (selectedUser) {
        const payload = {
          nama: formData.nama,
          email: formData.email,
          role: formData.role,
        };
        if (formData.password) payload.password = formData.password;
        payload.branch_id =
          formData.role === "super_admin" ? null : formData.branch_id;
        await api.put(`/users/${selectedUser.id}`, payload);
      } else {
        await api.post("/users", {
          ...formData,
          branch_id: formData.role === "super_admin" ? null : formData.branch_id,
        });
      }
      fetchUsers();
      setOpenDialog(false);
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || "Gagal menyimpan");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus user ini?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menghapus");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim()) return alert("Password baru tidak boleh kosong");
    try {
      await api.put(`/users/${selectedUser.id}`, { password: newPassword });
      alert("Password berhasil direset");
      setResetPasswordDialog(false);
      setNewPassword("");
    } catch (err) {
      alert(err.response?.data?.message || "Gagal reset password");
    }
  };

  const resetForm = () => {
    setSelectedUser(null);
    setFormData({
      nama: "",
      email: "",
      password: "",
      role: "admin_toko",
      branch_id: "",
    });
    setFormError("");
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      nama: user.nama,
      email: user.email,
      password: "",
      role: user.role,
      branch_id: user.branch_id?.toString() || "",
    });
    setOpenDialog(true);
  };

  const openResetPassword = (user) => {
    setSelectedUser(user);
    setNewPassword("");
    setResetPasswordDialog(true);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.nama.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const getRoleBadge = (role) => {
    const roleMap = {
      super_admin: {
        label: "Super Admin",
        color: "bg-purple-100 text-purple-700 border-purple-200",
      },
      admin_toko: {
        label: "Admin Toko",
        color: "bg-blue-100 text-blue-700 border-blue-200",
      },
      sales: {
        label: "Sales",
        color: "bg-green-100 text-green-700 border-green-200",
      },
    };
    return (
      roleMap[role] || {
        label: role || "Tidak Diketahui",
        color: "bg-gray-100 text-gray-700 border-gray-200",
      }
    );
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat user...</p>
        </div>
      </div>
    );

  if (currentUser?.role !== "super_admin")
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        Akses ditolak. Hanya Super Admin yang dapat mengelola user.
      </div>
    );

  return (
    <div className="bg-white min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl">
                <Users className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Manajemen User
                </h1>
                <p className="text-sm text-gray-500">
                  Kelola akun pengguna sistem
                </p>
              </div>
            </div>
            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
              <DialogTrigger asChild>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow-md transition-all rounded-xl px-5">
                  <Plus className="h-4 w-4 mr-2" /> Tambah User
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white max-w-md rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-gray-800">
                    {selectedUser ? "Edit User" : "Tambah User"}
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
                      className="border-gray-200 focus:ring-2 focus:ring-indigo-500 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Email *
                    </label>
                    <Input
                      type="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="border-gray-200 focus:ring-2 focus:ring-indigo-500 rounded-xl"
                    />
                  </div>
                  {!selectedUser && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">
                        Password *
                      </label>
                      <Input
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="border-gray-200 focus:ring-2 focus:ring-indigo-500 rounded-xl"
                      />
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Role *
                    </label>
                    <select
                      className="w-full border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 bg-white"
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="admin_toko">Admin Toko</option>
                      <option value="sales">Sales</option>
                    </select>
                  </div>
                  {formData.role !== "super_admin" && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">
                        Cabang *
                      </label>
                      <select
                        className="w-full border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 bg-white"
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
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">
                      {formError}
                    </div>
                  )}
                  <Button
                    onClick={handleSave}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-11"
                  >
                    Simpan
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari nama atau email..."
              className="pl-10 border-gray-200 focus:ring-2 focus:ring-indigo-500 rounded-xl h-11"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <Table>
            <TableHeader className="bg-gray-50/80">
              <TableRow>
                <TableHead className="font-semibold text-gray-600 w-12">
                  #
                </TableHead>
                <TableHead className="font-semibold text-gray-600">Nama</TableHead>
                <TableHead className="font-semibold text-gray-600">Email</TableHead>
                <TableHead className="font-semibold text-gray-600">Role</TableHead>
                <TableHead className="font-semibold text-gray-600">Cabang</TableHead>
                <TableHead className="text-right font-semibold text-gray-600">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-16 text-gray-500"
                  >
                    <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-lg font-medium">Belum ada data user</p>
                    <p className="text-sm">
                      Klik tombol "Tambah User" untuk menambahkan
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((u, index) => {
                  const roleBadge = getRoleBadge(u.role);
                  return (
                    <TableRow
                      key={u.id}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <TableCell className="text-gray-500 text-sm">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-gray-800">
                        {u.nama}
                      </TableCell>
                      <TableCell className="text-gray-600">{u.email}</TableCell>
                      <TableCell>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${roleBadge.color}`}
                        >
                          {roleBadge.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {u.branch?.nama_cabang || "-"}
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(u)}
                          className="hover:bg-indigo-50 hover:text-indigo-600 rounded-xl h-9 w-9"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openResetPassword(u)}
                          className="hover:bg-yellow-50 hover:text-yellow-600 rounded-xl h-9 w-9"
                        >
                          <KeyRound className="h-4 w-4" />
                        </Button>
                        {u.role !== "super_admin" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(u.id)}
                            className="hover:bg-red-50 hover:text-red-600 rounded-xl h-9 w-9"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Reset Password Dialog */}
      <Dialog
        open={resetPasswordDialog}
        onOpenChange={setResetPasswordDialog}
      >
        <DialogContent className="bg-white max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-yellow-600" />
              Reset Password
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-yellow-700 text-sm">
              Reset password untuk: <strong>{selectedUser?.nama}</strong>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Password Baru
              </label>
              <Input
                type="password"
                placeholder="Password baru"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="border-gray-200 focus:ring-2 focus:ring-yellow-500 rounded-xl"
              />
            </div>
            <Button
              onClick={handleResetPassword}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl h-11"
            >
              Reset Password
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserList;