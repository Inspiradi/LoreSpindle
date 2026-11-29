import { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, ShieldCheck, HelpCircle, Scale } from 'lucide-react';

export type LegalTab = 'faq' | 'tos' | 'privacy';

interface LegalInfoModalProps {
  open: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'local-storage',
    question: 'Where are my stories, characters, and chapter drafts stored?',
    answer:
      'Everything you write in LoreSpindle is saved automatically inside your browser’s local storage on your own device. There is no remote database, no account login, and no cloud upload—your manuscripts remain private to your browser.',
  },
  {
    id: 'backup-transfer',
    question: 'How do I back up my library or move it to another device?',
    answer:
      'Open Library Settings on the main shelf and click “Export JSON Backup” to download a single backup file of your entire story database. You can also export an individual story as JSON or as a formatted Story Bible (Print/PDF or Markdown) from inside any workspace sidebar. To restore or transfer, click “Import JSON” on any device.',
  },
  {
    id: 'clear-cache',
    question: 'What happens if I clear my browser data or switch browsers?',
    answer:
      'Because LoreSpindle is browser-saved, clearing site data/cookies for this site or using private/incognito mode will remove unsaved local data. We recommend downloading a quick JSON backup whenever you finish a major writing session.',
  },
  {
    id: 'draft-goal-sync',
    question: 'How does the Chapter Draft Pad update my Daily Writing Goal?',
    answer:
      'Whenever you type new words inside the Chapter Draft Pad, the newly added word count automatically increments your Daily Writing Goal ring in the workspace sidebar. Switching between drafts or trimming paragraphs never subtracts from your logged progress for the day.',
  },
  {
    id: 'image-limits',
    question: 'Why is there a 2 MB limit on portraits and custom style covers?',
    answer:
      'Web browsers cap local storage per site (typically around 5–10 MB). Enforcing a 2 MB upload check and resizing images locally on your device keeps your library responsive and protects your stories from hitting browser storage limits.',
  },
  {
    id: 'custom-styles',
    question: 'Can I design my own genre template beyond the 8 built-in styles?',
    answer:
      'Yes. In the Writing Style Cards section of the Story Library, click “Custom Style Card” to create a reusable template with your own color tile, optional cover artwork, custom character sheet fields, statuses, and starter arcs. Custom templates are saved locally alongside your stories.',
  },
];

export function LegalInfoModal({
  open,
  initialTab = 'faq',
  onClose,
}: LegalInfoModalProps) {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/65 dark:bg-black/80 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-2xl overflow-hidden my-auto max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100"
            >
              LoreSpindle Help, Terms & Privacy
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Writer-first guardrails for local-only story planning and data ownership.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help and legal dialog"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-6 pt-3 border-b border-stone-200 dark:border-zinc-800 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'faq'
                ? 'border-stone-900 text-stone-900 dark:border-zinc-100 dark:text-zinc-100'
                : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tos')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'tos'
                ? 'border-stone-900 text-stone-900 dark:border-zinc-100 dark:text-zinc-100'
                : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'border-stone-900 text-stone-900 dark:border-zinc-100 dark:text-zinc-100'
                : 'border-transparent text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Privacy & Local Data
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {activeTab === 'faq' && (
            <div className="divide-y divide-stone-200 dark:divide-zinc-800 border border-stone-200 dark:border-zinc-800 rounded-xl overflow-hidden">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="bg-white dark:bg-[#13161D]">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-stone-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        {item.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-stone-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'tos' && (
            <div className="space-y-5 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
              <div className="text-xs font-mono text-stone-500 dark:text-zinc-400">
                Effective Date: November 2026
              </div>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  1. 100% Author Ownership & Intellectual Property
                </h3>
                <p>
                  You retain complete ownership, copyright, and intellectual property rights to every story, character dossier, timeline beat, lore entry, mystery, quick note, custom template, and chapter draft you create in LoreSpindle. LoreSpindle claims no license or ownership over your creative work.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  2. Local-Only Storage & Backup Responsibility
                </h3>
                <p>
                  LoreSpindle operates locally inside your web browser using browser storage. Because no remote copy is kept on our servers, clearing your browser cache/site data, using private browsing, or losing access to your device can permanently erase unbacked-up work. You are responsible for regularly exporting JSON backups or Story Bibles to preserve your writing.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  3. Acceptable Use & Uploaded Media
                </h3>
                <p>
                  You agree to use LoreSpindle only for lawful creative writing and personal organization, and to upload only character portraits or cover artwork that you have the right to use.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  4. Disclaimer of Warranties
                </h3>
                <p>
                  LoreSpindle is provided “as is” and “as available,” without warranties of any kind regarding uninterrupted access, browser storage limits, or recovery of locally deleted data.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-5 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/60 p-3">
                  <div className="font-semibold text-stone-900 dark:text-zinc-100">
                    Local-Only Storage
                  </div>
                  <div className="text-stone-500 dark:text-zinc-400 mt-0.5">
                    Saved solely in browser localStorage.
                  </div>
                </div>
                <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/60 p-3">
                  <div className="font-semibold text-stone-900 dark:text-zinc-100">
                    Zero Server Uploads
                  </div>
                  <div className="text-stone-500 dark:text-zinc-400 mt-0.5">
                    Manuscripts never leave your device.
                  </div>
                </div>
                <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/60 p-3">
                  <div className="font-semibold text-stone-900 dark:text-zinc-100">
                    No AI Training
                  </div>
                  <div className="text-stone-500 dark:text-zinc-400 mt-0.5">
                    Your writing is never collected or trained on.
                  </div>
                </div>
              </div>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  1. What Is Stored on Your Device
                </h3>
                <p>
                  LoreSpindle stores your stories, chapter drafts, custom writing style templates, daily writing goal logs, and light/dark theme preference locally inside your browser’s <code className="font-mono text-xs">localStorage</code>.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  2. Images & Local Compression
                </h3>
                <p>
                  Any character portraits or custom style card covers you upload are processed directly inside your browser using an offline HTML5 Canvas to keep file sizes small. Those images are never transmitted to an external server.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  3. Tracking & Third Parties
                </h3>
                <p>
                  LoreSpindle does not require user accounts, does not sell personal or creative data, and does not embed advertising trackers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  4. Your Data Control
                </h3>
                <p>
                  You can export all of your data as portable JSON or Markdown at any time, delete individual stories or custom templates inside the app, or remove all locally saved data by clearing site storage in your browser settings.
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-stone-500 dark:text-zinc-400">
            LoreSpindle · Private Browser-Saved Story Studio
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
