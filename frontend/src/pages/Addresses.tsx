import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { addressService, clientService } from '../services';
import type { Address } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Addresses = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState<Address | null>(null);

  const queryClient = useQueryClient();

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await addressService.getAll()).data,
  });

  // Fetch clients to link address
  const { data: clients = [] } = useQuery({
      queryKey: ['clients_all'],
      queryFn: async () => (await clientService.getAll()).data
  });

  const createMutation = useMutation({
    mutationFn: addressService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setIsModalOpen(false);
      toast.success('Address created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating address: ${error.response?.data?.detail || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Address> }) => addressService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setIsModalOpen(false);
      setEditingAddress(null);
      toast.success('Address updated successfully');
    },
    onError: (error: any) => {
        toast.error(`Error updating address: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: addressService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Address deleted successfully');
    },
    onError: (error: any) => {
        toast.error(`Error deleting address: ${error.response?.data?.detail || error.message}`);
    }
  });

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this address?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Addresses</h1>
          <Button onClick={() => { setEditingAddress(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Address
          </Button>
        </div>

        <Table
          data={addresses}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            {
                header: 'Address',
                cell: (item) => (
                    <div className="flex items-center">
                        <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                        {item.street} {item.number}, {item.city}
                    </div>
                )
            },
            { header: 'Client ID', accessorKey: 'client_id' },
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

        <AddressModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingAddress}
          onSubmit={(data) => {
            if (editingAddress) {
              updateMutation.mutate({ id: editingAddress.id_key, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          clients={clients}
        />
      </div>
    </Layout>
  );
};

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Address | null;
  onSubmit: (data: any) => void;
  clients: any[];
}

const AddressModal: React.FC<AddressModalProps> = ({ isOpen, onClose, initialData, onSubmit, clients }) => {
  const { register, handleSubmit, reset, setValue } = useForm();

  React.useEffect(() => {
    if (initialData) {
      setValue('street', initialData.street);
      setValue('number', initialData.number);
      setValue('city', initialData.city);
      setValue('client_id', initialData.client_id);
    } else {
      reset();
    }
  }, [initialData, reset, setValue]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Address' : 'Add Address'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Street" {...register('street', { required: true })} />
        <div className="grid grid-cols-2 gap-4">
             <Input label="Number" {...register('number')} />
             <Input label="City" {...register('city', { required: true })} />
        </div>
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Client</label>
            <select
                {...register('client_id', { required: true, valueAsNumber: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value="">Select a Client</option>
                {clients.map(c => (
                    <option key={c.id_key} value={c.id_key}>{c.name} {c.lastname}</option>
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
