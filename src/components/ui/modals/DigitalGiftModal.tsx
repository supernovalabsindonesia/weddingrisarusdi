'use client';

import { useState } from 'react';
import { Copy, Check, MessageCircle, QrCode } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { WashiModalShell } from './WashiModalShell';

export function DigitalGiftModal() {
  const activeModal = useInvitationStore((s) => s.activeModal);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);
  const showToast = useInvitationStore((s) => s.showToast);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isOpen = activeModal === 'GIFT';

  const handleCopy = async (id: string, value: string, label: string) => {
    audioManager.playWindChime();
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ''));
      setCopiedId(id);
      showToast(`${label} berhasil disalin!`);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      showToast('Salin manual: ' + value);
    }
  };

  return (
    <WashiModalShell
      isOpen={isOpen}
      onClose={() => setActiveModal('NONE')}
      title="Tanda Kasih & Amplop Digital"
      subtitle="Hadiah Pernikahan"
    >
      <p className="text-xs sm:text-sm text-[#1b1a26]/80 leading-relaxed mb-4">
        Kehadiran dan doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami.
        Namun apabila berkenan memberikan tanda kasih secara digital, dapat melalui
        rekening berikut:
      </p>

      <div className="space-y-3">
        {weddingData.bankAccounts.map((acc) => (
          <div
            key={acc.id}
            className="relative rounded-2xl border border-[#4a2c7a]/15 bg-white/90 p-4 shadow-sm overflow-hidden"
          >
            <div
              className="absolute inset-y-0 left-0 w-1.5"
              style={{ backgroundColor: acc.accentColor }}
            />
            <div className="flex items-start justify-between gap-3 pl-2">
              <div>
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#4a2c7a]/10 text-[#4a2c7a] mb-1">
                  {acc.badgeText}
                </span>
                <p className="font-bold text-sm text-[#1b1a26]">{acc.bankName}</p>
                <p className="font-mono text-lg font-bold tracking-wider text-[#0f294a] mt-0.5">
                  {acc.accountNumber}
                </p>
                <p className="text-xs text-[#1b1a26]/75 mt-0.5">
                  a.n. {acc.accountHolder}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(acc.id, acc.accountNumber, acc.bankName)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a2c7a] text-white px-3 py-2 text-xs font-semibold hover:bg-[#3a2063] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                {copiedId === acc.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#a8e6cf]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Stylized QRIS Card */}
      <div className="mt-4 rounded-2xl border border-[#4a2c7a]/15 bg-white/90 p-4 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#4a2c7a] mb-2">
          <QrCode className="w-4 h-4" />
          <span>QRIS • {weddingData.qris.merchantName}</span>
        </div>

        {/* Crisp Decorative QRIS SVG Placeholder ready for production QR swap */}
        <div className="mx-auto w-36 h-36 rounded-2xl border-2 border-[#4a2c7a]/20 bg-white p-2.5 flex items-center justify-center shadow-inner">
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#1b1a26]" aria-label="Kode QRIS">
            <rect x="6" y="6" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="13" y="13" width="10" height="10" fill="#1D7AFC" />
            <rect x="70" y="6" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="77" y="13" width="10" height="10" fill="#9B72CF" />
            <rect x="6" y="70" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="13" y="77" width="10" height="10" fill="#4A2C7A" />
            <path
              d="M38 10h8v8h-8zM54 10h8v16h-8zM38 26h10v10H38zM10 42h16v8H10zM34 44h12v12H34zM54 40h12v8H54zM74 42h18v10H74zM42 64h16v8H42zM68 62h10v12H68zM84 68h10v24H84zM40 80h18v12H40zM64 82h14v10H64z"
              fill="currentColor"
            />
          </svg>
        </div>
        <p className="text-[11px] font-mono text-[#1b1a26]/65 mt-2">
          NMID: {weddingData.qris.nmid}
        </p>
      </div>

      <a
        href={weddingData.qris.whatsappConfirmUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2c6e58] text-white font-semibold text-sm py-3 hover:bg-[#225846] transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Konfirmasi via WhatsApp</span>
      </a>
    </WashiModalShell>
  );
}
