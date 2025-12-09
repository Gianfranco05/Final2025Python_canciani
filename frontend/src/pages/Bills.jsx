import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { DataTable } from '../components/shared';

const Bills = () => {
  const { data: bills, isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: () => api.get('/bills').then(res => res.data)
  });

  const columns = [
    { header: 'Bill ID', accessor: 'id' },
    { header: 'Client', accessor: 'client_name' },
    { header: 'Order ID', accessor: 'order_id' },
    { header: 'Total', accessor: 'total_amount', render: (row) => `$${row.total_amount?.toFixed(2)}` },
    { header: 'Date', accessor: 'created_at', render: (row) => new Date(row.created_at).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Bills</h2>
        <p className="text-slate-500">View generated bills.</p>
      </div>

      <DataTable
        columns={columns}
        data={bills}
        isLoading={isLoading}
        // Bills are usually generated automatically from orders, so typically no manual create/delete here unless specified
      />
    </div>
  );
};

export default Bills;
