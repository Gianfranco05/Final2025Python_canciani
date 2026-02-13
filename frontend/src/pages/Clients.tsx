import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { clientService } from '../services';
import type { Client } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Pencil, Trash2, Search, Mail, Phone } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Clients = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingClient, setEditingClient] = React.useState<Client | null>(null);
  const [page, setPage] = React.useState(0);
  const [search, setSearch] = React.useState('');
  const pageSize = 10;

  const queryClient = useQueryClient();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['clients', page],
    queryFn: async () => {
        const res = await clientService.getAll(page * pageSize, pageSize);
        return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: clientService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setIsModalOpen(false);
      toast.success('Client created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating client: ${error.response?.data?.detail || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Client> }) => clientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setIsModalOpen(false);
      setEditingClient(null);
      toast.success('Client updated successfully');
    },
    onError: (error: any) => {
        toast.error(`Error updating client: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: clientService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Client deleted successfully');
    },
    onError: (error: any) => {
        toast.error(`Error deleting client: ${error.response?.data?.detail || error.message}`);
    }
  });

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this client?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.lastname.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clients</h1>
          <Button onClick={() => { setEditingClient(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Client
          </Button>
        </div>

        <div className="relative">
             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
             <Input
                placeholder="Search clients..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
             />
        </div>

        <Table
          data={filteredClients}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            {
                header: 'Name',
                cell: (item) => `${item.name} ${item.lastname}`
            },
            {
                header: 'Email',
                accessorKey: 'email',
                cell: (item) => (
                    <div className="flex items-center">
                        <Mail className="mr-2 h-4 w-4 text-gray-400" />
                        {item.email}
                    </div>
                )
            },
            {
                header: 'Telephone',
                accessorKey: 'telephone',
                cell: (item) => item.telephone ? (
                    <div className="flex items-center">
                        <Phone className="mr-2 h-4 w-4 text-gray-400" />
                        {item.telephone}
                    </div>
                ) : '-'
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
            total: 1000,
            onPageChange: setPage
          }}
        />

        <ClientModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingClient}
          onSubmit={(data) => {
            if (editingClient) {
              updateMutation.mutate({ id: editingClient.id_key, data });
            } else {
              createMutation.mutate(data);
            }
          }}
        />
      </div>
    </Layout>
  );
};

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Client | null;
  onSubmit: (data: any) => void;
}

const ClientModal: React.FC<ClientModalProps> = ({ isOpen, onClose, initialData, onSubmit }) => {
  const { register, handleSubmit, reset, setValue } = useForm();

  React.useEffect(() => {
    if (initialData) {
      setValue('name', initialData.name);
      setValue('lastname', initialData.lastname);
      setValue('email', initialData.email);
      setValue('telephone', initialData.telephone);
    } else {
      reset();
    }
  }, [initialData, reset, setValue]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Client' : 'Add Client'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <Input label="Name" {...register('name', { required: true })} />
            <Input label="Lastname" {...register('lastname', { required: true })} />
        </div>
        <Input label="Email" type="email" {...register('email', { required: true })} />
        <Input label="Telephone" {...register('telephone')} />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
};
