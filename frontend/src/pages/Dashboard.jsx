import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <span className={`flex items-center text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
          {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
  </motion.div>
);

const Dashboard = () => {
  const { data: products } = useQuery({ queryKey: ['products'], queryFn: () => api.get('/products').then(res => res.data) });
  const { data: clients } = useQuery({ queryKey: ['clients'], queryFn: () => api.get('/clients').then(res => res.data) });
  const { data: orders } = useQuery({ queryKey: ['orders'], queryFn: () => api.get('/orders').then(res => res.data) });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-slate-500">Overview of your store's performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Products"
          value={products?.length || 0}
          icon={Package}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Clients"
          value={clients?.length || 0}
          icon={Users}
          color="bg-purple-500"
        />
        <StatCard
          title="Total Orders"
          value={orders?.length || 0}
          icon={ShoppingCart}
          color="bg-indigo-500"
        />
        <StatCard
          title="Revenue"
          value="$0.00"
          icon={DollarSign}
          color="bg-emerald-500"
        />
      </div>

      {/* Add charts or recent activity here if needed */}
    </div>
  );
};

export default Dashboard;
