import "@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export default {
  async fetch(req: Request) {
    // Handle CORS
    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders })
    }

    try {
      const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY');
      if (!GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is not set.");
      }

      // We expect the client to send a FormData with an 'audio' file
      const formData = await req.formData();
      const audioFile = formData.get('audio') as File;

      if (!audioFile) {
        return new Response(
          JSON.stringify({ error: "No audio file provided" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Step 1: Transcribe with Groq Whisper
      const whisperFormData = new FormData();
      whisperFormData.append('file', audioFile);
      whisperFormData.append('model', 'whisper-large-v3-turbo'); // Groq's whisper model
      whisperFormData.append('response_format', 'json');

      const transcribeRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
        },
        body: whisperFormData,
      });

      if (!transcribeRes.ok) {
        const err = await transcribeRes.text();
        throw new Error(`Transcription failed: ${err}`);
      }

      const transcribeData = await transcribeRes.json();
      const transcript = transcribeData.text;

      // Step 2: Get feedback from LLM
      const prompt = `You are an expert speech therapist helping someone with stammering/stuttering and speaking anxiety.
The user has provided a recording of their speech.
Here is the transcription:
"${transcript}"

Provide a brief, encouraging, and constructive piece of feedback (max 3 sentences). If the transcription is empty or unintelligible, gently suggest they try recording again.`;

      const chatRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 150,
        }),
      });

      if (!chatRes.ok) {
        const err = await chatRes.text();
        throw new Error(`LLM failed: ${err}`);
      }

      const chatData = await chatRes.json();
      const feedback = chatData.choices[0].message.content;

      return new Response(
        JSON.stringify({ transcript, feedback }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );

    } catch (error: any) {
      console.error(error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  }
}
