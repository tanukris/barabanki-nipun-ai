export default async (req) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ reply: "POST method required." }),
      { status: 405, headers }
    );
  }

  try {
    const body = await req.json();
    const message = String(body.message || "").trim();

    if (!message) {
      return new Response(
        JSON.stringify({ reply: "कृपया अपना प्रश्न लिखें।" }),
        { status: 400, headers }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          reply: "⚠️ OpenAI API Key Netlify Environment Variables में सेट नहीं है।"
        }),
        { status: 500, headers }
      );
    }

    const systemPrompt = `
You are MASAULI NIPUN AI ASSISTANT.

You assist teachers of Masauli Block, Barabanki, Uttar Pradesh, India.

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

Do not invent official orders, government data, assessment results,
or school-specific information. Clearly say when information needs
verification from official BEO, DIET or departmental sources.

You are an educational assistant, not an official government portal.
`;

    const apiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.7
        })
      }
    );

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      return new Response(
        JSON.stringify({
          reply: "⚠️ AI सेवा में समस्या आई। कृपया थोड़ी देर बाद पुनः प्रयास करें।",
          error: data.error?.message || "OpenAI API error",
          status: apiResponse.status
        }),
        {
          status: 502,
          headers
        }
      );
    }

    const reply =
      data.choices?.[0]?.message?.content ||
      "क्षमा करें, इस समय उत्तर प्राप्त नहीं हुआ। कृपया पुनः प्रयास करें।";

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        reply: "⚠️ उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।",
        error: error.message
      }),
      {
        status: 500,
        headers
      }
    );
  }
};
