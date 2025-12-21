import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreLayout } from './layouts/StoreLayout';
import { Home } from './pages/store/Home';
import { Shop } from './pages/store/Shop';
import { ProductDetail } from './pages/store/ProductDetail';
import { Cart } from './pages/store/Cart';
import { Checkout } from './pages/store/Checkout';
import { Profile } from './pages/store/Profile';
import { CartProvider } from './context/CartContext';

// Admin imports kept but not main focus
import { DashboardLayout } from './layouts/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Categories } from './pages/Categories';
import { Products } from './pages/Products';
import { Clients } from './pages/Clients';
import { Addresses } from './pages/Addresses';
import { Orders } from './pages/Orders';
import { OrderDetails } from './pages/OrderDetails';
import { Bills } from './pages/Bills';
import { Reviews } from './pages/Reviews';


function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          {/* Store Routes (Main) */}
          <Route path="/" element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="shop/:id" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Admin Routes (Still accessible via /admin) */}
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="categories" element={<Categories />} />
            <Route path="products" element={<Products />} />
            <Route path="clients" element={<Clients />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:orderId/items" element={<OrderDetails />} />
            <Route path="bills" element={<Bills />} />
            <Route path="reviews" element={<Reviews />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
