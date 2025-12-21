import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { FormField } from '../../components/FormField';
import { clientService, addressService, billService, orderService, orderDetailService } from '../../api/services';
import { DeliveryMethod, PaymentType, Status } from '../../types';
import { toast } from 'sonner';

export function Checkout() {
    const { items, total, clearCart } = useCart();
    const navigate = useNavigate();
    const methods = useForm(); // We'll manage a complex form state here
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // State to hold IDs as we progress
    const [clientId, setClientId] = useState<number | null>(null);
    const [addressId, setAddressId] = useState<number | null>(null);

    const onSubmitUser = async (data: any) => {
        setLoading(true);
        try {
            // Check if user exists (mock check by just trying to create and catching error if unique constraint,
            // OR strictly speaking we should have a lookup.
            // Since we don't have a search endpoint easily exposed without listing all, we will LIST all and find.
            // Not scalable but fits "consume all endpoints" requirement in a simple way.

            const allClients = await clientService.getAll();
            const existing = allClients.find((c: any) => c.email === data.email);

            if (existing) {
                setClientId(existing.id);
                toast.success('Welcome back!');
                setStep(2);
            } else {
                const newClient = await clientService.create(data);
                setClientId(newClient.id);
                toast.success('Account created!');
                setStep(2);
            }
        } catch (error) {
            toast.error('Error processing user details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const onSubmitAddress = async (data: any) => {
        setLoading(true);
        try {
            if (!clientId) return;
            // Create address linked to client
            const newAddr = await addressService.create({ ...data, client_id: clientId });
            setAddressId(newAddr.id);
            setStep(3);
        } catch (error) {
            toast.error('Error saving address');
        } finally {
            setLoading(false);
        }
    };

    const onSubmitOrder = async (data: any) => {
        setLoading(true);
        try {
            if (!clientId) return; // addressId is optional for logic but required for flow

            // 1. Create Bill
            const bill = await billService.create({
                bill_number: `BILL-${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                total: total,
                payment_type: Number(data.payment_type),
                client_id: clientId,
                discount: 0
            });

            // 2. Create Order
            const order = await orderService.create({
                date: new Date().toISOString(),
                total: total,
                delivery_method: Number(data.delivery_method),
                status: Status.PENDING,
                client_id: clientId,
                bill_id: bill.id
            });

            // 3. Create Order Details
            for (const item of items) {
                await orderDetailService.create({
                    quantity: item.quantity,
                    product_id: item.id,
                    order_id: order.id,
                    price: item.price
                });
            }

            toast.success('Order placed successfully!');
            clearCart();
            navigate('/profile'); // Redirect to profile to see order
        } catch (error) {
            console.error(error);
            toast.error('Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) return <div className="p-8 text-center">Cart is empty</div>;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow">
            <div className="mb-8 flex justify-between items-center text-sm font-medium text-gray-500">
                <span className={step >= 1 ? 'text-indigo-600' : ''}>1. Identification</span>
                <span className={step >= 2 ? 'text-indigo-600' : ''}>2. Address</span>
                <span className={step >= 3 ? 'text-indigo-600' : ''}>3. Payment</span>
            </div>

            <FormProvider {...methods}>
                {step === 1 && (
                    <form onSubmit={methods.handleSubmit(onSubmitUser)}>
                        <h2 className="text-xl font-bold mb-4">Who are you?</h2>
                        <FormField name="email" label="Email" type="email" rules={{ required: 'Email is required' }} />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField name="name" label="First Name" rules={{ required: 'Name is required' }} />
                            <FormField name="lastname" label="Last Name" rules={{ required: 'Last name is required' }} />
                        </div>
                        <FormField name="telephone" label="Phone" />
                        <button disabled={loading} type="submit" className="w-full bg-indigo-600 text-white py-2 rounded mt-4">
                            {loading ? 'Processing...' : 'Next'}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={methods.handleSubmit(onSubmitAddress)}>
                        <h2 className="text-xl font-bold mb-4">Where to deliver?</h2>
                        <FormField name="street" label="Street" rules={{ required: 'Street is required' }} />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField name="number" label="Number" rules={{ required: 'Number is required' }} />
                            <FormField name="city" label="City" rules={{ required: 'City is required' }} />
                        </div>
                        <button disabled={loading} type="submit" className="w-full bg-indigo-600 text-white py-2 rounded mt-4">
                            {loading ? 'Saving...' : 'Next'}
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={methods.handleSubmit(onSubmitOrder)}>
                        <h2 className="text-xl font-bold mb-4">Payment & Delivery</h2>
                        <FormField
                            name="payment_type"
                            label="Payment Method"
                            type="select"
                            options={[
                                { label: 'Cash', value: PaymentType.CASH },
                                { label: 'Card', value: PaymentType.CARD },
                                { label: 'Debit', value: PaymentType.DEBIT },
                                { label: 'Credit', value: PaymentType.CREDIT },
                                { label: 'Bank Transfer', value: PaymentType.BANK_TRANSFER },
                            ]}
                            rules={{ required: true }}
                        />
                        <FormField
                            name="delivery_method"
                            label="Delivery Method"
                            type="select"
                            options={[
                                { label: 'Home Delivery', value: DeliveryMethod.HOME_DELIVERY },
                                { label: 'Drive Thru', value: DeliveryMethod.DRIVE_THRU },
                                { label: 'On Hand', value: DeliveryMethod.ON_HAND },
                            ]}
                            rules={{ required: true }}
                        />

                        <div className="mt-6 bg-gray-50 p-4 rounded">
                            <div className="flex justify-between text-lg font-bold">
                                <span>Total to Pay:</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                        </div>

                        <button disabled={loading} type="submit" className="w-full bg-green-600 text-white py-3 rounded mt-4 font-bold text-lg hover:bg-green-700 cursor-pointer">
                            {loading ? 'Placing Order...' : 'Place Order'}
                        </button>
                    </form>
                )}
            </FormProvider>
        </div>
    );
}
