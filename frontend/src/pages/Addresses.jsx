import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import api from '../services/api';
import { DataTable, Modal, Button, Input } from '../components/shared';

const AddressForm = ({ onSubmit, initialData, clients, isLoading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {
      street: '',
      city: '',
      state: '',
      zip_code: '',
      country: '',
      client_id: ''
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Street"
        {...register('street', { required: 'Street is required' })}
        error={errors.street?.message}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="City"
          {...register('city', { required: 'City is required' })}
          error={errors.city?.message}
        />
        <Input
          label="State"
          {...register('state', { required: 'State is required' })}
          error={errors.state?.message}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Zip Code"
          {...register('zip_code', { required: 'Zip Code is required' })}
          error={errors.zip_code?.message}
        />
        <Input
          label="Country"
          {...register('country', { required: 'Country is required' })}
          error={errors.country?.message}
        />
      </div>

      <div className="w-full">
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

      <div className="flex justify-end pt-4">
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Update Address' : 'Create Address'}
        </Button>
      </div>
    </form>
  );
};

const Addresses = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState(null);

  const { data: addresses, isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get('/addresses').then(res => res.data)
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then(res => res.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/addresses', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['addresses']);
      toast.success('Address created successfully');
      setIsModalOpen(false);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create address')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/addresses/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['addresses']);
      toast.success('Address updated successfully');
      setIsModalOpen(false);
      setEditingAddress(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update address')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/addresses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['addresses']);
      toast.success('Address deleted successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to delete address')
  });

  const columns = [
    { header: 'Street', accessor: 'street' },
    { header: 'City', accessor: 'city' },
    { header: 'Country', accessor: 'country' },
    { header: 'Client', accessor: 'client_id', render: (row) => clients?.find(c => c.id === row.client_id)?.name || row.client_id },
  ];

  const handleSubmit = (data) => {
    if (editingAddress) {
      updateMutation.mutate({ id: editingAddress.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Addresses</h2>
        <p className="text-slate-500">Manage client shipping addresses.</p>
      </div>

      <DataTable
        columns={columns}
        data={addresses}
        isLoading={isLoading}
        onCreate={() => {
          setEditingAddress(null);
          setIsModalOpen(true);
        }}
        onEdit={(address) => {
          setEditingAddress(address);
          setIsModalOpen(true);
        }}
        onDelete={(address) => {
          if (confirm('Are you sure you want to delete this address?')) {
            deleteMutation.mutate(address.id);
          }
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Create Address'}
      >
        <AddressForm
          onSubmit={handleSubmit}
          initialData={editingAddress}
          clients={clients}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default Addresses;
