import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { billService } from '../services';
import { PaymentType } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Receipt } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export const Bills = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const queryClient = useQueryClient();

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: async () => (await billService.getAll()).data,
  });

  const createMutation = useMutation({
    mutationFn: billService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      setIsModalOpen(false);
      toast.success('Bill created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating bill: ${error.response?.data?.detail || error.message}`);
    }
  });

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bills</h1>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Bill
          </Button>
        </div>

        <Table
          data={bills}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            {
                header: 'Bill Number',
                accessorKey: 'bill_number',
                cell: (item) => (
                    <div className="flex items-center font-mono">
                        <Receipt className="mr-2 h-4 w-4 text-gray-400" />
                        {item.bill_number}
                    </div>
                )
            },
            { header: 'Date', accessorKey: 'date' },
            {
                header: 'Total',
                accessorKey: 'total',
                cell: (item) => `$${item.total.toFixed(2)}`
            },
             {
                header: 'Payment Type',
                accessorKey: 'payment_type',
                cell: (item) => (
                     <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                        {item.payment_type.toUpperCase()}
                    </span>
                )
            },
          ]}
        />

        <BillModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={(data) => createMutation.mutate(data)}
        />
      </div>
    </Layout>
  );
};

interface BillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const BillModal: React.FC<BillModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { register, handleSubmit } = useForm();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Bill">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Bill Number" {...register('bill_number', { required: true })} />
        <Input label="Date" type="date" {...register('date', { required: true })} />
        <Input label="Total" type="number" step="0.01" {...register('total', { required: true, valueAsNumber: true })} />
        <Input label="Discount" type="number" step="0.01" {...register('discount', { required: true, valueAsNumber: true })} />
         <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Payment Type</label>
            <select
                {...register('payment_type', { required: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value={PaymentType.CASH}>Cash</option>
                <option value={PaymentType.CARD}>Card</option>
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
