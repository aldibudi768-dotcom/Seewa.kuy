import { useEffect, useState } from 'react';
import api from '../../services/api';

export const TestProducts = () => {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api.get('/products').then(res => setProducts(res.data.data)).catch(console.error);
  }, []);
  return (
    <div>
      <h2>Daftar Produk dari API:</h2>
      <pre>{JSON.stringify(products, null, 2)}</pre>
    </div>
  );
};
