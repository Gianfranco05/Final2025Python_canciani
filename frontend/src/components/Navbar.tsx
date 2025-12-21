import { Link } from 'react-router-dom';
import { ShoppingCart, User, Package, Home, Settings } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { items } = useCart();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center text-indigo-600 font-bold text-xl">
              <Package className="h-6 w-6 mr-2" />
              E-Shop
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link to="/" className="text-gray-900 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <Home className="w-4 h-4 mr-1" /> Home
              </Link>
              <Link to="/shop" className="text-gray-900 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                Shop
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <Link to="/admin" className="hidden md:flex items-center text-gray-700 hover:text-indigo-600 text-sm font-medium px-3 py-1 rounded hover:bg-gray-100 transition-colors">
                <Settings className="w-4 h-4 mr-1" />
                Admin Panel
             </Link>
             <Link to="/profile" className="text-gray-500 hover:text-indigo-600 p-2">
                <User className="h-6 w-6" />
             </Link>
             <Link to="/cart" className="text-gray-500 hover:text-indigo-600 p-2 relative">
                <ShoppingCart className="h-6 w-6" />
                {itemCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {itemCount}
                    </span>
                )}
             </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
