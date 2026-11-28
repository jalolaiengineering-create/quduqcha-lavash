'use client';

import { useEffect, useState } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { api } from '@/lib/api';
import type { AdminProduct, Category, ProductInput } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { CloseIcon, PlusIcon } from '@/components/ui/Icons';
import { Switch } from '@/components/ui/Switch';
import { AdminImagePicker } from './AdminImagePicker';

type VariantRow = { key: string; id?: string; name: string; price: string; isDefault: boolean };

type FormState = {
  name: string;
  category: string;
  price: string;
  variants: VariantRow[];
  description: string;
  ingredients: string;
  preparation: string;
  imageUrl: string | null;
  isRecommended: boolean;
  isActive: boolean;
};

let rowSeq = 0;
const newKey = () => `row-${++rowSeq}`;

const digits = (value: string) => value.replace(/\D/g, '').slice(0, 8);
const groupDigits = (value: string) => digits(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

function toForm(product: AdminProduct | null, defaultCategory: string): FormState {
  if (!product) {
    return {
      name: '',
      category: defaultCategory,
      price: '',
      variants: [],
      description: '',
      ingredients: '',
      preparation: '',
      imageUrl: null,
      isRecommended: false,
      isActive: true,
    };
  }
  return {
    name: product.name,
    category: product.category,
    price: String(product.price),
    variants: product.variants.map((v) => ({ key: newKey(), id: v.id, name: v.name, price: String(v.price), isDefault: v.isDefault })),
    description: product.description,
    ingredients: product.ingredients.join(', '),
    preparation: product.preparation,
    imageUrl: product.imageUrl,
    isRecommended: product.isRecommended,
    isActive: product.isActive,
  };
}

/** Formani tekshiradi va serverga yuboriladigan ko'rinishga keltiradi */
function toInput(form: FormState): ProductInput | string {
  if (form.name.trim().length < 2) return 'Taom nomini yozing';
  if (!form.category) return 'Kategoriyani tanlang';
  if (!form.imageUrl) return 'Taom rasmini yuklang';

  const variants = form.variants.map((v) => ({ id: v.id, name: v.name.trim(), price: Number(digits(v.price)), isDefault: v.isDefault }));
  if (variants.length) {
    const bad = variants.findIndex((v) => !v.name || !v.price);
    if (bad >= 0) return `${bad + 1}-o‘lchamning nomi va narxini yozing`;
    const names = new Set(variants.map((v) => v.name.toLowerCase()));
    if (names.size !== variants.length) return 'O‘lcham nomlari takrorlanmasin';
  }
  const price = variants.length ? null : Number(digits(form.price));
  if (!variants.length && !price) return 'Narxni yozing';

  return {
    name: form.name.trim(),
    category: form.category,
    price,
    variants,
    description: form.description.trim(),
    ingredients: form.ingredients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    preparation: form.preparation.trim(),
    imageUrl: form.imageUrl,
    isRecommended: form.isRecommended,
    isActive: form.isActive,
  };
}

type Props = {
  open: boolean;
  /** null — yangi taom */
  product: AdminProduct | null;
  categories: Category[];
  defaultCategory: string;
  onClose: () => void;
  onSaved: (product: AdminProduct, created: boolean) => void;
};

/** Admin: taomni tahrirlash yoki yangisini qo'shish */
export function AdminProductSheet({ open, product, categories, defaultCategory, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() => toForm(product, defaultCategory));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Har ochilganda forma tanlangan taom bilan to'ldiriladi
  useEffect(() => {
    if (open) {
      setForm(toForm(product, defaultCategory));
      setError(null);
    }
  }, [open, product, defaultCategory]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const setVariant = (key: string, patch: Partial<VariantRow>) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v) => (v.key === key ? { ...v, ...patch } : v)) }));

  const makeDefault = (key: string) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v) => ({ ...v, isDefault: v.key === key })) }));

  // Bitta narxdan o'lchamlarga o'tish: hozirgi narx birinchi o'lchamga yoziladi
  const enableVariants = () =>
    setForm((f) => ({
      ...f,
      variants: [
        { key: newKey(), name: '', price: f.price, isDefault: true },
        { key: newKey(), name: '', price: '', isDefault: false },
      ],
    }));

  const addVariant = () =>
    setForm((f) => ({ ...f, variants: [...f.variants, { key: newKey(), name: '', price: '', isDefault: false }] }));

  // Bitta o'lcham qolsa — oddiy narxga qaytadi
  const removeVariant = (key: string) =>
    setForm((f) => {
      const rest = f.variants.filter((v) => v.key !== key);
      if (rest.length <= 1) return { ...f, variants: [], price: rest[0]?.price || f.price };
      if (!rest.some((v) => v.isDefault)) rest[0] = { ...rest[0], isDefault: true };
      return { ...f, variants: rest };
    });

  const save = async () => {
    const input = toInput(form);
    if (typeof input === 'string') {
      setError(input);
      haptic('error');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { product: saved } = product
        ? await api.admin.updateProduct(product.id, input)
        : await api.admin.createProduct(input);
      haptic('success');
      onSaved(saved, !product);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saqlab bo‘lmadi');
      haptic('error');
    } finally {
      setSaving(false);
    }
  };

  const title = product ? 'Taomni tahrirlash' : 'Yangi taom';

  return (
    <BottomSheet open={open} onClose={onClose} label={title}>
      <div className="space-y-4 px-5 pb-4 pt-6">
        <h2 className="pr-12 text-[22px] font-bold leading-tight">{title}</h2>

        <AdminImagePicker value={form.imageUrl} onChange={(url) => set('imageUrl', url)} onBusyChange={setUploading} label="Taom rasmi" />

        <Input id="admin-name" label="Nomi" value={form.name} maxLength={80} onChange={(e) => set('name', e.target.value)} placeholder="Masalan: Tovuqli lavash" />

        <div>
          <label htmlFor="admin-category" className="mb-1.5 block text-[13px] font-semibold text-hint">
            Kategoriya
          </label>
          <select
            id="admin-category"
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="glass-field h-12 w-full appearance-none rounded-2xl border border-transparent px-4 text-[15px] text-ink outline-none"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>

        <section className="glass-panel rounded-[24px] p-4" aria-label="Narx">
          {form.variants.length === 0 ? (
            <>
              <Input
                id="admin-price"
                label="Narxi (so‘m)"
                inputMode="numeric"
                value={groupDigits(form.price)}
                onChange={(e) => set('price', digits(e.target.value))}
                placeholder="35 000"
              />
              <button type="button" onClick={enableVariants} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-brand active:opacity-70">
                <PlusIcon size={16} />
                O‘lchamlar qo‘shish (O‘rta / Katta…)
              </button>
            </>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[13px] font-semibold text-hint">O‘lchamlar va narxlar</p>
                <p className="text-[12px] text-hint">● — asosiy</p>
              </div>
              <div className="space-y-2">
                {form.variants.map((v, i) => (
                  <div key={v.key} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => makeDefault(v.key)}
                      aria-label={`${v.name || `${i + 1}-o‘lcham`} — asosiy`}
                      aria-pressed={v.isDefault}
                      className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full', v.isDefault ? 'liquid glow-brand' : 'glass-field')}
                    >
                      {v.isDefault && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
                    </button>
                    <input
                      aria-label={`${i + 1}-o‘lcham nomi`}
                      value={v.name}
                      maxLength={30}
                      onChange={(e) => setVariant(v.key, { name: e.target.value })}
                      placeholder="O‘rta"
                      className="glass-field h-11 min-w-0 flex-1 rounded-2xl px-3 text-[15px] outline-none placeholder:text-hint/80"
                    />
                    <input
                      aria-label={`${i + 1}-o‘lcham narxi`}
                      inputMode="numeric"
                      value={groupDigits(v.price)}
                      onChange={(e) => setVariant(v.key, { price: digits(e.target.value) })}
                      placeholder="35 000"
                      className="glass-field h-11 w-[112px] shrink-0 rounded-2xl px-3 text-right text-[15px] tabular-nums outline-none placeholder:text-hint/80"
                    />
                    <button
                      type="button"
                      onClick={() => removeVariant(v.key)}
                      aria-label={`${v.name || `${i + 1}-o‘lcham`}ni olib tashlash`}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-hint active:scale-90"
                    >
                      <CloseIcon size={16} />
                    </button>
                  </div>
                ))}
              </div>
              {form.variants.length < 8 && (
                <button type="button" onClick={addVariant} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-brand active:opacity-70">
                  <PlusIcon size={16} />
                  Yana o‘lcham
                </button>
              )}
            </>
          )}
        </section>

        <Textarea
          id="admin-description"
          label="Qisqa tavsif"
          value={form.description}
          maxLength={500}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Masalan: tandirda pishgan, yumshoq lavash"
        />
        <Input
          id="admin-ingredients"
          label="Tarkibi"
          hint="Vergul bilan ajrating"
          value={form.ingredients}
          onChange={(e) => set('ingredients', e.target.value)}
          placeholder="Lavash, tovuq go‘shti, pomidor, sous"
        />
        <Textarea
          id="admin-preparation"
          label="Qanday tayyorlanadi"
          rows={4}
          value={form.preparation}
          maxLength={1500}
          onChange={(e) => set('preparation', e.target.value)}
          placeholder="Tayyorlanish jarayoni haqida qisqacha"
        />

        <div className="glass-panel divide-y divide-hint/15 rounded-[24px] px-4">
          <div className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="text-[15px] font-semibold">Menyuda ko‘rinadi</p>
              <p className="text-[12.5px] text-hint">O‘chirsangiz, mijozlar ko‘rmaydi</p>
            </div>
            <Switch checked={form.isActive} onChange={(v) => set('isActive', v)} label="Menyuda ko‘rinadi" />
          </div>
          <div className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="text-[15px] font-semibold">⭐ Tavsiya</p>
              <p className="text-[12.5px] text-hint">Menyudagi “Tavsiya” bo‘limida</p>
            </div>
            <Switch checked={form.isRecommended} onChange={(v) => set('isRecommended', v)} label="Tavsiya" />
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-hint/10 bg-surface px-5 pb-[calc(var(--safe-bottom)+12px)] pt-3">
        {error && (
          <p className="mb-2 text-[13px] font-medium text-danger" role="alert">
            {error}
          </p>
        )}
        <Button block size="lg" loading={saving} disabled={uploading} onClick={save}>
          {product ? 'Saqlash' : 'Taomni qo‘shish'}
        </Button>
      </div>
    </BottomSheet>
  );
}
