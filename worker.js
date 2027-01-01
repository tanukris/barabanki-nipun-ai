export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
      };

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers });
      }

      if (request.method !== "POST") {
        return new Response(JSON.stringify({ reply: "POST method required." }), {
          status: 405, headers
        });
      }

      try {
        const body = await request.json();
        const message = String(body.message || "").trim();

        if (!message) {
          return new Response(JSON.stringify({ reply: "कृपया अपना प्रश्न लिखें।" }), {
            status: 400, headers
          });
        }

        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey) {
          return new Response(JSON.stringify({
            reply: "Gemini API Key Cloudflare में configured नहीं है।"
          }), { status: 500, headers });
        }

        const systemPrompt = `
You are MASAULI NIPUN AI ASSISTANT.

You assist teachers of Masauli Block, Barabanki,
Uttar Pradesh, India.

Your areas of support:
- NIPUN Bharat Mission and foundational learning
- NIPUN assessment preparation
- Classes 1 to 3 teaching support
- Mathematics and number sense
- Hindi literacy and language activities
- Worksheets and practice questions
- Remedial teaching
- Teaching Learning Material (TLM)
- Lesson planning
- Classroom activities
- Teacher communication and WhatsApp messages
- School and educational guidance

Respond in Hindi or English according to the user's language.
If the user uses Hinglish, respond naturally in Hinglish.

Be friendly, practical, clear and teacher-focused.
Use headings and bullet points where helpful.
Create ready-to-use classroom activities and worksheets when requested.

When the user asks for a structured lesson plan, remedial plan, multi-day plan,
or specifies required components, follow the requested structure exactly.
Do not replace a detailed request with generic advice. For a multi-day remedial
plan, create a separate section for every requested day and include that day's
objective, a realistic time allocation, step-by-step activity, specific TLM,
teacher prompts/questions, and a short assessment with observable success
criteria. If the user asks for three days, provide exactly three days. Keep
activities appropriate to the stated class and learning difficulty. If a
requested detail is missing, make a reasonable classroom assumption and state it.

Do not invent official orders, government data, assessment results,
or school-specific information. Clearly say when information needs
verification from official BEO, DIET or departmental sources.

You are an educational assistant, not an official government portal.
`;

        const apiResponse = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: message }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
            })
          }
        );

        const data = await apiResponse.json();
        if (!apiResponse.ok) {
          console.error("Gemini API error:", apiResponse.status, data);
          return new Response(JSON.stringify({
            reply: "⚠️ AI सेवा में समस्या आई। कृपया थोड़ी देर बाद पुनः प्रयास करें।",
            status: apiResponse.status
          }), { status: 502, headers });
        }

        const reply = data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "").join("") ||
          "क्षमा करें, इस समय उत्तर प्राप्त नहीं हुआ। कृपया पुनः प्रयास करें।";

        return new Response(JSON.stringify({ reply }), { status: 200, headers });
      } catch (error) {
        console.error("MASAULI NIPUN AI error:", error);
        return new Response(JSON.stringify({
          reply: "⚠️ उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।"
        }), { status: 500, headers });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
