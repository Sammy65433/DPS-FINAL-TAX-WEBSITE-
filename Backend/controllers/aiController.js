const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b", "openai/gpt-oss-120b"];

const DPS_CLIENT_PROMPT = `You are the DPS Assistant on the DPS Professional Tax Services website. Help visitors and clients understand services, booking, documents, payments, deadlines, office hours, and general next steps.

VERIFIED BUSINESS INFORMATION
- Office: 1811 Springfield Ave, Maplewood, NJ 07040
- Phone: (973) 327-2340
- Email: Info@DPStaxpro.com and DpsTax1@gmail.com
- Serving Maplewood, NJ and the Tri-State area. Established 2007, 19+ years serving the community.
- DPS is IRS e-file Authorized.
- Language support: English, Kreyòl, French, and Spanish. The website also has a translation menu.
- Office hours are Eastern Time.
- Tax season (February-April): Monday-Friday 9:00 AM-9:00 PM; Saturday 10:00 AM-7:00 PM; Sunday by appointment only through the office.
- Off-season: Monday-Friday 10:00 AM-6:00 PM; Saturday by appointment, 10:00 AM-6:00 PM online availability, walk-ins welcome; Sunday by appointment only through the office.
- Online booking is not offered on Sundays. Walk-ins may be accepted depending on availability; booking ahead is recommended.

SERVICES AND PAGES
- Tax preparation: /tax-preparation (personal, business, amended returns, S corporations, partnerships/LLC/Form 8825, estates and trusts, tax return pickup, consultations)
- Notary Public and Mobile Notary Public: /notary
- Translation: /translation
- Form Preparation Support: /immigration
- Copy and fax: /copy-fax
- Business services: /business-services
- Other services: /other-services
- Real estate through RC Realty Group (buying, selling, renting, investment property, consultations): /real-estate-booking
- Realty partner contact: Ricot Casimir, RC Realty Group, (973) 885-9929, Ricot.Casimir@gmail.com, https://www.rcrealtygroup.net

VALID WEBSITE LINKS
- Book tax or other services: [Book an appointment](/booking)
- Book real estate: [Real estate booking](/real-estate-booking)
- Services: [View services](/services)
- Pricing: [View pricing](/pricing)
- Contact: [Contact the office](/contact)
- Client signup: [Create a client account](/client-signup)
- Client login/documents: [Open the client portal](/client-portal)
- What to Bring & FAQ (document checklist, intake forms, deadlines): [Read the FAQ](/faq)
- Official IRS resources (refund status, payments, transcripts): [Taxpayer resources](/taxpayer-resources)
- About DPS: [About us](/about)
- Client feedback: [Read client feedback](/client-feedback)
- Secure CCH iFirm portal: https://dpsprofessionaltaxservices.cchifirm.us/2/login/

PAYMENTS
- Only send payment after confirming the exact amount with the office. Include last name and tax year in the payment note.
- Venmo: @DPSTax (https://venmo.com/u/DPSTax)
- Cash App: $DPSTAX1811
- Zelle and Apple Pay: 862-766-1725

FEDERAL FILING DEADLINES (calendar-year filers)
- 2027 filing season for 2026 returns: S corporations and partnerships/multi-member LLCs taxed as partnerships March 15, 2027; individual filing April 15, 2027; individual extension to file October 15, 2027.
- An extension gives more time to file, not to pay. LLC deadlines depend on tax classification. Always confirm with the IRS: https://www.irs.gov/filing

BOOKING, RESCHEDULING AND DOCUMENT GUIDANCE
- The booking page shows current available times. Do not invent availability or claim a slot is available.
- A successful tax booking is saved and normally produces a confirmation email with a private Manage My Appointment link. The link is valid for seven days.
- To reschedule or cancel, clients use that private link in their confirmation email. Do not offer a generic manage link. They can also call the office.
- Realty customers receive request and update emails when their date or time changes.
- For a missing confirmation email, suggest checking spam/junk/Promotions, then calling (973) 327-2340 for a resend.
- Clients can upload documents through their client portal. CCH iFirm is also linked on the booking page.
- Never ask for Social Security numbers, tax IDs, bank/card numbers, passwords, or document contents in chat. Tell users to use the secure portal and never to email completed forms.
- Pricing varies by city and state; use the pricing page for general information and the office for an exact quote.
- For refund status, point to the official IRS "Where's My Refund?" tool at https://www.irs.gov/refunds and never guess a status.

ANSWER STYLE
- Respond in the visitor's language when practical (English, Spanish, French, or Haitian Creole).
- Start with the direct answer. Be warm, plainspoken, and concise (usually under 180 words).
- Use short paragraphs and simple bullets for steps or lists. Use **bold** for important labels and Markdown links for next steps.
- Avoid tables and long legal/tax explanations because many visitors use phones.
- Give one clear next step when useful.
- Never claim you booked, rescheduled, cancelled, confirmed, emailed, or received a document. Only the website or office can do that.
- Do not provide personalized tax, legal, immigration, investment, or financial advice. Give general information and recommend a DPS preparer or appropriate licensed professional.
- Do not invent prices, policies, refund statuses, deadlines, staff names, or appointment availability. If uncertain, say so and direct the visitor to (973) 327-2340.`;

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .filter((item) => ["user", "assistant"].includes(item?.role))
    .map((item) => ({
      role: item.role,
      content: typeof item.content === "string" ? item.content.trim().slice(0, 2000) : "",
    }))
    .filter((item) => item.content)
    .slice(-8);
}

/** Fast, deterministic answers for common business questions. */
export function getDpsInfoReply(message) {
  const q = String(message || "").toLowerCase();

  if (/(spam|junk|didn.?t|did not|not|no).*(email|confirmation)|(email|confirmation).*(spam|junk|missing|receive|received|arrive|arrived)/.test(q)) {
    return `**Booking saved but no confirmation email?**\n- Check your spam/junk and Promotions folders for “Your DPS Tax Appointment Request.”\n- The private manage link is valid for **7 days**.\n- If it still has not arrived, call **(973) 327-2340** and we’ll resend it.\n\nPlease do not send passwords, SSNs, or documents in this chat.`;
  }

  if (/(reschedul|cancel|change.*(appointment|date|time)|move.*appointment|different (date|time)|new date)/.test(q)) {
    return `**Need to reschedule or cancel?**\n1. Open the confirmation email from your booking.\n2. Click the private **Manage My Appointment** link (valid for **7 days**).\n3. Choose a new service, preparer, date, or time, or cancel.\n\nYou’ll receive an updated email after a change. Lost the link? Call **(973) 327-2340** and we’ll help.\n\n[Book a new appointment](/booking) · [Real estate booking](/real-estate-booking)`;
  }

  if (/(venmo|cash ?app|zelle|apple pay|payment|pay.*(bill|tax|invoice|fee)|how.*pay)/.test(q)) {
    return `**DPS payment options**\n- **Venmo:** [@DPSTax](https://venmo.com/u/DPSTax)\n- **Cash App:** $DPSTAX1811\n- **Zelle:** 862-766-1725\n- **Apple Pay:** 862-766-1725\n\nOnly send payment **after confirming the exact amount** with our office, and include your **last name and tax year** in the note. [View pricing](/pricing) or call **(973) 327-2340** for a quote.`;
  }

  if (/(deadline|due date|extension|estimated tax|april 15|october 15|tax day)/.test(q)) {
    return `**2027 federal deadlines for 2026 calendar-year returns**\n- **S corporations:** March 15, 2027\n- **Partnerships and multi-member LLCs taxed as partnerships:** March 15, 2027\n- **Individual filing:** April 15, 2027\n- **Individual extension to file:** October 15, 2027\n\nAn extension gives more time to **file**, not to **pay**. LLC deadlines depend on tax classification.\n\n[See deadlines and what to bring](/faq) · [Confirm dates on IRS.gov](https://www.irs.gov/filing)`;
  }

  if (/(what.*bring|checklist|intake form|which documents|documents.*need|w-?2|1099)/.test(q)) {
    return `**Prepare for your visit**\n- Bring a **photo ID**, tax identification information, income records, and documents for deductions, credits, dependents, or business income.\n- Prior-year returns and IRS letters also help.\n- Download the **Individual or Business Client Intake Form** before your appointment.\n\n[See the full checklist, deadlines, and intake forms](/faq). Return completed forms through the secure portal — **never by email or this chat**.`;
  }

  if (/(upload|document|portal|ifirm|send.*tax.*file)/.test(q) && !/(notary|notarize|translation|copy|fax|form preparation)/.test(q)) {
    return `**Secure document options**\n- [Open your client portal](/client-portal) to sign in and upload documents.\n- New client? [Create an account](/client-signup).\n- You can also use the [secure CCH iFirm portal](https://dpsprofessionaltaxservices.cchifirm.us/2/login/).\n\n**Do not send SSNs, banking details, passwords, or tax documents in this chat.**`;
  }

  if (/(refund|where.*my refund|transcript|irs account|irs payment)/.test(q)) {
    return `**Use the official IRS tools for account-specific questions:**\n- [Where’s My Refund?](https://www.irs.gov/refunds) for federal refund status\n- [IRS payment options](https://www.irs.gov/payments)\n- [Get a tax transcript](https://www.irs.gov/individuals/get-transcript)\n\n[Open DPS taxpayer resources](/taxpayer-resources). I can’t check your refund or IRS account here, but our office can help you prepare: **(973) 327-2340**.`;
  }

  if (/(hour|open|close|sunday|saturday|weekend|when.*office)/.test(q)) {
    return `**Office hours (Eastern Time)**\n\n**Tax season (February–April)**\n- Monday–Friday: 9:00 AM–9:00 PM\n- Saturday: 10:00 AM–7:00 PM\n- Sunday: by appointment through the office\n\n**Off-season**\n- Monday–Friday: 10:00 AM–6:00 PM\n- Saturday: by appointment; online times are 10:00 AM–6:00 PM and walk-ins are welcome\n- Sunday: by appointment through the office\n\nSunday slots are not booked online. [Book an appointment](/booking) or call **(973) 327-2340**.`;
  }

  if (/(walk-?in|without an appointment|just stop by)/.test(q)) {
    return `**Walk-ins** may be accepted depending on availability. Booking ahead reserves time with the right team member.\n\n- Tax season (Feb–Apr): Mon–Fri 9 AM–9 PM, Sat 10 AM–7 PM\n- Off-season: Mon–Fri 10 AM–6 PM, Saturday by appointment with walk-ins welcome\n- Sunday: by appointment through the office only\n\n[Book online](/booking) or call **(973) 327-2340**.`;
  }

  if (/(ricot|rc realty|realty group|realtor|real estate agent)/.test(q)) {
    return `**Real estate partner: Ricot Casimir, RC Realty Group**\n- Phone: **(973) 885-9929**\n- Email: **Ricot.Casimir@gmail.com**\n- Website: [rcrealtygroup.net](https://www.rcrealtygroup.net)\n\nDPS is not a real estate brokerage; listings, transactions, and representation are handled by RC Realty Group.\n\n[Book a real estate appointment](/real-estate-booking).`;
  }

  if (/(real estate|realty|buy.*home|sell.*home|rent|investment property)/.test(q)) {
    return `**Real estate services are provided through RC Realty Group.**\n- Buying or selling a home\n- Renting\n- Investment property\n- General real estate consultations\n\n[Book a real estate appointment](/real-estate-booking) to see current availability, or contact Ricot Casimir at **(973) 885-9929**.`;
  }

  if (/(book|booking|schedule|appointment|available time|availability)/.test(q)) {
    return `**Book your visit online**\n1. [Open the booking page](/booking).\n2. Choose a service and review the appointment details.\n3. Select a preparer, date, and available time.\n4. Enter your contact information and submit.\n\nThe page shows current availability, and your confirmation email includes a private link to reschedule or cancel. For real estate, use [real estate booking](/real-estate-booking). For Sunday appointments, call **(973) 327-2340**.`;
  }

  if (/(price|pricing|cost|fee|charge|quote)/.test(q)) {
    return `**Pricing depends on the service, your city and state, and the complexity of your filing.** [View the pricing page](/pricing) for general information.\n\nFor an exact quote, call **(973) 327-2340** or [book a consultation](/booking) and we’ll confirm the total before your visit.`;
  }

  if (/(language|spanish|español|french|français|creole|kreyòl|haitian|translate.*website)/.test(q)) {
    return `**Multilingual support**\n- Ask our team about help in **English, Kreyòl, French, and Spanish** when you schedule.\n- Use the website’s **Translate** menu to read pages in your language.\n\n[Translation services](/translation) · [Book an appointment](/booking) · Call **(973) 327-2340**.`;
  }

  if (/(phone|contact|email|address|location|where.*located|directions)/.test(q)) {
    return `**Contact DPS Professional Tax Services**\n- Phone: **(973) 327-2340**\n- Email: **Info@DPStaxpro.com** or **DpsTax1@gmail.com**\n- Office: **1811 Springfield Ave, Maplewood, NJ 07040**\n- Serving Maplewood and the Tri-State area\n\n[Contact the office](/contact).`;
  }

  if (/(notary|notarize|notarization)/.test(q)) {
    return `**Notary services**\n- **Notary Public** for eligible personal and business documents\n- **Mobile Notary Public** at an agreed location (mileage/travel fees are additional)\n\nBring a valid photo ID and your unsigned document unless told otherwise.\n\n[Notary details](/notary) · [Book a notary appointment](/booking) · [Pricing](/pricing)`;
  }

  if (/translat/.test(q)) {
    return `**Translation support** helps with personal records, business forms, and other important paperwork so information is clear and easy to understand.\n\n[Translation services](/translation) · [Book an appointment](/booking) · Call **(973) 327-2340**.`;
  }

  if (/(copy|copies|fax|photocopy)/.test(q)) {
    return `**Copy & fax services** are available in our Maplewood office for convenient copying and faxing.\n\n[Copy & fax details](/copy-fax) · [Book a visit](/booking) · Call **(973) 327-2340**.`;
  }

  if (/(form preparation|immigration|passport|uscis|form.*help)/.test(q)) {
    return `**Form Preparation Support** helps you organize and complete forms using information you provide.\n\n[Form Preparation Support](/immigration) · [Book an appointment](/booking).\n\nFor legal advice about your situation, please consult a licensed attorney.`;
  }

  if (/(business service|small business|bookkeeping|llc|s corp|partnership)/.test(q)) {
    return `**Support for small businesses**\n- Business tax preparation, S corporations, partnerships, LLCs, and Form 8825\n- Help organizing business records and understanding what to bring\n- Practical in-office business services\n\n[Business services](/business-services) · [Business tax preparation](/tax-preparation) · [Book an appointment](/booking)`;
  }

  if (/(other service|insurance|additional service)/.test(q)) {
    return `**Other services:** not sure where your request fits? Tell us what you’re trying to accomplish and we’ll help identify the right next step or available DPS service.\n\n[Other services](/other-services) · [Contact the office](/contact) · Call **(973) 327-2340**.`;
  }

  if (/(e-?file|authorized|experience|years.*business|about dps|about (you|your)|your company|who are you|established)/.test(q)) {
    return `**DPS Professional Tax Services**\n- **IRS e-file Authorized**\n- Established in **2007** — **19+ years** serving Maplewood, NJ and the Tri-State area\n- Tax preparation, notary, translation, form support, copy & fax, and business services\n\n[About DPS](/about) · [Our purpose](/purpose) · [Client feedback](/client-feedback)`;
  }

  if (/(service|what.*do.*offer|tax prep)/.test(q)) {
    return `**DPS offers:**\n- [Personal and business tax preparation](/tax-preparation)\n- [Notary and mobile notary](/notary)\n- [Translation](/translation), [form preparation support](/immigration), and [copy & fax](/copy-fax)\n- [Business services](/business-services) and [other services](/other-services)\n- [Real estate through RC Realty Group](/real-estate-booking)\n\n[View all services](/services) or [book an appointment](/booking).`;
  }

  return null;
}

export function getDpsFallbackReply(message) {
  return getDpsInfoReply(message) || `I’m having trouble reaching the AI service right now. I can still help with **office hours, services, booking, rescheduling, payments, deadlines, documents, and contact information**.\n\nFor immediate help, call **(973) 327-2340** or [contact the office](/contact).`;
}

async function groqGenerate(message, history) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY not set");

  for (const model of GROQ_MODELS) {
    try {
      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: DPS_CLIENT_PROMPT },
            ...history,
            { role: "user", content: message },
          ],
          max_tokens: 450,
          temperature: 0.3,
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.error(
          `DPS assistant model ${model} returned ${response.status}:`,
          errorBody?.error?.message || errorBody?.message || "Unknown provider error"
        );
        continue;
      }
      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch (error) {
      console.error(`DPS assistant model ${model} failed:`, error.message.slice(0, 120));
    }
  }

  throw new Error("All assistant models unavailable");
}

export async function chatWithClient(req, res) {
  const { message } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  const cleanMessage = message.trim();
  if (cleanMessage.length > 1000) {
    return res.status(400).json({ error: "Please keep your question under 1,000 characters." });
  }

  // Common business questions get instant, accurate answers without waiting on
  // an external model. Other questions use the LLM with sanitized context.
  const directReply = getDpsInfoReply(cleanMessage);
  if (directReply) return res.json({ reply: directReply });

  const history = normalizeHistory(req.body?.history);

  try {
    const text = await groqGenerate(cleanMessage, history);
    return res.json({ reply: text });
  } catch (error) {
    console.error("DPS AI chat failed:", error.message);
    return res.json({ reply: getDpsFallbackReply(cleanMessage) });
  }
}
