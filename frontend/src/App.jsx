import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Clients from './pages/Clients';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Addresses from './pages/Addresses';
import Reviews from './pages/Reviews';
import Bills from './pages/Bills';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/products/*" element={<Products />} />
        <Route path="/clients/*" element={<Clients />} />
        <Route path="/orders/*" element={<Orders />} />
        <Route path="/categories/*" element={<Categories />} />
        <Route path="/addresses/*" element={<Addresses />} />
        <Route path="/reviews/*" element={<Reviews />} />
        <Route path="/bills/*" element={<Bills />} />
      </Routes>
    </Layout>
  );
}

export default App;
