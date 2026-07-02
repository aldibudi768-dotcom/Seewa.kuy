import { useState } from "react";
import { Button } from "../ui/button";
import { Download, Database, AlertCircle } from "lucide-react";
import api from "../../services/api";

const BackupPage = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleBackup = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await api.post("/backup/run", {}, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup_${new Date().toISOString().slice(0,10)}.sql`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setMessage("Backup berhasil didownload!");
    } catch (err) {
      setError(err.response?.data?.message || "Gagal melakukan backup");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-50 rounded-full">
            <Database className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Backup Database</h1>
            <p className="text-gray-500 text-sm">Download backup database ke file SQL</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-blue-700 text-sm flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>Backup akan mendownload semua data: cabang, user, customer, produk, transaksi, dan lainnya.</span>
          </p>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-green-700">
            {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700">
            {error}
          </div>
        )}

        <Button 
          onClick={handleBackup} 
          disabled={loading}
          className="w-full h-12 text-lg"
        >
          <Download className="h-5 w-5 mr-2" />
          {loading ? "Memproses backup..." : "Download Backup Sekarang"}
        </Button>

        <p className="text-xs text-gray-400 mt-4 text-center">
          Backup akan berisi semua data transaksi dan master data.
        </p>
      </div>
    </div>
  );
};

export default BackupPage;