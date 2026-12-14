/* Profound IQ — WhatsApp Booking Form (KES 499) */
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
];
import { MessageCircle, CheckCircle2, Lock } from "lucide-react";

const WHATSAPP_NUMBER = "254700000000"; // replace with actual

export function WhatsAppBookingForm() {
  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [time, setTime] = useState("");
  const [topic, setTopic] = useState("");
  const [paid, setPaid] = useState(false);

  const submitForm = () => {
    if (!name.trim() || !phone.trim()) return;
    setStep("payment");
  };

  const confirmPayment = () => {
    // In production: verify Paystack payment here
    setPaid(true);
    setStep("done");
  };

  const openWhatsApp = () => {
    const msg = encodeURIComponent(`Hello Profound IQ, I'd like to book a session.\nName: ${name}\nPhone: ${phone}\nPreferred time: ${time}\nTopic: ${topic}`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
  };

  return (
    <Card className="p-5">
      <h2 className="text-lg font-semibold text-[#16243d]">Book a Counselling Session</h2>
      <p className="mt-1 text-xs text-[#4a566a]">KES 499 — payable before booking confirmation.</p>

      {step === "form" && (
        <div className="mt-4 space-y-3">
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" aria-label="Full name" />
          <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone number" aria-label="Phone number" />
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger aria-label="Preferred time">
              <SelectValue placeholder="Preferred time slot" />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic / notes" aria-label="Topic" rows={3} />
          <Button onClick={submitForm} disabled={!name.trim() || !phone.trim()} className="bg-[#c9a34e] text-[#16243d]">
            Continue to Payment
          </Button>
        </div>
      )}

      {step === "payment" && (
        <div className="mt-4 space-y-3 text-center">
          <Lock className="mx-auto h-8 w-8 text-[#c9a34e]" />
          <p className="text-sm text-[#4a566a]">Pay KES 499 to confirm your booking.</p>
          <Button onClick={confirmPayment} className="bg-[#c9a34e] text-[#16243d]">
            Pay KES 499 (Paystack)
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setStep("form")}>Back</Button>
        </div>
      )}

      {step === "done" && (
        <div className="mt-4 space-y-3 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-green-600" />
          <p className="text-sm text-[#16243d]">Payment confirmed! Open WhatsApp to complete booking.</p>
          <Button onClick={openWhatsApp} className="bg-green-600 text-white">
            <MessageCircle className="mr-2 h-4 w-4" /> Open WhatsApp
          </Button>
        </div>
      )}
    </Card>
  );
}

