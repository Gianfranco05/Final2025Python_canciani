import { Link } from 'react-router-dom';
import { Package, Tags, Users, MapPin, ShoppingCart, Receipt, Star } from 'lucide-react';

const stats = [
    { name: 'Products', href: '/admin/products', icon: Package, color: 'bg-blue-500' },
    { name: 'Categories', href: '/admin/categories', icon: Tags, color: 'bg-green-500' },
    { name: 'Clients', href: '/admin/clients', icon: Users, color: 'bg-yellow-500' },
    { name: 'Addresses', href: '/admin/addresses', icon: MapPin, color: 'bg-red-500' },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart, color: 'bg-indigo-500' },
    { name: 'Bills', href: '/admin/bills', icon: Receipt, color: 'bg-pink-500' },
    { name: 'Reviews', href: '/admin/reviews', icon: Star, color: 'bg-purple-500' },
];

export function Dashboard() {
    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Overview</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((item) => (
                    <Link key={item.name} to={item.href} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <item.icon className={`h-12 w-12 text-white p-2 rounded-md ${item.color}`} aria-hidden="true" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                                        <dd className="text-lg font-medium text-gray-900">Manage {item.name}</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 px-5 py-3">
                            <div className="text-sm">
                                <span className="font-medium text-indigo-600 hover:text-indigo-500">View all</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
