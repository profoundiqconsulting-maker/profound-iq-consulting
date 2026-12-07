/* Profound IQ — Unlock Card for staged payment */
import { Lock, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type UnlockCardProps = {
  stage: number;
  priceKes: number;
  modulesLabel: string;
  onPay: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function UnlockCard({ stage, priceKes, modulesLabel, onPay, loading = false, disabled = false }: UnlockCardProps) {
  return (
    <div className="rounded-2xl border border-[#16243d]/15 bg-white/80 p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#16243d]/8">
        <Lock size={24} className="text-[#c9a34e]" />
      </div>
      <h3 className="text-lg font-bold text-[#16243d]">
        Lesson Locked
      </h3>
      <p className="mt-2 text-sm text-[#4a566a]">
        Pay Stage {stage} to unlock {modulesLabel}.
      </p>
      <div className="mt-4 text-2xl font-black text-[#16243d]">
        KES {priceKes.toLocaleString()}
      </div>
      <Button
        type="button"
        variant="primary"
        size="default"
        onClick={onPay}
        disabled={disabled || loading}
        className="mt-6 w-full"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Processing…
          </>
        ) : (
          <>
            <CreditCard size={16} />
            Pay to Unlock Stage {stage}
          </>
        )}
      </Button>
      <p className="mt-3 text-[10px] text-[#4a566a]/70">
        Secure payment via Paystack · KES
      </p>
    </div>
  );
}
