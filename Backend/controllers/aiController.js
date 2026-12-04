const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b", "openai/gpt-oss-120b"];

const DPS_CLIENT_PROMPT = `You are the DPS Assistant on the DPS Professional Tax Services website. Help visitors and clients understand services, booking, documents, office hours, and general next steps.

VERIFIED BUSINESS INFORMATION
- Office: 1811 Springfield Ave, Maplewood, NJ 07040
- Phone: (973) 327-2340
- Email: Info@DPStaxpro.com and DpsTax1@gmail.com
- Serving Maplewood, NJ and the Tri-State area. Established 2007.
- Office hours are Eastern Time.
- Tax season (February-April): Monday-Friday 9:00 AM-9:00 PM; Saturday 10:00 AM-7:00 PM; Sunday by appointment only through the office.
- Off-season: Monday-Friday 10:00 AM-6:00 PM; Saturday by appointment, 10:00 AM-6:00 PM online availability, walk-ins welcome; Sunday by appointment only through the office.
- Online booking is not offered on Sundays.

SERVICES
- Personal and business tax preparation, tax consultations, amended returns, S corporations, partnerships/LLC/Form 8825, estates and trusts, tax return pickup
- Notary Public and Mobile Notary Public
- Translation, form preparation support, copy and fax, business services, immigration services, and insurance services
- Real estate through RC Realty Group: buying, selling, renting, investment property, and real estate consultations

VALID WEBSITE LINKS
- Book tax or other services: [Book an appointment](/booking)
- Book real estate: [Real estate booking](/real-estate-booking)
- Services: [View services](/services)
- Pricing: [View pricing](/pricing)
- Contact: [Contact the office](/contact)
- Client signup: [Create a client account](/client-signup)
- Client login/documents: [Open the client portal](/client-portal)
- FAQ: [Read the FAQ](/faq)
- Secure CCH iFirm portal: https://dpsprofessionaltaxservices.cchifirm.us/2/login/

BOOKING AND DOCUMENT GUIDANCE
- The booking page shows current available times. Do not invent availability or claim a slot is available.
- A successful tax booking is saved and normally produces a confirmation email with a private Manage My Appointment link. The link is valid for seven days.
- For a missing confirmation email, suggest checking spam/junk/Promotions, then calling (973) 327-2340 for a resend.
- Clients can upload documents through their client portal. CCH iFirm is also linked on the booking page.
- Never ask for Social Security numbers, tax IDs, bank/card numbers, passwords, or document contents in chat. Tell users to use the secure portal.
- Pricing varies; use the pricing page for general information and the office for an exact quote.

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

  if (/(hour|open|close|sunday|saturday|weekend|when.*office)/.test(q)) {
    return `**Office hours (Eastern Time)**\n\n**Tax season (February–April)**\n- Monday–Friday: 9:00 AM–9:00 PM\n- Saturday: 10:00 AM–7:00 PM\n- Sunday: by appointment through the office\n\n**Off-season**\n- Monday–Friday: 10:00 AM–6:00 PM\n- Saturday: by appointment; online times are 10:00 AM–6:00 PM and walk-ins are welcome\n- Sunday: by appointment through the office\n\nSunday slots are not booked online. [Book an appointment](/booking) or call **(973) 327-2340**.`;
  }

  if (/(real estate|realty|buy.*home|sell.*home|rent|investment property)/.test(q)) {
    return `**Real estate services are provided through RC Realty Group.**\n- Buying or selling a home\n- Renting\n- Investment property\n- General real estate consultations\n\n[Book a real estate appointment](/real-estate-booking) to see current availability.`;
  }

  if (/(upload|document|intake|portal|ifirm|send.*tax.*file)/.test(q)) {
    return `**Secure document options**\n- [Open your client portal](/client-portal) to sign in and upload documents.\n- New client? [Create an account](/client-signup).\n- You can also use the [secure CCH iFirm portal](https://dpsprofessionaltaxservices.cchifirm.us/2/login/).\n\n**Do not send SSNs, banking details, passwords, or tax documents in this chat.**`;
  }

  if (/(book|booking|schedule|appointment|available time|availability)/.test(q)) {
    return `**Book your visit online**\n1. [Open the booking page](/booking).\n2. Choose a service and review the appointment details.\n3. Select a preparer, date, and available time.\n4. Enter your contact information and submit.\n\nThe page shows current availability. For real estate, use [real estate booking](/real-estate-booking). For Sunday appointments, call **(973) 327-2340**.`;
  }

  if (/(price|pricing|cost|fee|charge|quote)/.test(q)) {
    return `**Pricing depends on the service and your situation.** [View the pricing page](/pricing) for general information. For an exact quote, call **(973) 327-2340** or [book a consultation](/booking).`;
  }

  if (/(phone|contact|email|address|location|where.*located|directions)/.test(q)) {
    return `**Contact DPS Professional Tax Services**\n- Phone: **(973) 327-2340**\n- Email: **Info@DPStaxpro.com** or **DpsTax1@gmail.com**\n- Office: **1811 Springfield Ave, Maplewood, NJ 07040**\n- Serving Maplewood and the Tri-State area\n\n[Contact the office](/contact).`;
  }

  if (/(service|what.*do.*offer|tax prep|notary|translation|immigration|insurance)/.test(q)) {
    return `**DPS offers:**\n- Personal and business tax preparation and consultations\n- Notary and mobile notary\n- Translation, form support, copy and fax\n- Business, immigration, and insurance services\n- Real estate through RC Realty Group\n\n[View services](/services) or [book an appointment](/booking).`;
  }

  return null;
}

export function getDpsFallbackReply(message) {
  return getDpsInfoReply(message) || `I’m having trouble reaching the AI service right now. I can still help with **office hours, services, booking, documents, pricing, and contact information**.\n\nFor immediate help, call **(973) 327-2340** or [contact the office](/contact).`;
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
