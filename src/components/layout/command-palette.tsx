"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, FileText, MapPin, Search, X } from "lucide-react";
import type { GlobalSearchIndex } from "@/lib/data/repository";

interface SearchResultItem {
  id: string;
  group: "Projects" | "Contractors" | "Wards";
  title: string;
  subtitle: string;
  href: string;
}

export function CommandPalette({ index }: { index: GlobalSearchIndex }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeModal = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setActiveIndex(0);
          }
          return !prev;
        });
      } else if (e.key === "Escape") {
        closeModal();
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("civicpulse:open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("civicpulse:open-command-palette", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const projectMatches: SearchResultItem[] = index.projects
      .filter((p) =>
        q
          ? `${p.title} ${p.tenderId} ${p.wardName}`.toLowerCase().includes(q)
          : true
      )
      .slice(0, q ? 6 : 4)
      .map((p) => ({
        id: `proj-${p.id}`,
        group: "Projects",
        title: p.title,
        subtitle: `${p.municipality} · ${p.tenderId} · ${p.wardName}`,
        href: `/projects/${p.id}`,
      }));

    const contractorMatches: SearchResultItem[] = index.contractors
      .filter((c) =>
        q ? `${c.name} ${c.vendorCode}`.toLowerCase().includes(q) : true
      )
      .slice(0, q ? 5 : 3)
      .map((c) => ({
        id: `cont-${c.id}`,
        group: "Contractors",
        title: c.name,
        subtitle: `${c.vendorCode} · ${c.complianceStatus}`,
        href: `/contractors/${c.id}`,
      }));

    const wardMatches: SearchResultItem[] = index.wards
      .filter((w) =>
        q ? `${w.name} ${w.zone} ${w.municipality}`.toLowerCase().includes(q) : true
      )
      .slice(0, q ? 4 : 3)
      .map((w) => ({
        id: `ward-${w.id}`,
        group: "Wards",
        title: `${w.municipality} · ${w.name}`,
        subtitle: w.zone,
        href: `/projects?ward=${w.id}`,
      }));

    return [...projectMatches, ...contractorMatches, ...wardMatches];
  }, [index, query]);

  const navigateTo = (href: string) => {
    closeModal();
    router.push(href);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#15003f]/60 backdrop-blur-[2px] px-4 pt-[12vh]"
      onClick={closeModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global civic search"
        className="w-full max-w-2xl rounded-[16px] border border-[#9074ff]/40 bg-white shadow-[0_20px_50px_rgba(21,0,63,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#cacaca] px-4 py-3">
          <Search className="h-4 w-4 text-[#7856ff] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  results.length > 0 ? (prev + 1) % results.length : 0
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  results.length > 0
                    ? (prev - 1 + results.length) % results.length
                    : 0
                );
              } else if (e.key === "Enter" && results[activeIndex]) {
                e.preventDefault();
                navigateTo(results[activeIndex].href);
              }
            }}
            placeholder="Jump to tender ID, project, contractor, or ward..."
            className="w-full text-sm text-[#1f2023] placeholder:text-[#797979] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeModal}
            className="rounded-full p-1 text-[#797979] hover:text-[#1f2023] cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#797979]">
              No matching projects, contractors, or wards for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const Icon =
                item.group === "Projects"
                  ? FileText
                  : item.group === "Contractors"
                    ? Building2
                    : MapPin;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigateTo(item.href)}
                  className={`w-full flex items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected ? "bg-[#dad0ff]/45" : "hover:bg-[#dad0ff]/20"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#15003f] text-white shrink-0">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm text-[#1f2023] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#797979] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-[1.4px] text-[#472ba0] shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-[#cacaca] bg-[#dad0ff]/15 px-4 py-2 flex items-center justify-between text-[11px] text-[#797979]">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
