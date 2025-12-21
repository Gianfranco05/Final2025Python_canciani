import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientService, orderService } from '../../api/services';
import { FormField } from '../../components/FormField';
import { useForm, FormProvider } from 'react-hook-form';
import { Package, Clock, DollarSign } from 'lucide-react';

export function Profile() {
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const methods = useForm();

    // 1. "Login" Step to find user by email
    const onSearch = (data: any) => {
        setUserEmail(data.email);
    };

    const { data: client, isLoading: loadingClient } = useQuery({
        queryKey: ['client', userEmail],
        queryFn: async () => {
             const all = await clientService.getAll();
             return all.find((c: any) => c.email === userEmail);
        },
        enabled: !!userEmail
    });

    const { data: orders = [], isLoading: loadingOrders } = useQuery({
        queryKey: ['orders', client?.id],
        queryFn: async () => {
             const all = await orderService.getAll();
             return all.filter((o: any) => o.client_id === client?.id);
        },
        enabled: !!client
    });

    if (!userEmail || !client) {
        return (
            <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow mt-10">
                <h2 className="text-2xl font-bold mb-6 text-center">Access Your Profile</h2>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSearch)}>
                        <FormField
                            name="email"
                            label="Enter your email to view orders"
                            type="email"
                            rules={{ required: true }}
                        />
                        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded mt-2 cursor-pointer">
                            Find My Profile
                        </button>
                    </form>
                </FormProvider>
                {userEmail && !loadingClient && !client && (
                    <p className="text-red-500 mt-4 text-center">User not found.</p>
                )}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white shadow rounded-lg mb-8 p-6">
                <div className="flex items-center space-x-4">
                    <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-2xl font-bold">
                        {client.name.charAt(0)}{client.lastname.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{client.name} {client.lastname}</h1>
                        <p className="text-gray-500">{client.email}</p>
                        <p className="text-gray-500">{client.telephone}</p>
                    </div>
                </div>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-4">Order History</h2>
            <div className="space-y-4">
                {orders.length === 0 ? (
                    <p className="text-gray-500">No orders found.</p>
                ) : (
                    orders.map((order: any) => (
                        <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-center justify-between">
                                <div className="mb-4 md:mb-0">
                                    <h3 className="text-lg font-medium text-indigo-600 flex items-center">
                                        <Package className="w-5 h-5 mr-2" />
                                        Order #{order.id}
                                    </h3>
                                    <div className="flex items-center text-sm text-gray-500 mt-1">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {new Date(order.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="flex items-center space-x-8">
                                    <div className="flex flex-col items-end">
                                        <span className="text-sm text-gray-500">Total</span>
                                        <span className="text-lg font-bold text-gray-900 flex items-center">
                                            <DollarSign className="w-4 h-4" />
                                            {order.total.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="px-4 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-800">
                                        Status: {order.status}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
