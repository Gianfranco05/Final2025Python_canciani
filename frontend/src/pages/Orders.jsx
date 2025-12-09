import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { DataTable, Modal, Button, Input, Card, CardHeader, CardTitle, CardContent } from '../components/shared';

const CreateOrder = () => {
  const navigate = useNavigate();
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      client_id: '',
      items: [{ product_id: '', quantity: 1 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then(res => res.data)
  });

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then(res => res.data)
  });

  const createOrderMutation = useMutation({
    mutationFn: (data) => api.post('/orders', {
      client_id: data.client_id,
      items: data.items.map(item => ({
        product_id: item.product_id,
        quantity: parseInt(item.quantity)
      }))
    }),
    onSuccess: () => {
      toast.success('Order created successfully');
      navigate('/orders');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create order')
  });

  // Calculate total price live
  const watchedItems = watch("items");
  const totalPrice = watchedItems.reduce((acc, item) => {
    const product = products?.find(p => p.id === item.product_id);
    return acc + (product ? product.price * (item.quantity || 0) : 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Create New Order</h2>
          <p className="text-slate-500">Select a client and add products.</p>
        </div>
        <Button variant="ghost" onClick={() => navigate('/orders')}>Cancel</Button>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(createOrderMutation.mutate)} className="space-y-6">
            <div className="w-full max-w-md">
              <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                {...register('client_id', { required: 'Client is required' })}
              >
                <option value="">Select a client</option>
                {clients?.map(client => (
                  <option key={client.id} value={client.id}>{client.name} ({client.email})</option>
                ))}
              </select>
              {errors.client_id && <p className="mt-1 text-sm text-red-500">{errors.client_id.message}</p>}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Order Items</h3>
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-4 items-end bg-slate-50 p-4 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
                    <select
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      {...register(`items.${index}.product_id`, { required: 'Product is required' })}
                    >
                      <option value="">Select a product</option>
                      {products?.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} (${product.price}) - Stock: {product.stock}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-32">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                    <input
                       type="number"
                       min="1"
                       className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                       {...register(`items.${index}.quantity`, { required: true, min: 1 })}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                  >
                    <Trash2 size={20} />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={() => append({ product_id: '', quantity: 1 })}
                className="w-full border-dashed"
              >
                <Plus size={16} className="mr-2" /> Add Item
              </Button>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <div className="text-lg font-semibold text-slate-800">
                Total Estimate: <span className="text-primary-600">${totalPrice.toFixed(2)}</span>
              </div>
              <Button type="submit" size="lg" isLoading={createOrderMutation.isPending}>
                Complete Order
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

const OrdersList = () => {
  const navigate = useNavigate();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get('/orders').then(res => res.data)
  });

  const columns = [
    { header: 'Order ID', accessor: 'id' },
    { header: 'Client ID', accessor: 'client_id' },
    // Ideally we would fetch client name, but ID is what we have directly on the order object for now
    { header: 'Status', accessor: 'status', render: () => <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">Completed</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Orders</h2>
        <p className="text-slate-500">Track and manage customer orders.</p>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        isLoading={isLoading}
        onCreate={() => navigate('/orders/new')}
      />
    </div>
  );
};

const Orders = () => {
  // Simple routing within component or could be done in App.jsx
  // Since we are inside /orders/* route
  const path = window.location.pathname;

  if (path.includes('/new')) {
    return <CreateOrder />;
  }

  return <OrdersList />;
};

export default Orders;
