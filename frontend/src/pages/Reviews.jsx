import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import api from '../services/api';
import { DataTable, Modal, Button, Input } from '../components/shared';

const ReviewForm = ({ onSubmit, initialData, clients, products, isLoading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {
      rating: 5,
      comment: '',
      client_id: '',
      product_id: ''
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
        <select
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          {...register('rating', { required: 'Rating is required' })}
        >
          {[1, 2, 3, 4, 5].map(r => (
            <option key={r} value={r}>{r} Stars</option>
          ))}
        </select>
        {errors.rating && <p className="mt-1 text-sm text-red-500">{errors.rating.message}</p>}
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Comment</label>
        <textarea
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
          {...register('comment', { required: 'Comment is required' })}
        />
        {errors.comment && <p className="mt-1 text-sm text-red-500">{errors.comment.message}</p>}
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
        <select
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          {...register('product_id', { required: 'Product is required' })}
          disabled={!!initialData} // Cannot change product on edit usually
        >
          <option value="">Select a product</option>
          {products?.map(product => (
            <option key={product.id} value={product.id}>{product.name}</option>
          ))}
        </select>
        {errors.product_id && <p className="mt-1 text-sm text-red-500">{errors.product_id.message}</p>}
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
        <select
          className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          {...register('client_id', { required: 'Client is required' })}
          disabled={!!initialData} // Cannot change client on edit usually
        >
          <option value="">Select a client</option>
          {clients?.map(client => (
            <option key={client.id} value={client.id}>{client.name}</option>
          ))}
        </select>
        {errors.client_id && <p className="mt-1 text-sm text-red-500">{errors.client_id.message}</p>}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Update Review' : 'Create Review'}
        </Button>
      </div>
    </form>
  );
};

const Reviews = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingReview, setEditingReview] = React.useState(null);

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => api.get('/reviews').then(res => res.data)
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then(res => res.data)
  });

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then(res => res.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/reviews', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reviews']);
      toast.success('Review created successfully');
      setIsModalOpen(false);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create review')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/reviews/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reviews']);
      toast.success('Review updated successfully');
      setIsModalOpen(false);
      setEditingReview(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update review')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['reviews']);
      toast.success('Review deleted successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to delete review')
  });

  const columns = [
    { header: 'Rating', accessor: 'rating', render: (row) => <span className="font-bold text-yellow-500">{'★'.repeat(row.rating)}</span> },
    { header: 'Comment', accessor: 'comment' },
    { header: 'Product', accessor: 'product_id', render: (row) => products?.find(p => p.id === row.product_id)?.name || row.product_id },
    { header: 'Client', accessor: 'client_id', render: (row) => clients?.find(c => c.id === row.client_id)?.name || row.client_id },
  ];

  const handleSubmit = (data) => {
    if (editingReview) {
      updateMutation.mutate({ id: editingReview.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Reviews</h2>
        <p className="text-slate-500">See what customers are saying.</p>
      </div>

      <DataTable
        columns={columns}
        data={reviews}
        isLoading={isLoading}
        onCreate={() => {
          setEditingReview(null);
          setIsModalOpen(true);
        }}
        onEdit={(review) => {
          setEditingReview(review);
          setIsModalOpen(true);
        }}
        onDelete={(review) => {
          if (confirm('Are you sure you want to delete this review?')) {
            deleteMutation.mutate(review.id);
          }
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingReview ? 'Edit Review' : 'Create Review'}
      >
        <ReviewForm
          onSubmit={handleSubmit}
          initialData={editingReview}
          clients={clients}
          products={products}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default Reviews;
