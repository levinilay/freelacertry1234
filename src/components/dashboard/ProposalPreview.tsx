"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveProposalAction } from "@/app/actions/proposal";
import type { ProposalFormData } from "@/lib/types";
import { exportProposalToPdf } from "@/lib/pdfExport";
import { useLocale } from "@/contexts/LocaleContext";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function markdownToHtml(md: string): string {
  const lines = md.split("\n");
  let html = "";
  let inList = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("### ")) {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += `<h3 class="text-lg font-semibold mt-4 mb-2">${escapeHtml(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += `<h2 class="text-xl font-semibold mt-6 mb-2">${escapeHtml(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += `<h1 class="text-2xl font-bold mt-2 mb-2">${escapeHtml(line.slice(2))}</h1>`;
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) {
        html += "<ul class='list-disc pl-6 space-y-1'>";
        inList = true;
      }
      html += `<li>${escapeHtml(line.slice(2))}</li>`;
    } else if (line.trim() === "") {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += "<br/>";
    } else {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
      html += `<p class="mb-2">${escapeHtml(line)}</p>`;
    }
  }
  if (inList) html += "</ul>";
  return html;
}

export function ProposalPreview({
  content,
  usage,
  formData,
  onRegenerate,
}: {
  content: string;
  usage?: { prompt_tokens: number; completion_tokens: number };
  formData: ProposalFormData;
  onRegenerate: () => void;
}) {
  const [editableContent, setEditableContent] = useState(content);
  const [isEditMode, setIsEditMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const router = useRouter();
  const { t, locale } = useLocale();

  // Sync when parent content changes (e.g. after regenerate)
  useEffect(() => {
    setEditableContent(content);
  }, [content]);

  async function copyToClipboard() {
    await navigator.clipboard.writeText(editableContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function downloadPdf() {
    setPdfLoading(true);
    try {
      const html = markdownToHtml(editableContent);
      const filename = `proposal-${formData.clientName.replace(/\s/g, "-")}.pdf`;
      await exportProposalToPdf(html, filename, locale === "he");
    } finally {
      setPdfLoading(false);
    }
  }

  async function saveProposal() {
    setSaving(true);
    setSaveError(null);
    const res = await saveProposalAction({
      clientName: formData.clientName,
      clientCompany: formData.clientCompany || undefined,
      projectType: formData.projectType,
      budgetRange: formData.budgetRange,
      tone: formData.tone,
      content: editableContent,
    });
    setSaving(false);
    if (res.error) setSaveError(res.error);
    else setSaved(true);
    if (res.id) router.refresh();
  }

  const htmlContent = markdownToHtml(editableContent);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{t.dashboard.proposalPreview}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              isEditMode ? "bg-slate-200 text-slate-800" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {isEditMode ? t.dashboard.preview : t.dashboard.edit}
          </button>
          <button
            type="button"
            onClick={copyToClipboard}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? t.dashboard.copied : t.dashboard.copy}
          </button>
          <button
            type="button"
            onClick={downloadPdf}
            disabled={pdfLoading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {pdfLoading ? t.dashboard.generatingPdf : t.dashboard.downloadPdf}
          </button>
          <button
            type="button"
            onClick={saveProposal}
            disabled={saving || saved}
            className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? t.dashboard.saving : saved ? t.dashboard.saved : t.dashboard.saveProposal}
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.dashboard.regenerate}
          </button>
        </div>
      </div>
      {usage && (
        <div className="px-6 py-1.5 text-xs text-slate-500 border-b border-slate-100">
          {t.dashboard.tokens}: {usage.prompt_tokens} prompt + {usage.completion_tokens} completion
        </div>
      )}
      {saveError && (
        <div className="px-6 py-2 text-sm text-red-600 bg-red-50">{saveError}</div>
      )}
      {isEditMode ? (
        <textarea
          value={editableContent}
          onChange={(e) => setEditableContent(e.target.value)}
          className="w-full min-h-[400px] p-6 font-mono text-sm text-slate-800 border-0 focus:ring-0 focus:outline-none resize-y"
          placeholder="Edit your proposal (markdown supported)..."
          spellCheck={false}
        />
      ) : (
        <div
          className="p-6 prose prose-slate max-w-none prose-headings:font-semibold prose-p:mb-2"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      )}
    </div>
  );
}
