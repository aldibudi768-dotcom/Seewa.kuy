import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { Button } from "../ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import { QRCodeSVG } from "qrcode.react"; 

const InvoicePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRental = async () => {
      try {
        let res;
        if (isNaN(id)) {
          res = await api.get(`/rentals/invoice/${id}`);
        } else {
          res = await api.get(`/rentals/${id}`);
        }
        setRental(res.data.data);
      } catch (err) {
        console.error("Error fetch rental:", err);
        setError(err.response?.data?.message || "Gagal memuat nota");
      } finally {
        setLoading(false);
      }
    };
    fetchRental();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Memuat nota...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <h2 className="text-xl font-bold text-red-700 mb-2">❌ Nota Tidak Ditemukan</h2>
        <p className="text-gray-600">{error}</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Kembali
        </Button>
      </div>
    </div>
  );
  
  if (!rental) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 print:p-0">
      <div className="flex justify-between mb-4 print:hidden">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Kembali
        </Button>
        <Button onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" /> Cetak / Simpan PDF
        </Button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg print:shadow-none border border-gray-100">
        <div className="text-center border-b pb-4 mb-4">
          <h1 className="text-2xl font-bold text-gray-800">NOTA SEWA</h1>
          <p className="text-gray-500">POS Rental System</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p><span className="font-semibold text-gray-600">Invoice:</span> <span className="font-mono">{rental.invoice}</span></p>
            <p><span className="font-semibold text-gray-600">Tanggal Sewa:</span> {new Date(rental.tanggal_sewa).toLocaleString()}</p>
            <p><span className="font-semibold text-gray-600">Tanggal Kembali:</span> {new Date(rental.tanggal_kembali).toLocaleString()}</p>
          </div>
          <div>
            <p><span className="font-semibold text-gray-600">Customer:</span> {rental.customer?.nama}</p>
            <p><span className="font-semibold text-gray-600">WA:</span> {rental.customer?.wa}</p>
            <p><span className="font-semibold text-gray-600">Alamat:</span> {rental.customer?.alamat}</p>
          </div>
        </div>

        {/* 🔥 QR CODE BARCODE */}
        <div className="flex flex-col items-center mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <QRCodeSVG 
              value={rental.barcode} 
              size={160}
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2 font-mono">{rental.barcode}</p>
          <p className="text-[10px] text-gray-400">Scan QR Code untuk pengembalian</p>
        </div>

        <table className="w-full border-collapse border mb-4">
          <thead>
            <tr className="bg-gray-50">
              <th className="border p-2 text-left text-sm font-semibold text-gray-600">Barang</th>
              <th className="border p-2 text-center text-sm font-semibold text-gray-600">Qty</th>
              <th className="border p-2 text-right text-sm font-semibold text-gray-600">Harga</th>
              <th className="border p-2 text-right text-sm font-semibold text-gray-600">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {rental.items?.map((item) => (
              <tr key={item.id}>
                <td className="border p-2">{item.product?.nama_barang}</td>
                <td className="border p-2 text-center">{item.qty}</td>
                <td className="border p-2 text-right">Rp{item.harga.toLocaleString()}</td>
                <td className="border p-2 text-right">Rp{(item.qty * item.harga).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="3" className="border p-2 text-right font-bold">Total:</td>
              <td className="border p-2 text-right font-bold">Rp{rental.total.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-4">
          <p className="font-semibold text-gray-700">Jaminan:</p>
          <ul className="list-disc list-inside text-sm text-gray-600">
            {rental.customer?.guarantees?.filter(g => g.status === 'Ditahan').map((g, idx) => (
              <li key={idx}>{g.jenis_jaminan} - {g.nomor || g.nominal ? (g.nomor || g.nominal) : '-'}</li>
            ))}
          </ul>
        </div>

        <div className="text-center text-sm text-gray-400 mt-8 pt-4 border-t">
          <p>Terima kasih telah menggunakan layanan kami.</p>
          <p>Barang wajib dikembalikan tepat waktu. Telat = denda Rp10.000/hari.</p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePage;