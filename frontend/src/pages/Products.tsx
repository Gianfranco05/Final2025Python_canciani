import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { productService, categoryService } from '../services';
import type { Product, Category } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Products = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [page, setPage] = React.useState(0);
  const [search, setSearch] = React.useState('');
  const pageSize = 10;

  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', page],
    queryFn: async () => {
        const res = await productService.getAll(page * pageSize, pageSize);
        return res.data;
    },
  });

  // Fetch categories for the select input
  const { data: categories = [] } = useQuery({
      queryKey: ['categories'],
      queryFn: async () => (await categoryService.getAll()).data
  });

  const createMutation = useMutation({
    mutationFn: productService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsModalOpen(false);
      toast.success('Product created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating product: ${error.response?.data?.detail || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Product> }) => productService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsModalOpen(false);
      setEditingProduct(null);
      toast.success('Product updated successfully');
    },
    onError: (error: any) => {
        toast.error(`Error updating product: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
    },
     onError: (error: any) => {
        toast.error(`Error deleting product: ${error.response?.data?.detail || error.message}`);
    }
  });

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <Button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </div>

        <div className="relative">
             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
             <Input
                placeholder="Search products..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
             />
        </div>

        <Table
          data={filteredProducts}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            { header: 'Name', accessorKey: 'name' },
            {
                header: 'Price',
                accessorKey: 'price',
                cell: (item) => `$${item.price.toFixed(2)}`
            },
            { header: 'Stock', accessorKey: 'stock' },
            {
                header: 'Category',
                cell: (item) => item.category?.name || item.category_id
            },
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
          pagination={{
              page,
              pageSize,
              total: 1000, // Placeholder
              onPageChange: setPage
          }}
        />

        <ProductModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingProduct}
          onSubmit={(data) => {
            if (editingProduct) {
              updateMutation.mutate({ id: editingProduct.id_key, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          categories={categories}
        />
      </div>
    </Layout>
  );
};

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Product | null;
  onSubmit: (data: any) => void;
  categories: Category[];
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, initialData, onSubmit, categories }) => {
  const { register, handleSubmit, reset, setValue } = useForm();

  React.useEffect(() => {
    if (initialData) {
      setValue('name', initialData.name);
      setValue('price', initialData.price);
      setValue('stock', initialData.stock);
      setValue('category_id', initialData.category_id);
    } else {
      reset();
    }
  }, [initialData, reset, setValue]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Product' : 'Add Product'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Name" {...register('name', { required: true })} />
        <Input label="Price" type="number" step="0.01" {...register('price', { required: true, min: 0, valueAsNumber: true })} />
        <Input label="Stock" type="number" {...register('stock', { required: true, min: 0, valueAsNumber: true })} />
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Category</label>
            <select
                {...register('category_id', { required: true, valueAsNumber: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value="">Select a category</option>
                {categories.map(c => (
                    <option key={c.id_key} value={c.id_key}>{c.name}</option>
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
