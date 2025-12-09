import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import api from '../services/api';
import { DataTable, Modal, Button, Input } from '../components/shared';

const ProductForm = ({ onSubmit, initialData, categories, isLoading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {
      name: '',
      description: '',
      price: '',
      stock: '',
      category_id: ''
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Name"
        {...register('name', { required: 'Name is required' })}
        error={errors.name?.message}
      />

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
          {...register('description', { required: 'Description is required' })}
        />
        {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Price"
          type="number"
          step="0.01"
          {...register('price', { required: 'Price is required', min: 0 })}
          error={errors.price?.message}
        />
        <Input
          label="Stock"
          type="number"
          {...register('stock', { required: 'Stock is required', min: 0 })}
          error={errors.stock?.message}
        />
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
        <select
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          {...register('category_id', { required: 'Category is required' })}
        >
          <option value="">Select a category</option>
          {categories?.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {errors.category_id && <p className="mt-1 text-sm text-red-500">{errors.category_id.message}</p>}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};

const Products = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then(res => res.data)
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(res => res.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/products', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product created successfully');
      setIsModalOpen(false);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create product')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product updated successfully');
      setIsModalOpen(false);
      setEditingProduct(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update product')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product deleted successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to delete product')
  });

  const columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Price', accessor: 'price', render: (row) => `$${row.price}` },
    { header: 'Stock', accessor: 'stock' },
    { header: 'Category', accessor: 'category_id', render: (row) => categories?.find(c => c.id === row.category_id)?.name || row.category_id },
  ];

  const handleSubmit = (data) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Products</h2>
        <p className="text-slate-500">Manage your product inventory.</p>
      </div>

      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        onCreate={() => {
          setEditingProduct(null);
          setIsModalOpen(true);
        }}
        onEdit={(product) => {
          setEditingProduct(product);
          setIsModalOpen(true);
        }}
        onDelete={(product) => {
          if (confirm('Are you sure you want to delete this product?')) {
            deleteMutation.mutate(product.id);
          }
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Create Product'}
      >
        <ProductForm
          onSubmit={handleSubmit}
          initialData={editingProduct}
          categories={categories}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default Products;
