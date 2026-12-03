import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import type { Product } from '../../types/commerce';

interface SizeGuideModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

function formatMeasurement(cmValue: string, unit: 'cm' | 'in'): string {
  if (cmValue === '—') return '—';
  const numeric = Number(cmValue);
  if (Number.isNaN(numeric)) return cmValue;
  if (unit === 'cm') return `${numeric} cm`;
  return `${(numeric / 2.54).toFixed(1)} in`;
}

export function SizeGuideModal({ product, isOpen, onClose }: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useDialogAccessibility(isOpen, onClose, modalRef, closeButtonRef);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-heading"
    >
      <button
        type="button"
        aria-label="Close size guide backdrop"
        onClick={onClose}
        tabIndex={-1}
        className="fixed inset-0 bg-[#191719]/50 cursor-pointer"
      />

      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-2xl bg-[#F6F1EA] border border-[#B8AA9D] p-6 sm:p-8 max-h-[90vh] overflow-y-auto focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#B8AA9D]/50">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#5A1F2B]">
              Garment Measurements · Illustrative Spec
            </p>
            <h2 id="size-guide-heading" className="font-editorial text-2xl sm:text-3xl text-[#191719] mt-1">
              {product.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-2 -mr-2 text-[#191719] hover:text-[#5A1F2B] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#524B4C]">
            <strong className="font-medium text-[#191719]">{product.fitCategory}:</strong>{' '}
            {product.fitNotes}
          </p>

          <div
            className="inline-flex border border-[#B8AA9D] shrink-0 self-start"
            role="group"
            aria-label="Measurement unit"
          >
            <button
              type="button"
              onClick={() => setUnit('cm')}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] cursor-pointer ${
                unit === 'cm' ? 'bg-[#191719] text-[#F6F1EA]' : 'text-[#191719] hover:bg-[#EFE9DF]'
              }`}
            >
              CM
            </button>
            <button
              type="button"
              onClick={() => setUnit('in')}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] cursor-pointer ${
                unit === 'in' ? 'bg-[#191719] text-[#F6F1EA]' : 'text-[#191719] hover:bg-[#EFE9DF]'
              }`}
            >
              IN
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#191719] text-xs uppercase tracking-[0.12em] text-[#524B4C]">
                <th className="py-3 pr-4 font-medium">Size</th>
                <th className="py-3 px-4 font-medium">Chest (Garment)</th>
                <th className="py-3 px-4 font-medium">Waist (Garment)</th>
                <th className="py-3 pl-4 font-medium">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B8AA9D]/40 tabular-nums">
              {product.measurements.map((row) => (
                <tr key={row.size}>
                  <td className="py-3 pr-4 font-medium text-[#191719]">{row.size}</td>
                  <td className="py-3 px-4 text-[#524B4C]">
                    {formatMeasurement(row.chestCm, unit)}
                  </td>
                  <td className="py-3 px-4 text-[#524B4C]">
                    {formatMeasurement(row.waistCm, unit)}
                  </td>
                  <td className="py-3 pl-4 text-[#524B4C]">
                    {formatMeasurement(row.lengthCm, unit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-5 border-t border-[#B8AA9D]/40 text-xs text-[#524B4C] space-y-1.5 leading-relaxed">
          <p>
            <strong className="text-[#191719]">How to measure:</strong> Lay a comparable garment
            you already own flat on a surface. Measure across the chest 2cm below the armhole and
            double the figure for full circumference.
          </p>
          <p>
            Model measurements are omitted until garment photography is formally verified during
            production fitting.
          </p>
        </div>
      </div>
    </div>
  );
}
