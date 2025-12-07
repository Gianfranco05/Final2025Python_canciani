import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { categoryService } from '../services';
import type { Category } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Categories = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);

  const queryClient = useQueryClient();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryService.getAll()).data,
  });

  const createMutation = useMutation({
    mutationFn: categoryService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsModalOpen(false);
      toast.success('Category created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating category: ${error.response?.data?.detail || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Category> }) => categoryService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsModalOpen(false);
      setEditingCategory(null);
      toast.success('Category updated successfully');
    },
    onError: (error: any) => {
        toast.error(`Error updating category: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: categoryService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted successfully');
    },
    onError: (error: any) => {
        toast.error(`Error deleting category: ${error.response?.data?.detail || error.message}`);
    }
  });

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this category?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <Button onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Category
          </Button>
        </div>

        <Table
          data={categories}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            { header: 'Name', accessorKey: 'name' },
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

        <CategoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingCategory}
          onSubmit={(data) => {
            if (editingCategory) {
              updateMutation.mutate({ id: editingCategory.id_key, data });
            } else {
              createMutation.mutate(data);
            }
          }}
        />
      </div>
    </Layout>
  );
};

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Category | null;
  onSubmit: (data: any) => void;
}

const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, initialData, onSubmit }) => {
  const { register, handleSubmit, reset, setValue } = useForm();

  React.useEffect(() => {
    if (initialData) {
      setValue('name', initialData.name);
    } else {
      reset();
    }
  }, [initialData, reset, setValue]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Category' : 'Add Category'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Name" {...register('name', { required: true })} />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
};
