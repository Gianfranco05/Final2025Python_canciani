import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { orderService, clientService, productService, billService, orderDetailService } from '../services';
import { OrderStatus, DeliveryMethod, PaymentType } from '../types';
import type { Order } from '../types';
import { Layout } from '../layouts/Layout';
import { Table } from '../components/Table';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Plus, Eye, Trash2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';

export const Orders = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [viewingOrder, setViewingOrder] = React.useState<Order | null>(null);
  const [page, setPage] = React.useState(0);
  const pageSize = 10;

  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders', page],
    queryFn: async () => {
        const res = await orderService.getAll(page * pageSize, pageSize);
        // We need to fetch client details for each order to show names
        // Ideally backend should return this or we use a separate efficient query
        // For now, we will just fetch all clients if list is small, or fetch individually (bad performance)
        // Or better, let's assume backend could be updated to include client.
        // As I cannot change backend easily to include relationships in list, I will try to fetch client info for the list.
        // Actually, let's just show Client ID for now or try to map if we cache clients.
        return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
        // 1. Create Bill
        const billRes = await billService.create({
            bill_number: `BILL-${Date.now()}`, // Simple generation
            discount: 0,
            date: new Date().toISOString().split('T')[0],
            total: data.total,
            payment_type: PaymentType.CASH // Default or from form
        });
        const billId = billRes.data.id_key;

        // 2. Create Order
        const orderRes = await orderService.create({
            date: new Date().toISOString(),
            total: data.total,
            delivery_method: Number(data.delivery_method) as DeliveryMethod,
            status: OrderStatus.PENDING,
            client_id: Number(data.client_id),
            bill_id: billId
        });
        const orderId = orderRes.data.id_key;

        // 3. Create Order Details
        for (const item of data.items) {
            await orderDetailService.create({
                quantity: Number(item.quantity),
                price: Number(item.price), // Should be validated against product price
                order_id: orderId,
                product_id: Number(item.product_id)
            });
        }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setIsModalOpen(false);
      toast.success('Order created successfully');
    },
    onError: (error: any) => {
        toast.error(`Error creating order: ${error.response?.data?.detail || error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: orderService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order deleted successfully');
    },
    onError: (error: any) => {
        toast.error(`Error deleting order: ${error.response?.data?.detail || error.message}`);
    }
  });

   const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this order?')) {
      deleteMutation.mutate(id);
    }
  };


  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <Button onClick={() => { setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Create Order
          </Button>
        </div>

        <Table
          data={orders}
          isLoading={isLoading}
          columns={[
            { header: 'ID', accessorKey: 'id_key' },
            {
                header: 'Date',
                accessorKey: 'date',
                cell: (item) => format(new Date(item.date), 'yyyy-MM-dd HH:mm')
            },
            { header: 'Client ID', accessorKey: 'client_id' },
            {
                header: 'Total',
                accessorKey: 'total',
                cell: (item) => `$${item.total.toFixed(2)}`
            },
             {
                header: 'Status',
                accessorKey: 'status',
                cell: (item) => {
                    const colors = {
                        [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
                        [OrderStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800',
                        [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
                        [OrderStatus.CANCELED]: 'bg-red-100 text-red-800',
                    };
                    const labels = {
                         [OrderStatus.PENDING]: 'PENDING',
                        [OrderStatus.IN_PROGRESS]: 'IN PROGRESS',
                        [OrderStatus.DELIVERED]: 'DELIVERED',
                        [OrderStatus.CANCELED]: 'CANCELED',
                    }
                    return (
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[item.status] || 'bg-gray-100 text-gray-800'}`}>
                            {labels[item.status] || item.status}
                        </span>
                    );
                }
            },
            {
              header: 'Actions',
              cell: (item) => (
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => setViewingOrder(item)}>
                    <Eye className="h-4 w-4 text-blue-500" />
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

        <CreateOrderModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={(data) => createMutation.mutate(data)}
        />

        {viewingOrder && (
             <Modal isOpen={!!viewingOrder} onClose={() => setViewingOrder(null)} title={`Order #${viewingOrder.id_key}`}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <p className="text-sm font-medium text-gray-500">Date</p>
                            <p className="text-gray-900 dark:text-white">{format(new Date(viewingOrder.date), 'PPP p')}</p>
                         </div>
                         <div>
                            <p className="text-sm font-medium text-gray-500">Status</p>
                            <p className="text-gray-900 dark:text-white">{Object.keys(OrderStatus).find(key => OrderStatus[key as keyof typeof OrderStatus] === viewingOrder.status)}</p>
                         </div>
                         <div>
                            <p className="text-sm font-medium text-gray-500">Total</p>
                            <p className="text-gray-900 dark:text-white">${viewingOrder.total.toFixed(2)}</p>
                         </div>
                         <div>
                            <p className="text-sm font-medium text-gray-500">Delivery Method</p>
                            <p className="text-gray-900 dark:text-white">{Object.keys(DeliveryMethod).find(key => DeliveryMethod[key as keyof typeof DeliveryMethod] === viewingOrder.delivery_method)}</p>
                         </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <Button onClick={() => setViewingOrder(null)}>Close</Button>
                </div>
             </Modal>
        )}
      </div>
    </Layout>
  );
};

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const CreateOrderModal: React.FC<CreateOrderModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { register, control, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      client_id: '',
      delivery_method: DeliveryMethod.HOME_DELIVERY,
      items: [{ product_id: '', quantity: 1, price: 0 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  // Load clients and products
  const { data: clients = [] } = useQuery({ queryKey: ['clients_all'], queryFn: async () => (await clientService.getAll()).data });
  const { data: products = [] } = useQuery({ queryKey: ['products_all'], queryFn: async () => (await productService.getAll()).data });

  const watchItems = watch("items");
  const total = watchItems.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);

  // Update price when product changes
  React.useEffect(() => {
      watchItems.forEach((item, index) => {
          const product = products.find(p => p.id_key === Number(item.product_id));
          if (product && item.price !== product.price) {
              setValue(`items.${index}.price`, product.price);
          }
      });
  }, [JSON.stringify(watchItems), products, setValue]);


  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Order">
      <form onSubmit={handleSubmit((data) => onSubmit({ ...data, total }))} className="space-y-4">
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Client</label>
            <select
                {...register('client_id', { required: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value="">Select a Client</option>
                {clients.map(c => (
                    <option key={c.id_key} value={c.id_key}>{c.name} {c.lastname}</option>
                ))}
            </select>
        </div>

        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Delivery Method</label>
            <select
                {...register('delivery_method', { required: true })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
                <option value={DeliveryMethod.DRIVE_THRU}>Drive Thru</option>
                <option value={DeliveryMethod.ON_HAND}>On Hand</option>
                <option value={DeliveryMethod.HOME_DELIVERY}>Home Delivery</option>
            </select>
        </div>

        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">Items</label>
            {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                     <select
                        {...register(`items.${index}.product_id` as const, { required: true })}
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Select Product</option>
                        {products.map(p => (
                            <option key={p.id_key} value={p.id_key}>{p.name} (${p.price})</option>
                        ))}
                    </select>
                    <Input
                        type="number"
                        className="w-20"
                        min="1"
                        {...register(`items.${index}.quantity` as const, { required: true, min: 1 })}
                    />
                    <div className="w-20 text-right text-sm">
                        ${((watchItems[index]?.price || 0) * (watchItems[index]?.quantity || 0)).toFixed(2)}
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                </div>
            ))}
            <Button type="button" variant="secondary" size="sm" onClick={() => append({ product_id: '', quantity: 1, price: 0 })}>
                <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
             <span className="text-lg font-bold">Total: ${total.toFixed(2)}</span>
        </div>

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Create Order</Button>
        </div>
      </form>
    </Modal>
  );
};
