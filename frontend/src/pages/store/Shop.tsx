import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productService, categoryService } from '../../api/services';
import { ProductCard } from '../../components/ProductCard';

export function Shop() {
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

    const { data: products = [], isLoading: loadingProducts } = useQuery({
        queryKey: ['products'],
        queryFn: () => productService.getAll()
    });

    const { data: categories = [], isLoading: loadingCategories } = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoryService.getAll()
    });

    const filteredProducts = selectedCategory
        ? products.filter(p => p.category_id === selectedCategory)
        : products;

    if (loadingProducts || loadingCategories) return <div>Loading...</div>;

    return (
        <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters */}
            <div className="w-full md:w-64 flex-shrink-0">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Categories</h3>
                <div className="space-y-2">
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={`block w-full text-left px-3 py-2 rounded-md text-sm ${
                            selectedCategory === null
                            ? 'bg-indigo-100 text-indigo-700 font-medium'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        All Products
                    </button>
                    {categories.map(category => (
                         <button
                            key={category.id}
                            onClick={() => setSelectedCategory(category.id)}
                            className={`block w-full text-left px-3 py-2 rounded-md text-sm ${
                                selectedCategory === category.id
                                ? 'bg-indigo-100 text-indigo-700 font-medium'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            <div className="flex-1">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                        {selectedCategory
                            ? categories.find(c => c.id === selectedCategory)?.name
                            : 'All Products'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {filteredProducts.length} results
                    </p>
                </div>

                {filteredProducts.length === 0 ? (
                     <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500">No products found in this category.</p>
                     </div>
                ) : (
                    <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 lg:grid-cols-3 xl:gap-x-8">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
