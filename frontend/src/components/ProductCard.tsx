import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`Added ${product.name} to cart`);
  };

  return (
    <div className="group relative bg-white border border-gray-200 rounded-lg flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-h-1 aspect-w-1 bg-gray-200 group-hover:opacity-75 sm:aspect-none sm:h-48 relative">
        <div className="flex items-center justify-center h-full w-full bg-indigo-50 text-indigo-200 text-4xl font-bold">
            {/* Placeholder for image */}
            {product.name.charAt(0)}
        </div>
      </div>
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
            <h3 className="text-sm font-medium text-gray-900">
                <Link to={`/shop/${product.id}`}>
                    <span aria-hidden="true" className="absolute inset-0" />
                    {product.name}
                </Link>
            </h3>
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                Category: {product.category_id} {/* Ideally we map this to name */}
            </p>
        </div>
        <div className="mt-4 flex justify-between items-center">
             <p className="text-lg font-medium text-gray-900">${product.price.toFixed(2)}</p>
             <button
                onClick={handleAddToCart}
                className="relative z-10 bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 transition-colors cursor-pointer"
                title="Add to cart"
             >
                <ShoppingCart className="w-4 h-4" />
             </button>
        </div>
      </div>
    </div>
  );
}
