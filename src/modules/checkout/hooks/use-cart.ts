import { useCartStore } from "../store/use-cart-store";

export const useCart = (tenangSlug: string) => {
  const {
    getCartByTenant,
    addProduct,
    removeProduct,
    clearAllCarts,
    clearCart,
  } = useCartStore();

  const productIds = getCartByTenant(tenangSlug);

  const toogleProduct = (productId: string) => {
    if (productIds.includes(productId)) {
      removeProduct(tenangSlug, productId);
    } else {
      addProduct(tenangSlug, productId);
    }
  };

  const isProductInCart = (productId: string) => {
    return productIds.includes(productId);
  };

  const clearTenantCart = () => {
    clearCart(tenangSlug);
  };
  return {
    productIds,
    addProduct: (productId: string) => addProduct(tenangSlug, productId),
    removeProduct: (productId: string) => removeProduct(tenangSlug, productId),
    clearCart: clearTenantCart,
    clearAllCarts,
    toogleProduct,
    isProductInCart,
    totalItems: productIds.length,
  };
};
