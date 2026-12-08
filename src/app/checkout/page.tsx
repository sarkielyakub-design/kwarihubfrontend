"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, money, type Variant } from "@/lib/api";

type CartLine = {
  uuid: string;
  name: string;
  price: number;
  quantity: number;
};

type CheckoutResponse = {
  payment_reference: string;
  checkout_url: string | null;
};

type PaymentStatus = {
  payment_status: string;
  order_status: string;
};

type CheckoutAttempt = {
  fingerprint: string;
  key: string;
  reference?: string;
  cartSnapshot?: string | null;
  checkoutUrl?: string;
};

const ATTEMPT_KEY = "kwarihub_checkout_attempt";

function readAttempt(): CheckoutAttempt | null {
  try {
    return JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? "null");
  } catch {
    return null;
  }
}

const CART_KEY = "kwarihub_guest_cart";
const TOKEN_KEY = "kwarihub_access_token";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent />
    </Suspense>
  );
}

function CheckoutLoading() {
  return (
    <>
      <Header />
      <main className="checkout-page">
        <p className="eyebrow-pill">SECURE CHECKOUT</p>
        <h1>Loading checkout…</h1>
        <p className="content-lead">
          Preparing your cart and secure payment options.
        </p>
      </main>
      <Footer />
    </>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [variants, setVariants] = useState<Record<string, Variant[]>>({});
  const [selection, setSelection] = useState<Record<string, string>>({});
  const [variantError, setVariantError] = useState("");
  const inFlight = useRef(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus | null>(null);

  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const paymentReturned = searchParams.get("payment");
  const fromApp = searchParams.get("source") === "app";
  const productIds = useMemo(() => cart.map((line) => line.uuid).join(","), [cart]);

  useEffect(() => {
    if (!productIds || fromApp) return;
    const controller = new AbortController();
    Promise.all(productIds.split(",").map(async (uuid) => {
      const result = await api<Variant[]>(`/products/${encodeURIComponent(uuid)}/variants`, {
        skipAuth: true,
        signal: controller.signal,
      });
      return [uuid, result.filter((variant) => variant.is_active && variant.quantity > 0)] as const;
    })).then((entries) => {
      if (!controller.signal.aborted) {
        setVariants(Object.fromEntries(entries));
        setVariantError("");
      }
    }).catch(() => {
      if (!controller.signal.aborted) setVariantError("Could not load product options. Refresh to try again.");
    });
    return () => controller.abort();
  }, [productIds, fromApp]);

  function selectedVariant(uuid: string) {
    const options = variants[uuid] ?? [];
    return options.length === 1 ? options[0] : options.find((option) => option.uuid === selection[uuid]);
  }

  const checkoutCart = cart.map((line) => ({
    ...line,
    variant: selectedVariant(line.uuid),
  }));
  const canCheckout = checkoutCart.length > 0 && checkoutCart.every(
    (line) => line.variant && line.quantity <= line.variant.quantity,
  );

  const total = checkoutCart.reduce(
    (sum, line) => sum + Number(line.variant?.price ?? line.price) * line.quantity,
    0,
  );

  const loadCart = useCallback(() => {
    try {
      const stored: unknown = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]",
      );

      const safeCart: CartLine[] = Array.isArray(stored)
        ? stored
            .filter((line: unknown): line is CartLine => {
              if (!line || typeof line !== "object") return false;

              const item = line as Partial<CartLine>;

              return (
                typeof item.uuid === "string" &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
              );
            })
            .map((line) => ({
              uuid: line.uuid,
              name: line.name,
              price: Number(line.price),
              quantity: Number(line.quantity),
            }))
        : [];

      setCart(safeCart);
    } catch {
      setCart([]);
    }
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const signedIn = Boolean(localStorage.getItem(TOKEN_KEY));
      setSignedIn(signedIn);
      loadCart();
      setReady(true);
      const pendingReference = readAttempt()?.reference;
      if (!window.location.search && pendingReference && signedIn) {
        router.replace(`/checkout?reference=${encodeURIComponent(pendingReference)}`);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [loadCart, router]);

  useEffect(() => {
    if (!reference || fromApp || !signedIn) return;

    const ref = reference;
    let cancelled = false;

    async function verifyReturn() {
      try {
        const result = await api<PaymentStatus>(
          `/payments/verify/${encodeURIComponent(ref)}`,
        );
        if (cancelled) return;

        setPaymentStatus(result);
        const attempt = readAttempt();
        const matches = attempt?.reference === ref;

        if (result.payment_status === "PAID") {
          if (matches && localStorage.getItem(CART_KEY) === attempt.cartSnapshot) {
            localStorage.removeItem(CART_KEY);
            setCart([]);
          }
          if (matches) sessionStorage.removeItem(ATTEMPT_KEY);
          setNotice("Payment verified. Your order has been paid.");
        } else if (["FAILED", "CANCELLED"].includes(result.payment_status)) {
          if (matches) sessionStorage.removeItem(ATTEMPT_KEY);
          setNotice("Payment did not complete. You can try checkout again.");
        } else {
          if (matches && attempt.checkoutUrl) {
            const destination = new URL(attempt.checkoutUrl);
            if (destination.origin === "https://checkout.paystack.com") setResumeUrl(destination.href);
          }
          setNotice("Your payment is awaiting confirmation. Refresh to check again.");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify payment.",
          );
        }
      }
    }

    void verifyReturn();

    return () => {
      cancelled = true;
    };
  }, [reference, fromApp, signedIn]);

  function changeQuantity(uuid: string, quantity: number) {
    const next = cart
      .map((line) =>
        line.uuid === uuid ? { ...line, quantity } : line,
      )
      .filter((line) => line.quantity > 0);

    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
    setError("");
  }

  async function startCheckout() {
    setError("");
    setNotice("");

    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.push("/account?next=%2Fcheckout");
      return;
    }

    if (inFlight.current) return;

    if (!canCheckout) {
      setError("Select an available option and quantity for each item.");
      return;
    }

    if (shippingAddress.trim().length < 10) {
      setError("Enter a complete delivery address.");
      return;
    }

    inFlight.current = true;
    setSubmitting(true);

    try {
      const request = {
        shipping_address: shippingAddress.trim(),
        redirect_url: new URL("/checkout", window.location.origin).href,
        items: checkoutCart.map((line) => ({
          variant_uuid: line.variant!.uuid,
          quantity: line.quantity,
        })).sort((a, b) => a.variant_uuid.localeCompare(b.variant_uuid)),
      };
      const digest = await crypto.subtle.digest(
        "SHA-256", new TextEncoder().encode(JSON.stringify(request)),
      );
      const fingerprint = Array.from(new Uint8Array(digest), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      const previous = readAttempt();
      const key = previous?.fingerprint === fingerprint ? previous.key : crypto.randomUUID();
      const attempt: CheckoutAttempt = {
        fingerprint,
        key,
        cartSnapshot: localStorage.getItem(CART_KEY),
      };
      sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));

      const result = await api<CheckoutResponse>("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ ...request, idempotency_key: key }),
      });

      attempt.reference = result.payment_reference;
      sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
      if (!result.checkout_url) {
        router.replace(`/checkout?reference=${encodeURIComponent(result.payment_reference)}`);
        return;
      }

      const destination = new URL(result.checkout_url);
      if (destination.origin !== "https://checkout.paystack.com") {
        throw new Error("The payment URL returned by the server is invalid.");
      }

      attempt.checkoutUrl = destination.href;
      sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
      window.location.assign(destination.href);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while starting checkout.",
      );
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const returnNotice = fromApp
    ? "Return to the KwariHub app and tap Check payment status."
    : !reference && paymentReturned
      ? "Check your orders for the current payment status."
      : notice;

  return (
    <>
      <Header />

      <main className="checkout-page">
        <p className="eyebrow-pill">SECURE CHECKOUT</p>

        <h1>
          {signedIn
            ? "Review your order."
            : "Your next order starts here."}
        </h1>

        <p className="content-lead">
          Review your fabrics, provide your delivery address, and
          continue to secure payment.
        </p>

        {returnNotice && (
          <div className="form-notice" role="status">
            {returnNotice}
            {paymentStatus?.order_status && (
              <p>Order status: {paymentStatus.order_status}</p>
            )}
            {reference && paymentStatus?.payment_status === "PENDING" && (
              <button type="button" onClick={() => window.location.reload()}>
                Check payment status
              </button>
            )}
            {paymentStatus?.payment_status === "PENDING" && resumeUrl && (
              <p><a href={resumeUrl}>Reopen Paystack checkout</a></p>
            )}
          </div>
        )}

        {(error || variantError) && (
          <div className="checkout-error" role="alert">
            {error || variantError}
          </div>
        )}

        {fromApp ? null : reference && !signedIn ? (
          <Link href={`/account?next=${encodeURIComponent(`/checkout?reference=${encodeURIComponent(reference)}`)}`}>
            Sign in to check payment
          </Link>
        ) : reference && (!paymentStatus || !["PAID", "FAILED", "CANCELLED"].includes(paymentStatus.payment_status)) ? null : !ready ? (
          <div className="catalogue-state">Loading your cart…</div>
        ) : cart.length === 0 ? (
          <div className="empty-cart">
            <span>＋</span>
            <h2>Your cart is empty</h2>
            <p>Explore the catalogue and add products you like.</p>
            <Link className="button-primary" href="/shop">
              Browse products →
            </Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <section className="cart-lines">
              <h2>Your items ({cart.length})</h2>

              {checkoutCart.map((line) => (
                <article className="cart-line" key={line.uuid}>
                  <div className="cart-line-mark">KH</div>

                  <div className="cart-line-info">
                    <Link
                      href={`/products/${encodeURIComponent(line.uuid)}`}
                    >
                      {line.name}
                    </Link>

                    {(variants[line.uuid]?.length ?? 0) > 1 && (
                      <label>
                        Product option
                        <select
                          value={line.variant?.uuid ?? ""}
                          disabled={submitting}
                          onChange={(event) => setSelection({
                            ...selection,
                            [line.uuid]: event.target.value,
                          })}
                        >
                          <option value="">Choose an option</option>
                          {variants[line.uuid].map((variant) => (
                            <option key={variant.uuid} value={variant.uuid}>
                              {[variant.color, variant.size, variant.material].filter(Boolean).join(" / ") || variant.sku}
                              {" · "}{money(variant.price)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <strong>{money(line.variant?.price ?? line.price)}</strong>
                    {variants[line.uuid]?.length === 0 && <p>Currently unavailable</p>}
                    {line.variant && line.quantity > line.variant.quantity && (
                      <p>Only {line.variant.quantity} available</p>
                    )}

                    <div className="quantity-control">
                      <button
                        type="button"
                        onClick={() =>
                          changeQuantity(line.uuid, line.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${line.name}`}
                        disabled={submitting}
                      >
                        −
                      </button>

                      <span>{line.quantity}</span>

                      <button
                        type="button"
                        onClick={() =>
                          changeQuantity(line.uuid, line.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${line.name}`}
                        disabled={submitting}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-line-end">
                    <strong>
                      {money(Number(line.variant?.price ?? line.price) * line.quantity)}
                    </strong>

                    <button
                      type="button"
                      className="remove-line"
                      onClick={() => changeQuantity(line.uuid, 0)}
                      disabled={submitting}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}

              <div className="shipping-section">
                <h2>Delivery details</h2>

                <label htmlFor="shippingAddress">
                  Full delivery address
                </label>

                <textarea
                  id="shippingAddress"
                  value={shippingAddress}
                  onChange={(event) =>
                    setShippingAddress(event.target.value)
                  }
                  placeholder="House number, street, area, city, state..."
                  rows={4}
                  minLength={10}
                  maxLength={500}
                  required
                  disabled={submitting}
                />

                <p className="muted-note">
                  Enter the address where you want your order delivered.
                </p>
              </div>
            </section>

            <aside className="order-summary">
              <h2>Order summary</h2>

              <div>
                <span>Subtotal</span>
                <strong>{money(total)}</strong>
              </div>

              <div>
                <span>Delivery</span>
                <span>Confirmed by the server</span>
              </div>

              <div className="summary-total">
                <span>Subtotal before delivery</span>
                <strong>{money(total)}</strong>
              </div>

              {!signedIn ? (
                <Link
                  className="button-primary account-submit"
                  href="/account?next=%2Fcheckout"
                >
                  Sign in to continue →
                </Link>
              ) : (
                <button
                  type="button"
                  className="button-primary account-submit"
                  onClick={startCheckout}
                  disabled={submitting || !canCheckout}
                >
                  {submitting
                    ? "Connecting to Paystack…"
                    : "Continue to secure payment →"}
                </button>
              )}

              <p className="muted-note">
                Your final amount, delivery fee, stock availability,
                and payment status must be confirmed by KwariHub&apos;s
                server. Your order is not paid until the backend
                verifies the transaction.
              </p>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

function Header() {
  return (
    <header className="public-header">
      <Link href="/" className="public-brand">
        <span className="brand-symbol">K</span>
        <span>
          Kwari<span className="brand-accent">Hub</span>
        </span>
      </Link>

      <nav className="public-nav">
        <Link href="/shop">Shop fabrics</Link>
        <Link href="/about">About</Link>
        <Link href="/support">Customer support</Link>
      </nav>

      <div className="public-header-actions">
        <Link className="header-login" href="/account">
          My account
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="public-footer">
      <Link href="/" className="public-brand">
        <span className="brand-symbol">K</span>
        <span>
          Kwari<span className="brand-accent">Hub</span>
        </span>
      </Link>

      <p>
        The digital textile marketplace for discovering products
        and connecting the market.
      </p>

      <div className="footer-links">
        <Link href="/shop">Shop</Link>
        <Link href="/about">About us</Link>
        <Link href="/support">Customer support</Link>
        <Link href="/vendor">Vendor portal</Link>
      </div>

      <small>
        © {new Date().getFullYear()} KwariHub. All rights reserved.
      </small>
    </footer>
  );
}