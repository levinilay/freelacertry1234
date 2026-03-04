"use server";

import { createClient } from "@/lib/supabase/server";
import { canGenerateProposal, incrementUsage } from "@/lib/usage";
import type { ProposalFormData } from "@/lib/types";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o-mini";

function buildPrompt(
  form: ProposalFormData,
  freelancerName: string,
  freelancerEmail: string
): string {
  return `You are a senior freelance consultant who closes $5,000–$20,000 projects.

Write a persuasive, non-generic client proposal.

FREELANCER (author of the proposal – use this name and email in the proposal):
Name: ${freelancerName || "The consultant"}
Email: ${freelancerEmail || "[not provided]"}

IMPORTANT:
- Avoid fluff or emotional exaggeration.
- Avoid generic phrases like "I am excited" or "passionate about."
- Make it sound strategic and confident.
- Focus on business outcomes, not just design tasks.
- Do NOT create artificial package tiers unless explicitly requested.
- Pricing should feel intentional and justified.

Client Details:
Name: ${form.clientName}
Company: ${form.clientCompany}
Project Type: ${form.projectType}
Budget Range: ${form.budgetRange}
Timeline: ${form.timeline}
Project Details: ${form.projectDetails}
Tone: ${form.tone}

Structure:

1. Strategic Introduction (short, sharp, confident)
2. Understanding of Business Goals
3. Detailed Deliverables (specific and outcome-driven)
4. Timeline & Milestones
5. Pricing Justification (aligned with budget range, single structured offer)
6. Strong Call-To-Action (confident, not needy)

For high-ticket tone:
- Position freelancer as strategic partner.
- Emphasize ROI, conversion, and growth.
- Avoid apologetic language.

Return clean markdown.`;
}

function buildPromptHe(
  form: ProposalFormData,
  freelancerName: string,
  freelancerEmail: string
): string {
  return `אתה יועץ פרילנסר בכיר שסוגר פרויקטים של ₪20,000–₪80,000.

כתוב הצעת מחיר משכנעת ללקוח, לא גנרית.

פרילנסר (מחבר ההצעה – השתמש בשם ובאימייל האלה בהצעה):
שם: ${freelancerName || "היועץ"}
אימייל: ${freelancerEmail || "[לא צוין]"}

חשוב:
- הימנע מניסוחים מנופחים או רגשניים.
- הימנע מביטויים גנריים כמו "אני מתרגש" או "אני נלהב".
- הכתיבה אסטרטגית ובטוחה.
- התמקד בתוצאות עסקיות, לא רק במשימות עיצוב.
- אל תיצור חבילות מלאכותיות אלא אם התבקש במפורש.
- המחיר צריך להרגיש מכוון ומוצדק.

פרטי הלקוח:
שם: ${form.clientName}
חברה: ${form.clientCompany}
סוג הפרויקט: ${form.projectType}
טווח תקציב: ${form.budgetRange}
ציר זמן: ${form.timeline}
תיאור הפרויקט: ${form.projectDetails}
טון: ${form.tone}

מבנה ההצעה:

1. פתיחה אסטרטגית (קצרה, חדה, בטוחה)
2. הבנת מטרות העסק
3. מפרט משלימים (ספציפי וממוקד תוצאות)
4. ציר זמן ואבני דרך
5. הצדקת תמחור (מתאים לטווח התקציב, הצעה אחת מובנית)
6. קריאה לפעולה ברורה (בטוחה, לא מתחננת)

לטון פרימיום/ערך גבוה:
- הצג את הפרילנסר כשותף אסטרטגי.
- הדגש ROI, המרות וצמיחה.
- הימנע משפה מתנצלת.

כתוב את כל ההצעה בעברית. החזר markdown נקי.`;
}

export async function generateProposalAction(form: ProposalFormData): Promise<{
  content?: string;
  usage?: { prompt_tokens: number; completion_tokens: number };
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { allowed } = await canGenerateProposal(user.id);
  if (!allowed) return { error: "Monthly proposal limit reached. Upgrade to generate more." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, proposal_email, locale")
    .eq("id", user.id)
    .single();

  const freelancerName = profile?.full_name?.trim() ?? "";
  const freelancerEmail =
    profile?.proposal_email?.trim() || user.email || "";
  const locale = profile?.locale === "he" ? "he" : "en";

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return { error: "AI service not configured" };

  const prompt =
    locale === "he"
      ? buildPromptHe(form, freelancerName, freelancerEmail)
      : buildPrompt(form, freelancerName, freelancerEmail);

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return { error: `AI request failed: ${res.status} ${err.slice(0, 200)}` };
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) return { error: "No content in AI response" };

  const usage = data.usage
    ? {
        prompt_tokens: data.usage.prompt_tokens ?? 0,
        completion_tokens: data.usage.completion_tokens ?? 0,
      }
    : undefined;

  await incrementUsage(user.id);

  return { content, usage };
}

export async function saveProposalAction(params: {
  clientName: string;
  clientCompany?: string;
  projectType: string;
  budgetRange: string;
  tone: string;
  content: string;
}): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("proposals")
    .insert({
      user_id: user.id,
      client_name: params.clientName,
      client_company: params.clientCompany ?? null,
      project_type: params.projectType,
      budget_range: params.budgetRange,
      tone: params.tone,
      content: params.content,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  return { id: data.id };
}

export async function updateProposalAction(
  proposalId: string,
  content: string
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("proposals")
    .update({ content })
    .eq("id", proposalId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return {};
}

export async function updateDealOutcomeAction(
  proposalId: string,
  dealOutcome: "won" | "lost" | null
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("proposals")
    .update({ deal_outcome: dealOutcome })
    .eq("id", proposalId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return {};
}
