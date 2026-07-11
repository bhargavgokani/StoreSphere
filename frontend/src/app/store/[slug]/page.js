"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Minus, Package, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import api from "@/lib/axios";

export default function PublicStorePage() {
  const { slug } = useParams();
  const router = useRouter();

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ customerName: "", customerEmail: "" });
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const { data } = await api.get(`/public/${slug}`);
        setStore(data.store);
      } catch {
        setNotFound(true);
      }
    };
    if (slug) fetchStore();
  }, [slug]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category !== "all") params.category = category;
        const { data } = await api.get(`/public/${slug}/products`, { params });
        setProducts(data.products);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    if (slug && store) fetchProducts();
  }, [slug, store, search, category]);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(unique);
  }, [products]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const openProductDialog = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };

  const addToCart = (product, qty) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: Math.min(item.quantity + qty, product.stock) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock,
          quantity: qty,
        },
      ];
    });
    setSelectedProduct(null);
  };

  const updateCartQuantity = (productId, qty) => {
    if (qty < 1) return;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(qty, item.stock) }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleCheckoutChange = (e) => {
    setCheckoutForm({ ...checkoutForm, [e.target.name]: e.target.value });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setCheckoutError("");
    setCheckoutLoading(true);

    try {
      await api.post(`/public/${slug}/checkout`, {
        customerName: checkoutForm.customerName,
        customerEmail: checkoutForm.customerEmail,
        items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      });
      setOrderSuccess(true);
      setCart([]);
    } catch (err) {
      setCheckoutError(err.response?.data?.message || "Something went wrong");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const closeCheckoutDialog = () => {
    setCheckoutOpen(false);
    setOrderSuccess(false);
    setCheckoutForm({ customerName: "", customerEmail: "" });
    router.push(`/store/${slug}`);
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 flex flex-col items-center text-center gap-4">
        <h1 className="text-2xl font-bold">Store not found</h1>
        <p className="text-muted-foreground">
          The store you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button render={<Link href="/" />}>Back to Home</Button>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-24 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <p className="text-sm">Loading store...</p>
      </div>
    );
  }

  const accent = store.primaryColor || "#000000";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Store header */}
      <div className="flex flex-col items-center text-center gap-3 mb-10">
        <div className="h-20 w-20 rounded-full bg-muted overflow-hidden relative flex items-center justify-center">
          {store.logo ? (
            <Image src={store.logo} alt={store.name} fill className="object-cover" unoptimized />
          ) : (
            <Package className="size-8 text-muted-foreground" />
          )}
        </div>
        <h1 className="text-3xl font-bold" style={{ color: accent }}>
          {store.name}
        </h1>
        {store.tagline && <p className="text-muted-foreground">{store.tagline}</p>}
      </div>

      {/* Search, filter, cart */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between mb-8">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:max-w-xs"
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="sm:w-48">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          className="relative w-fit sm:ml-4"
          style={{ borderColor: accent, color: accent }}
          onClick={() => setCartOpen(true)}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart
          {cartCount > 0 && (
            <Badge
              className="absolute -top-2 -right-2 h-5 min-w-5 justify-center px-1"
              style={{ backgroundColor: accent }}
            >
              {cartCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Product grid */}
      {loading ? (
        <div className="flex flex-col items-center gap-2 py-20 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          <p className="text-sm">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-20 text-center text-muted-foreground">
          <Package className="size-8" />
          <p>{search || category !== "all" ? "No products match your filters" : "No products yet"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card
              key={product._id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => openProductDialog(product)}
            >
              <CardContent className="pt-4">
                <div className="aspect-[4/3] w-full rounded-md bg-muted overflow-hidden relative mb-3 flex items-center justify-center">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <Package className="size-8 text-muted-foreground" />
                  )}
                </div>
                {product.category && (
                  <Badge
                    variant="secondary"
                    className="mb-2"
                    style={{ color: accent, borderColor: accent }}
                  >
                    {product.category}
                  </Badge>
                )}
                <h3 className="font-medium">{product.name}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-semibold">${product.price.toFixed(2)}</span>
                  <span className="text-sm text-muted-foreground">Stock: {product.stock}</span>
                </div>
                <Button
                  className="w-full mt-3"
                  style={product.stock === 0 ? undefined : { backgroundColor: accent }}
                  disabled={product.stock === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product, 1);
                  }}
                >
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Product details dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedProduct.name}</DialogTitle>
                {selectedProduct.description && (
                  <DialogDescription>{selectedProduct.description}</DialogDescription>
                )}
              </DialogHeader>
              <div className="aspect-square w-full rounded-md bg-muted overflow-hidden relative flex items-center justify-center">
                {selectedProduct.image ? (
                  <Image
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <Package className="size-8 text-muted-foreground" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xl font-semibold">${selectedProduct.price.toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">
                  Stock: {selectedProduct.stock}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Label>Quantity</Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center">{quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setQuantity((q) => Math.min(selectedProduct.stock, q + 1))
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <DialogFooter>
                <Button
                  className="w-full"
                  style={selectedProduct.stock === 0 ? undefined : { backgroundColor: accent }}
                  disabled={selectedProduct.stock === 0}
                  onClick={() => addToCart(selectedProduct, quantity)}
                >
                  Add to Cart
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart sheet */}
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md flex flex-col">
          <SheetHeader>
            <SheetTitle>Your Cart</SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 flex flex-col gap-4">
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-center py-10">Your cart is empty</p>
            ) : (
              cart.map((item) => (
                <div key={item.productId} className="flex gap-3 border-b pb-4">
                  <div className="h-16 w-16 shrink-0 rounded-md bg-muted overflow-hidden relative flex items-center justify-center">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <Package className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 ml-auto text-destructive"
                        onClick={() => removeFromCart(item.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <SheetFooter className="border-t">
              <div className="flex items-center justify-between w-full mb-3">
                <span className="font-medium">Total</span>
                <span className="font-semibold text-lg">${cartTotal.toFixed(2)}</span>
              </div>
              <Button
                className="w-full"
                style={{ backgroundColor: accent }}
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
              >
                Checkout
              </Button>
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>

      {/* Checkout dialog */}
      <Dialog
        open={checkoutOpen}
        onOpenChange={(open) => {
          if (!open) {
            if (orderSuccess) {
              closeCheckoutDialog();
            } else {
              setCheckoutOpen(false);
            }
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          {orderSuccess ? (
            <>
              <DialogHeader>
                <DialogTitle>Order placed successfully!</DialogTitle>
                <DialogDescription>
                  Thank you for your order. We&apos;ll process it shortly.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  className="w-full"
                  style={{ backgroundColor: accent }}
                  onClick={closeCheckoutDialog}
                >
                  Continue Shopping
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Checkout</DialogTitle>
                <DialogDescription>Enter your details to place the order</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCheckout} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="customerName">Name</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    value={checkoutForm.customerName}
                    onChange={handleCheckoutChange}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    name="customerEmail"
                    type="email"
                    value={checkoutForm.customerEmail}
                    onChange={handleCheckoutChange}
                    required
                  />
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Order total</span>
                  <span className="font-semibold text-foreground">${cartTotal.toFixed(2)}</span>
                </div>
                {checkoutError && <p className="text-sm text-destructive">{checkoutError}</p>}
                <DialogFooter>
                  <Button
                    type="submit"
                    className="w-full"
                    style={{ backgroundColor: accent }}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? "Placing order..." : "Place Order"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
