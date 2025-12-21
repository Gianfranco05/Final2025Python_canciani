import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService, reviewService } from '../../api/services';
import { useCart } from '../../context/CartContext';
import { ShoppingCart, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import type { Review } from '../../types';

export function ProductDetail() {
    const { id } = useParams<{ id: string }>();
    const { addToCart } = useCart();
    const queryClient = useQueryClient();
    const { register, handleSubmit, reset } = useForm<Review>();

    const { data: product, isLoading: loadingProduct } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productService.getOne(Number(id)),
        enabled: !!id
    });

    const { data: reviews = [], isLoading: loadingReviews } = useQuery({
        queryKey: ['reviews'], // We fetch all because API doesn't support filtering by product yet?
        queryFn: async () => {
             const all = await reviewService.getAll();
             return all.filter(r => r.product_id === Number(id));
        },
        enabled: !!id
    });

    const createReview = useMutation({
        mutationFn: reviewService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews'] });
            toast.success('Review added successfully');
            reset();
        },
        onError: () => toast.error('Failed to add review')
    });

    const onReviewSubmit = (data: Review) => {
        if (!product) return;
        createReview.mutate({
            ...data,
            rating: Number(data.rating),
            product_id: product.id
        });
    };

    if (loadingProduct || !product) return <div>Loading...</div>;

    const handleAddToCart = () => {
        addToCart(product);
        toast.success(`Added ${product.name} to cart`);
    };

    return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="md:flex">
                <div className="md:flex-shrink-0 md:w-1/2 bg-gray-100 flex items-center justify-center min-h-[400px]">
                    <span className="text-9xl text-indigo-200 font-bold">{product.name.charAt(0)}</span>
                </div>
                <div className="p-8 md:w-1/2 flex flex-col">
                    <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">Product</div>
                    <h1 className="mt-1 text-3xl font-extrabold text-gray-900 sm:text-4xl">{product.name}</h1>
                    <div className="mt-4">
                        <span className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                    </div>
                    <p className="mt-4 text-gray-500 text-lg">
                        Stock: {product.stock} units available.
                    </p>

                    <div className="mt-8">
                        <button
                            onClick={handleAddToCart}
                            className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10 cursor-pointer"
                        >
                            <ShoppingCart className="w-6 h-6 mr-2" /> Add to Cart
                        </button>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="border-t border-gray-200 p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h3>

                <div className="space-y-6 mb-10">
                    {reviews.length === 0 ? (
                        <p className="text-gray-500 italic">No reviews yet. Be the first to review!</p>
                    ) : (
                        reviews.map(review => (
                            <div key={review.id} className="bg-gray-50 p-4 rounded-lg">
                                <div className="flex items-center mb-2">
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                                        ))}
                                    </div>
                                    <span className="ml-2 text-sm text-gray-600 font-medium">{review.rating}/5</span>
                                </div>
                                <p className="text-gray-700">{review.comment}</p>
                            </div>
                        ))
                    )}
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Write a Review</h4>
                    <form onSubmit={handleSubmit(onReviewSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Rating</label>
                            <select
                                {...register('rating', { required: true, min: 1, max: 5 })}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                            >
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Comment</label>
                            <textarea
                                {...register('comment', { required: true, minLength: 10 })}
                                rows={3}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                placeholder="Tell us what you think..."
                            />
                        </div>
                        <button
                            type="submit"
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                        >
                            Submit Review
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
