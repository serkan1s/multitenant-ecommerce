import { useCallback } from "react";
import { useShallow } from "zustand/react/shallow";
import { useCartStore } from "../store/use-cart-store";

export const useCart = (tenangSlug: string) => {
  const addProduct = useCartStore((state) => state.addProduct);
  const removeProduct = useCartStore((state) => state.removeProduct);
  const clearCart = useCartStore((state) => state.clearCart);
  const clearAllCarts = useCartStore((state) => state.clearAllCarts);

  const productIds = useCartStore(
    useShallow((state) => state.tenantCarts[tenangSlug]?.productIds || [])
  );

  const toogleProduct = useCallback(
    (productId: string) => {
      if (productIds.includes(productId)) {
        removeProduct(tenangSlug, productId);
      } else {
        addProduct(tenangSlug, productId);
      }
    },
    [addProduct, removeProduct, productIds, tenangSlug]
  );

  const isProductInCart = useCallback(
    (productId: string) => {
      return productIds.includes(productId);
    },
    [productIds]
  );

  const clearTenantCart = useCallback(() => {
    clearCart(tenangSlug);
  }, [tenangSlug, clearCart]);

  const handleAddProduct = useCallback(
    (productId: string) => {
      addProduct(tenangSlug, productId);
    },
    [tenangSlug, addProduct]
  );
  const handleRemoveProduct = useCallback(
    (productId: string) => {
      removeProduct(tenangSlug, productId);
    },
    [tenangSlug, removeProduct]
  );

  return {
    productIds,
    addProduct: handleAddProduct,
    removeProduct: handleRemoveProduct,
    clearCart: clearTenantCart,
    clearAllCarts,
    toogleProduct,
    isProductInCart,
    totalItems: productIds.length,
  };
};
