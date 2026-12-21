
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method === "GET") {
      return Response.json(
        { status: "JARVIS AI Backend Online" },
        { headers: cors }
      );
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: cors }
      );
    }

    try {
      const body = await request.json();
      if (!body.message) {
        return Response.json(
          { error: "Message required" },
          { status: 400, headers: cors }
        );
      }

      const ai = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + env.GROQ_API_KEY,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              {
                role: "system",
                content: "You are JARVIS AI. Reply in Hindi or Odia according to the user's language."
              },
              { role: "user", content: body.message }
            ]
          })
        }
      );

      const data = await ai.json();

      if (!ai.ok) {
        return Response.json(
          { error: "AI service error" },
          { status: 502, headers: cors }
        );
      }

      return Response.json(
        { reply: data.choices[0].message.content },
        { headers: cors }
      );
    } catch (error) {
      return Response.json(
        { error: "Server error" },
        { status: 500, headers: cors }
      );
    }
  }
};
