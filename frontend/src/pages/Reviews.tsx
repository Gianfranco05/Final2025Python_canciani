import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { reviewService, productService } from '../services';
import type { Review } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Reviews = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingReview, setEditingReview] = React.useState<Review | null>(null);

  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: async () => (await reviewService.getAll()).data,
  });

  const { data: products = [] } = useQuery({
      queryKey: ['products_all'],
      queryFn: async () => (await productService.getAll()).data
  });

  const createMutation = useMutation({
    mutationFn: reviewService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      setIsModalOpen(false);
      toast.success('Review created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating review: ${error.response?.data?.detail || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Review> }) => reviewService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      setIsModalOpen(false);
      setEditingReview(null);
      toast.success('Review updated successfully');
    },
     onError: (error: any) => {
        toast.error(`Error updating review: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: reviewService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review deleted successfully');
    },
    onError: (error: any) => {
        toast.error(`Error deleting review: ${error.response?.data?.detail || error.message}`);
    }
  });

  const handleEdit = (review: Review) => {
    setEditingReview(review);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this review?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reviews</h1>
          <Button onClick={() => { setEditingReview(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Review
          </Button>
        </div>

        <Table
          data={reviews}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            {
                header: 'Rating',
                accessorKey: 'rating',
                cell: (item) => (
                    <div className="flex items-center text-yellow-500">
                        <Star className="mr-1 h-4 w-4 fill-current" />
                        {item.rating}
                    </div>
                )
            },
            { header: 'Comment', accessorKey: 'comment' },
            { header: 'Product ID', accessorKey: 'product_id' },
            {
              header: 'Actions',
              cell: (item) => (
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                    <Pencil className="h-4 w-4 text-blue-500" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id_key)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ),
            },
          ]}
        />

        <ReviewModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingReview}
          onSubmit={(data) => {
            if (editingReview) {
              updateMutation.mutate({ id: editingReview.id_key, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          products={products}
        />
      </div>
    </Layout>
  );
};

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Review | null;
  onSubmit: (data: any) => void;
  products: any[];
}

const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, initialData, onSubmit, products }) => {
  const { register, handleSubmit, reset, setValue } = useForm();

  React.useEffect(() => {
    if (initialData) {
      setValue('rating', initialData.rating);
      setValue('comment', initialData.comment);
      setValue('product_id', initialData.product_id);
    } else {
      reset();
    }
  }, [initialData, reset, setValue]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Review' : 'Add Review'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Rating" type="number" step="0.1" min="0" max="5" {...register('rating', { required: true, valueAsNumber: true, min: 0, max: 5 })} />
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Comment</label>
            <textarea
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                rows={3}
                {...register('comment')}
            />
        </div>
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Product</label>
            <select
                {...register('product_id', { required: true, valueAsNumber: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value="">Select a Product</option>
                {products.map(p => (
                    <option key={p.id_key} value={p.id_key}>{p.name}</option>
                ))}
            </select>
        </div>
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
};
