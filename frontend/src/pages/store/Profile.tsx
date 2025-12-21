import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService, orderService, addressService, billService } from '../../api/services';
import { FormField } from '../../components/FormField';
import { useForm, FormProvider } from 'react-hook-form';
import { Package, Clock, DollarSign, User, MapPin, FileText, Edit, Trash2, Plus, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Address, Client } from '../../types';

export function Profile() {
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'addresses' | 'bills'>('overview');
    const methods = useForm();
    const queryClient = useQueryClient();

    // Auth / Search
    const onSearch = (data: any) => {
        setUserEmail(data.email);
    };

    // --- QUERIES ---
    const { data: client, isLoading: loadingClient } = useQuery({
        queryKey: ['client', userEmail],
        queryFn: async () => {
             const all = await clientService.getAll();
             return all.find((c: any) => c.email === userEmail);
        },
        enabled: !!userEmail
    });

    const { data: orders = [] } = useQuery({
        queryKey: ['orders', client?.id],
        queryFn: async () => {
             const all = await orderService.getAll();
             return all.filter((o: any) => o.client_id === client?.id);
        },
        enabled: !!client
    });

    const { data: addresses = [] } = useQuery({
        queryKey: ['addresses', client?.id],
        queryFn: async () => {
            const all = await addressService.getAll();
            return all.filter((a: any) => a.client_id === client?.id);
        },
        enabled: !!client
    });

    const { data: bills = [] } = useQuery({
        queryKey: ['bills', client?.id],
        queryFn: async () => {
            const all = await billService.getAll();
            return all.filter((b: any) => b.client_id === client?.id);
        },
        enabled: !!client
    });

    // --- MUTATIONS ---
    const updateClientMutation = useMutation({
        mutationFn: (data: Partial<Client>) => clientService.update(client!.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['client', userEmail] });
            toast.success('Profile updated successfully');
            setActiveTab('overview');
        },
        onError: () => toast.error('Failed to update profile')
    });

    const createAddressMutation = useMutation({
        mutationFn: (data: any) => addressService.create({ ...data, client_id: client!.id }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses', client?.id] });
            toast.success('Address added');
            setEditingAddress(null);
        },
        onError: () => toast.error('Failed to add address')
    });

    const updateAddressMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: any }) => addressService.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses', client?.id] });
            toast.success('Address updated');
            setEditingAddress(null);
        },
        onError: () => toast.error('Failed to update address')
    });

    const deleteAddressMutation = useMutation({
        mutationFn: (id: number) => addressService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses', client?.id] });
            toast.success('Address deleted');
        },
        onError: () => toast.error('Failed to delete address')
    });


    // --- FORMS & STATE ---
    const [editingAddress, setEditingAddress] = useState<number | 'new' | null>(null);

    if (!userEmail || !client) {
        return (
            <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow mt-10">
                <h2 className="text-2xl font-bold mb-6 text-center">Access Your Profile</h2>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSearch)}>
                        <FormField
                            name="email"
                            label="Enter your email"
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
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-6">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 flex-shrink-0">
                <div className="bg-white shadow rounded-lg p-6 mb-6">
                     <div className="flex flex-col items-center">
                        <div className="h-20 w-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-3xl font-bold mb-4">
                            {client.name.charAt(0)}{client.lastname.charAt(0)}
                        </div>
                        <h2 className="text-lg font-bold text-gray-900">{client.name} {client.lastname}</h2>
                        <p className="text-sm text-gray-500">{client.email}</p>
                     </div>
                </div>
                <nav className="space-y-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md ${activeTab === 'overview' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-900 hover:bg-gray-50'}`}
                    >
                        <Package className="mr-3 h-5 w-5" /> Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('edit')}
                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md ${activeTab === 'edit' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-900 hover:bg-gray-50'}`}
                    >
                        <User className="mr-3 h-5 w-5" /> Edit Profile
                    </button>
                    <button
                        onClick={() => setActiveTab('addresses')}
                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md ${activeTab === 'addresses' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-900 hover:bg-gray-50'}`}
                    >
                        <MapPin className="mr-3 h-5 w-5" /> Addresses
                    </button>
                    <button
                        onClick={() => setActiveTab('bills')}
                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md ${activeTab === 'bills' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-900 hover:bg-gray-50'}`}
                    >
                        <FileText className="mr-3 h-5 w-5" /> Bills
                    </button>
                </nav>
            </div>

            {/* Content Area */}
            <div className="flex-1">
                {/* OVERVIEW / ORDERS */}
                {activeTab === 'overview' && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Order History</h2>
                        {orders.length === 0 ? (
                            <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">No orders found.</div>
                        ) : (
                            orders.map((order: any) => (
                                <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-medium text-indigo-600">Order #{order.id}</h3>
                                            <div className="flex items-center text-sm text-gray-500 mt-1">
                                                <Clock className="w-4 h-4 mr-1" />
                                                {new Date(order.date).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                             <div className="text-lg font-bold text-gray-900 flex items-center justify-end">
                                                <DollarSign className="w-4 h-4" />
                                                {order.total.toFixed(2)}
                                            </div>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                                                {order.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* EDIT PROFILE */}
                {activeTab === 'edit' && (
                    <div className="bg-white shadow rounded-lg p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Profile</h2>
                        <ProfileEditForm client={client} onSubmit={(data) => updateClientMutation.mutate(data)} />
                    </div>
                )}

                {/* ADDRESSES */}
                {activeTab === 'addresses' && (
                    <div className="space-y-4">
                         <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900">My Addresses</h2>
                            <button
                                onClick={() => setEditingAddress('new')}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                            >
                                <Plus className="h-4 w-4 mr-1" /> Add New
                            </button>
                        </div>

                        {editingAddress === 'new' && (
                            <div className="bg-white shadow rounded-lg p-6 mb-6 border-l-4 border-indigo-500">
                                <h3 className="text-lg font-medium mb-4">New Address</h3>
                                <AddressForm
                                    onSubmit={(data) => createAddressMutation.mutate(data)}
                                    onCancel={() => setEditingAddress(null)}
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4">
                            {addresses.map((addr: Address) => (
                                <div key={addr.id} className="bg-white shadow rounded-lg p-6 relative">
                                    {editingAddress === addr.id ? (
                                        <AddressForm
                                            initialData={addr}
                                            onSubmit={(data) => updateAddressMutation.mutate({ id: addr.id, data })}
                                            onCancel={() => setEditingAddress(null)}
                                        />
                                    ) : (
                                        <>
                                            <div className="pr-10">
                                                <h4 className="text-lg font-medium text-gray-900">{addr.street} {addr.number}</h4>
                                                <p className="text-gray-500">{addr.city}</p>
                                            </div>
                                            <div className="absolute top-6 right-6 flex space-x-2">
                                                <button onClick={() => setEditingAddress(addr.id)} className="text-gray-400 hover:text-indigo-600 cursor-pointer">
                                                    <Edit className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => deleteAddressMutation.mutate(addr.id)} className="text-gray-400 hover:text-red-600 cursor-pointer">
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* BILLS */}
                {activeTab === 'bills' && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">My Bills</h2>
                        {bills.length === 0 ? (
                            <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">No bills found.</div>
                        ) : (
                            bills.map((bill: any) => (
                                <div key={bill.id} className="bg-white border border-gray-200 rounded-lg p-6">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900">Bill #{bill.bill_number}</h3>
                                            <p className="text-sm text-gray-500">Date: {bill.date}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold text-gray-900">${bill.total.toFixed(2)}</p>
                                            <p className="text-sm text-gray-500">Payment: {bill.payment_type}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// --- Sub-components for forms ---

function ProfileEditForm({ client, onSubmit }: { client: Client, onSubmit: (data: any) => void }) {
    const methods = useForm({ defaultValues: client });
    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <FormField name="name" label="First Name" rules={{ required: true }} />
                    <FormField name="lastname" label="Last Name" rules={{ required: true }} />
                </div>
                <FormField name="telephone" label="Phone" />
                <div className="flex justify-end">
                    <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
                        <Save className="h-4 w-4 mr-2" /> Save Changes
                    </button>
                </div>
            </form>
        </FormProvider>
    );
}

function AddressForm({ initialData, onSubmit, onCancel }: { initialData?: any, onSubmit: (data: any) => void, onCancel: () => void }) {
    const methods = useForm({ defaultValues: initialData || {} });
    return (
         <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
                <FormField name="street" label="Street" rules={{ required: true }} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField name="number" label="Number" rules={{ required: true }} />
                    <FormField name="city" label="City" rules={{ required: true }} />
                </div>
                <div className="flex justify-end space-x-3">
                    <button type="button" onClick={onCancel} className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
                        Cancel
                    </button>
                    <button type="submit" className="inline-flex items-center px-3 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
                        <Save className="h-4 w-4 mr-2" /> Save Address
                    </button>
                </div>
            </form>
        </FormProvider>
    );
}
