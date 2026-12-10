'use client';

import { useState } from 'react';
import { BookHeart, Images, Maximize2 } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { WashiModalShell } from './WashiModalShell';

export function GalleryStoryModal() {
  const activeModal = useInvitationStore((s) => s.activeModal);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);

  const [tab, setTab] = useState<'GALLERY' | 'STORY'>('GALLERY');
  const [selectedSrc, setSelectedSrc] = useState<string | null>(null);

  const isOpen = activeModal === 'GALLERY';

  return (
    <WashiModalShell
      isOpen={isOpen}
      onClose={() => {
        setSelectedSrc(null);
        setActiveModal('NONE');
      }}
      title="Galeri & Kisah Cinta"
      subtitle={weddingData.hashtag}
    >
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#4a2c7a]/10 mb-4">
        <button
          type="button"
          onClick={() => setTab('GALLERY')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            tab === 'GALLERY'
              ? 'bg-white text-[#4a2c7a] shadow-sm'
              : 'text-[#4a2c7a]/70'
          }`}
        >
          <Images className="w-3.5 h-3.5" />
          <span>Galeri Pre-Wedding</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('STORY')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            tab === 'STORY'
              ? 'bg-white text-[#4a2c7a] shadow-sm'
              : 'text-[#4a2c7a]/70'
          }`}
        >
          <BookHeart className="w-3.5 h-3.5" />
          <span>Love Story</span>
        </button>
      </div>

      {tab === 'GALLERY' ? (
        <div className="space-y-3">
          {selectedSrc && (
            <div className="rounded-2xl overflow-hidden border border-[#4a2c7a]/20 bg-black/90 relative">
              <img
                src={selectedSrc}
                alt="Pratinjau galeri"
                className="w-full max-h-72 object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setSelectedSrc(null)}
                className="absolute top-2 right-2 rounded-full bg-black/70 text-white text-[11px] px-2.5 py-1 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {weddingData.gallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedSrc(item.src)}
              className="group relative rounded-2xl overflow-hidden border border-[#4a2c7a]/15 bg-white shadow-sm cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#110d1d]">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090710]/85 via-transparent to-transparent" />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-[#090710]/70 backdrop-blur-md text-[#d8c2ff] text-[10px] font-semibold px-2.5 py-1 border border-white/15">
                  {item.actTag}
                </span>
                <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-80 group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="font-editorial text-lg font-bold leading-tight">
                    {item.title}
                  </p>
                  <p className="text-xs text-white/80 mt-0.5">{item.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#1d7afc] before:via-[#9b72cf] before:to-[#a8e6cf]">
          {weddingData.loveStory.map((story) => (
            <div
              key={story.chapter}
              className="relative rounded-2xl border border-[#4a2c7a]/15 bg-white/90 p-4 shadow-sm"
            >
              <span className="absolute -left-[19px] top-4 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#7ce8ff] to-[#9b72cf] ring-4 ring-[#f5f0ff]" />
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4a2c7a]">
                  {story.chapter} • {story.date}
                </span>
                <span className="text-xs text-[#9b72cf] font-medium">
                  {story.japaneseTitle}
                </span>
              </div>
              <h4 className="font-editorial text-lg font-bold text-[#1b1a26]">
                {story.title}
              </h4>
              <p className="text-xs text-[#1b1a26]/80 leading-relaxed mt-1">
                {story.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </WashiModalShell>
  );
}
