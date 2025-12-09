import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import api from '../services/api';
import { DataTable, Modal, Button, Input } from '../components/shared';

const ClientForm = ({ onSubmit, initialData, isLoading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {
      name: '',
      email: '',
      phone: ''
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Name"
        {...register('name', { required: 'Name is required' })}
        error={errors.name?.message}
      />
      <Input
        label="Email"
        type="email"
        {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: "Invalid email" } })}
        error={errors.email?.message}
      />
      <Input
        label="Phone"
        {...register('phone', { required: 'Phone is required' })}
        error={errors.phone?.message}
      />

      <div className="flex justify-end pt-4">
        <Button type="submit" isLoading={isLoading}>
          {initialData ? 'Update Client' : 'Create Client'}
        </Button>
      </div>
    </form>
  );
};

const Clients = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingClient, setEditingClient] = React.useState(null);

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then(res => res.data)
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/clients', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['clients']);
      toast.success('Client created successfully');
      setIsModalOpen(false);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create client')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/clients/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['clients']);
      toast.success('Client updated successfully');
      setIsModalOpen(false);
      setEditingClient(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update client')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/clients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['clients']);
      toast.success('Client deleted successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to delete client')
  });

  const columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
  ];

  const handleSubmit = (data) => {
    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Clients</h2>
        <p className="text-slate-500">Manage your client base.</p>
      </div>

      <DataTable
        columns={columns}
        data={clients}
        isLoading={isLoading}
        onCreate={() => {
          setEditingClient(null);
          setIsModalOpen(true);
        }}
        onEdit={(client) => {
          setEditingClient(client);
          setIsModalOpen(true);
        }}
        onDelete={(client) => {
          if (confirm('Are you sure you want to delete this client?')) {
            deleteMutation.mutate(client.id);
          }
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? 'Edit Client' : 'Create Client'}
      >
        <ClientForm
          onSubmit={handleSubmit}
          initialData={editingClient}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default Clients;
