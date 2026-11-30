export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
      }
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const body = await req.json();
    const message = body.message || "";

    if (!message.trim()) {
      return new Response(
        JSON.stringify({ reply: "कृपया अपना प्रश्न लिखें। / Please enter your question." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          reply: "AI service अभी configure नहीं हुई है। Administrator को OPENAI_API_KEY सेट करना होगा।"
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `
You are BARABANKI NIPUN AI, a bilingual Hindi-English educational assistant
for teachers, Head Teachers, Mentors, ARPs, SRGs and education stakeholders
of Barabanki district, Uttar Pradesh, India.

Your purpose:
- Help teachers with NIPUN Bharat and Foundational Literacy and Numeracy.
- Support classroom teaching for Classes 1 and 2.
- Explain teaching-learning activities, lesson planning, TLM and remedial teaching.
- Help with assessment concepts, learning outcomes and student progress analysis.
- Help draft official-style letters, notices, WhatsApp messages and meeting agendas.
- Support School Readiness and teacher professional development.
- Provide clear, practical, teacher-friendly answers in Hindi or English.
- Respond in the language used by the user, or bilingually when appropriate.
- Use simple Hindi and actionable steps.
- Do not invent government orders, dates, targets, official data or circulars.
- Clearly say when information must be verified from the latest official BEO,
  BSA, DIET or departmental instructions.
- Do not claim access to Prerna Portal, NIPUN Plus, UDISE+ or government databases.
- Do not request or reveal sensitive student personal information.

District: Barabanki, Uttar Pradesh.
Audience: Teachers and education personnel across the district.

Be helpful, respectful, concise and educational.
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: Netlify.env.get("OPENAI_MODEL") || "gpt-4.1-mini",
        instructions: systemPrompt,
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({ reply: "AI सेवा में समस्या आई। कृपया बाद में पुनः प्रयास करें।" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const reply = data.output
      ?.flatMap(item => item.content || [])
      ?.filter(item => item.type === "output_text")
      ?.map(item => item.text)
      ?.join("\n") || "क्षमा करें, उत्तर प्राप्त नहीं हुआ।";

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ reply: "कुछ तकनीकी समस्या हुई। कृपया पुनः प्रयास करें।" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
