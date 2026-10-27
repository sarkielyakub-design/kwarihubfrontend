
"use client";

import { useCallback, useEffect, useState } from "react";
import { money, dateTime } from "@/lib/api";

async function adminApi<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(path, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to connect to KwariHub. Check your internet connection.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const detail = data?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : typeof data?.message === "string"
          ? data.message
          : `Request failed (${response.status}).`;

    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  if (!text) return undefined as T;

  return JSON.parse(text) as T;
}

type PromotionType = "banner" | "discount" | "coupon";
type DiscountType = "percentage" | "fixed";

type Promotion = {
  id: number;
  uuid?: string;
  title: string;
  description?: string | null;
  banner_url?: string | null;
  promotion_type: PromotionType;
  discount_type?: DiscountType | null;
  discount_value?: number | string | null;
  coupon_code?: string | null;
  product_id?: number | null;
  category_id?: number | null;
  minimum_order_amount?: number | string | null;
  maximum_discount_amount?: number | string | null;
  usage_limit?: number | null;
  usage_count?: number;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active: boolean;
  is_deleted?: boolean;
};

type FormState = {
  title: string;
  description: string;
  banner_url: string;
  promotion_type: PromotionType;
  discount_type: DiscountType;
  discount_value: string;
  coupon_code: string;
  product_id: string;
  category_id: string;
  minimum_order_amount: string;
  maximum_discount_amount: string;
  usage_limit: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
};

const initialForm: FormState = {
  title: "",
  description: "",
  banner_url: "",
  promotion_type: "coupon",
  discount_type: "percentage",
  discount_value: "10",
  coupon_code: "",
  product_id: "",
  category_id: "",
  minimum_order_amount: "0",
  maximum_discount_amount: "",
  usage_limit: "",
  starts_at: "",
  ends_at: "",
  is_active: false,
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}

function localDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 16);
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function PromotionsWorkspace() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [form, setForm] = useState<FormState>({ ...initialForm });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadPromotions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await adminApi<
        Promotion[] | { data?: Promotion[]; items?: Promotion[] }
      >("/api/admin/promotions/admin/list");

      const records = Array.isArray(result)
        ? result
        : result.data ?? result.items;

      if (!Array.isArray(records)) {
        throw new Error(
          "Unexpected response from the promotions API.",
        );
      }

      setPromotions(records);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPromotions();
  }, [loadPromotions]);

  function change<K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm({ ...initialForm });
    setEditingId(null);
  }

  function startEditing(item: Promotion) {
    setEditingId(item.id);
    setForm({
      title: item.title ?? "",
      description: item.description ?? "",
      banner_url: item.banner_url ?? "",
      promotion_type: item.promotion_type,
      discount_type: item.discount_type ?? "percentage",
      discount_value: String(item.discount_value ?? 10),
      coupon_code: item.coupon_code ?? "",
      product_id:
        item.product_id == null ? "" : String(item.product_id),
      category_id:
        item.category_id == null ? "" : String(item.category_id),
      minimum_order_amount: String(
        item.minimum_order_amount ?? 0,
      ),
      maximum_discount_amount:
        item.maximum_discount_amount == null
          ? ""
          : String(item.maximum_discount_amount),
      usage_limit:
        item.usage_limit == null ? "" : String(item.usage_limit),
      starts_at: localDateTime(item.starts_at),
      ends_at: localDateTime(item.ends_at),
      is_active: item.is_active,
    });

    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildPayload() {
    const hasDiscount = form.promotion_type !== "banner";

    return {
      title: form.title.trim(),
      description: form.description.trim() || null,
      banner_url: form.banner_url.trim() || null,
      promotion_type: form.promotion_type,
      discount_type: hasDiscount ? form.discount_type : null,
      discount_value: hasDiscount
        ? Number(form.discount_value)
        : null,
      coupon_code:
        form.promotion_type === "coupon"
          ? form.coupon_code.trim().toUpperCase()
          : null,
      product_id: form.product_id
        ? Number(form.product_id)
        : null,
      category_id: form.category_id
        ? Number(form.category_id)
        : null,
      minimum_order_amount: Number(
        form.minimum_order_amount || 0,
      ),
      maximum_discount_amount: form.maximum_discount_amount
        ? Number(form.maximum_discount_amount)
        : null,
      usage_limit: form.usage_limit
        ? Number(form.usage_limit)
        : null,
      starts_at: form.starts_at
        ? new Date(form.starts_at).toISOString()
        : null,
      ends_at: form.ends_at
        ? new Date(form.ends_at).toISOString()
        : null,
      is_active: form.is_active,
    };
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.title.trim()) {
      setError("Promotion title is required.");
      return;
    }

    if (form.promotion_type !== "banner") {
      const discount = Number(form.discount_value);

      if (!Number.isFinite(discount) || discount <= 0) {
        setError("Enter a discount greater than zero.");
        return;
      }

      if (
        form.discount_type === "percentage" &&
        discount > 100
      ) {
        setError("Percentage discount cannot exceed 100%.");
        return;
      }
    }

    if (
      form.promotion_type === "coupon" &&
      !form.coupon_code.trim()
    ) {
      setError("Coupon code is required.");
      return;
    }

    if (
      form.starts_at &&
      form.ends_at &&
      new Date(form.ends_at) <= new Date(form.starts_at)
    ) {
      setError("The end date must be later than the start date.");
      return;
    }

    if (
      form.product_id &&
      (!Number.isInteger(Number(form.product_id)) ||
        Number(form.product_id) <= 0)
    ) {
      setError("Product ID must be a positive whole number.");
      return;
    }

    if (
      form.category_id &&
      (!Number.isInteger(Number(form.category_id)) ||
        Number(form.category_id) <= 0)
    ) {
      setError("Category ID must be a positive whole number.");
      return;
    }

    if (
      form.usage_limit &&
      (!Number.isInteger(Number(form.usage_limit)) ||
        Number(form.usage_limit) <= 0)
    ) {
      setError("Usage limit must be a positive whole number.");
      return;
    }

    setSaving(true);

    try {
      const payload = buildPayload();

      if (editingId !== null) {
        await adminApi(`/api/admin/promotions/admin/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Promotion updated successfully.");
      } else {
        await adminApi("/api/admin/promotions/admin", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Promotion created successfully.");
      }

      resetForm();
      await loadPromotions();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(
    item: Promotion,
    action: "publish" | "pause",
  ) {
    setBusyId(item.id);
    setError("");
    setNotice("");

    try {
      await adminApi(
        `/api/admin/promotions/admin/${item.id}/${action}`,
        { method: "PATCH" },
      );

      setNotice(
        action === "publish"
          ? "Promotion published successfully."
          : "Promotion paused successfully.",
      );

      await loadPromotions();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusyId(null);
    }
  }

  async function deletePromotion(item: Promotion) {
    const confirmed = window.confirm(
      `Delete promotion "${item.title}"?`,
    );

    if (!confirmed) return;

    setBusyId(item.id);
    setError("");
    setNotice("");

    try {
      await adminApi(`/promotions/admin/${item.id}`, {
        method: "DELETE",
      });

      if (editingId === item.id) resetForm();

      setNotice("Promotion deleted successfully.");
      await loadPromotions();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusyId(null);
    }
  }

  const filtered = promotions.filter((item) => {
    const term = search.trim().toLowerCase();

    return (
      !term ||
      item.title.toLowerCase().includes(term) ||
      (item.coupon_code ?? "").toLowerCase().includes(term) ||
      item.promotion_type.toLowerCase().includes(term)
    );
  });

  const activeCount = promotions.filter(
    (item) => item.is_active && !item.is_deleted,
  ).length;

  const couponCount = promotions.filter(
    (item) => item.promotion_type === "coupon",
  ).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            KwariHub marketplace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Promotions & Coupons
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create and manage discounts, banners and coupon codes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadPromotions()}
          disabled={loading}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Refreshingâ€¦" : "Refresh"}
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total promotions" value={promotions.length} />
        <StatCard label="Active promotions" value={activeCount} />
        <StatCard label="Coupon campaigns" value={couponCount} />
      </div>

      <form
        onSubmit={submit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            {editingId === null
              ? "Create a promotion"
              : `Edit promotion #${editingId}`}
          </h2>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-semibold text-slate-600 underline"
            >
              Cancel editing
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Promotion title">
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => change("title", e.target.value)}
              placeholder="Weekend textile sale"
              required
            />
          </Field>

          <Field label="Promotion type">
            <select
              className={inputClass}
              value={form.promotion_type}
              onChange={(e) =>
                change(
                  "promotion_type",
                  e.target.value as PromotionType,
                )
              }
            >
              <option value="coupon">Coupon</option>
              <option value="discount">General discount</option>
              <option value="banner">Banner</option>
            </select>
          </Field>

          <Field label="Description">
            <textarea
              className={inputClass}
              rows={3}
              value={form.description}
              onChange={(e) => change("description", e.target.value)}
              placeholder="Describe this promotion"
            />
          </Field>

          <Field label="Banner image URL (optional)">
            <input
              className={inputClass}
              type="url"
              value={form.banner_url}
              onChange={(e) => change("banner_url", e.target.value)}
              placeholder="https://example.com/banner.jpg"
            />
          </Field>

          {form.promotion_type !== "banner" && (
            <>
              <Field label="Discount type">
                <select
                  className={inputClass}
                  value={form.discount_type}
                  onChange={(e) =>
                    change(
                      "discount_type",
                      e.target.value as DiscountType,
                    )
                  }
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed amount (NGN)</option>
                </select>
              </Field>

              <Field
                label={
                  form.discount_type === "percentage"
                    ? "Discount percentage"
                    : "Discount amount (NGN)"
                }
              >
                <input
                  className={inputClass}
                  type="number"
                  min="0.01"
                  max={
                    form.discount_type === "percentage"
                      ? 100
                      : undefined
                  }
                  step="0.01"
                  value={form.discount_value}
                  onChange={(e) =>
                    change("discount_value", e.target.value)
                  }
                  required
                />
              </Field>
            </>
          )}

          {form.promotion_type === "coupon" && (
            <Field label="Coupon code">
              <input
                className={inputClass}
                value={form.coupon_code}
                onChange={(e) =>
                  change(
                    "coupon_code",
                    e.target.value.toUpperCase().replace(/\s/g, ""),
                  )
                }
                placeholder="SAVE10"
                required
              />
            </Field>
          )}

          <Field label="Minimum order (NGN)">
            <input
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              value={form.minimum_order_amount}
              onChange={(e) =>
                change("minimum_order_amount", e.target.value)
              }
            />
          </Field>

          <Field label="Maximum discount (NGN, optional)">
            <input
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              value={form.maximum_discount_amount}
              onChange={(e) =>
                change("maximum_discount_amount", e.target.value)
              }
            />
          </Field>

          <Field label="Product ID (optional)">
            <input
              className={inputClass}
              type="number"
              min="1"
              value={form.product_id}
              onChange={(e) => change("product_id", e.target.value)}
              placeholder="Leave blank for no product restriction"
            />
          </Field>

          <Field label="Category ID (optional)">
            <input
              className={inputClass}
              type="number"
              min="1"
              value={form.category_id}
              onChange={(e) => change("category_id", e.target.value)}
              placeholder="Leave blank for no category restriction"
            />
          </Field>

          <Field label="Usage limit (optional)">
            <input
              className={inputClass}
              type="number"
              min="1"
              step="1"
              value={form.usage_limit}
              onChange={(e) => change("usage_limit", e.target.value)}
              placeholder="Unlimited"
            />
          </Field>

          <Field label="Start date and time">
            <input
              className={inputClass}
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => change("starts_at", e.target.value)}
            />
          </Field>

          <Field label="End date and time">
            <input
              className={inputClass}
              type="datetime-local"
              value={form.ends_at}
              onChange={(e) => change("ends_at", e.target.value)}
            />
          </Field>

          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 md:col-span-2">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => change("is_active", e.target.checked)}
            />
            <span className="text-sm">
              <strong className="block text-slate-800">
                Active promotion
              </strong>
              <span className="text-slate-500">
                The backend still determines whether the promotion is
                currently eligible based on dates and usage limits.
              </span>
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving
            ? "Savingâ€¦"
            : editingId === null
              ? "Create promotion"
              : "Save changes"}
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              All promotions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading ? "Loadingâ€¦" : `${filtered.length} records`}
            </p>
          </div>

          <input
            className={`${inputClass} max-w-sm`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search promotions or coupon codes"
          />
        </div>

        {loading ? (
          <p className="p-8 text-sm text-slate-500">
            Loading promotionsâ€¦
          </p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-sm text-slate-500">
            No promotions found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Promotion</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id ?? item.uuid}>
                    <td className="px-4 py-4">
                      <strong className="block text-slate-900">
                        {item.title}
                      </strong>
                      {item.coupon_code && (
                        <code className="mt-1 inline-block rounded bg-slate-100 px-2 py-1 text-xs">
                          {item.coupon_code}
                        </code>
                      )}
                      <span className="mt-1 block text-xs text-slate-500">
                        ID: {item.id}
                      </span>
                    </td>

                    <td className="px-4 py-4 capitalize">
                      {item.promotion_type}
                    </td>

                    <td className="px-4 py-4">
                      {item.discount_value == null
                        ? "â€”"
                        : item.discount_type === "percentage"
                          ? `${item.discount_value}%`
                          : money(item.discount_value)}
                    </td>

                    <td className="px-4 py-4">
                      {item.usage_count ?? 0} /{" "}
                      {item.usage_limit ?? "Unlimited"}
                    </td>

                    <td className="px-4 py-4 text-xs">
                      <div>From: {dateTime(item.starts_at)}</div>
                      <div className="mt-1">
                        To: {dateTime(item.ends_at)}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          item.is_deleted
                            ? "bg-red-100 text-red-800"
                            : item.is_active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.is_deleted
                          ? "Deleted"
                          : item.is_active
                            ? "Active"
                            : "Paused"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex min-w-36 flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Edit
                        </button>

                        {!item.is_deleted && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() =>
                              void setStatus(
                                item,
                                item.is_active ? "pause" : "publish",
                              )
                            }
                            className="font-semibold text-slate-700 hover:underline disabled:opacity-50"
                          >
                            {busyId === item.id
                              ? "Workingâ€¦"
                              : item.is_active
                                ? "Pause"
                                : "Publish"}
                          </button>
                        )}

                        {!item.is_deleted && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void deletePromotion(item)}
                            className="font-semibold text-red-700 hover:underline disabled:opacity-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <strong className="mt-2 block text-3xl font-bold text-slate-900">
        {value.toLocaleString("en-NG")}
      </strong>
    </article>
  );
}

