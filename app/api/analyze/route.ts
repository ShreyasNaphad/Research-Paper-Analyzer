import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { extractText } from "unpdf";

// Configure Groq
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
    console.log("Analyze request received");
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            console.error("No file provided in request");
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        console.log(`Processing file: ${file.name} (${file.type})`);

        // Convert file to ArrayBuffer
        const bytes = await file.arrayBuffer();

        let extractedText = "";

        if (file.type === "application/pdf") {
            try {
                // Extract text using unpdf
                const { text } = await extractText(new Uint8Array(bytes), { mergePages: true });
                extractedText = text;

                console.log(`Extracted ${extractedText.length} characters from PDF`);
            } catch (pdfError: any) {
                console.error("PDF Parsing Error:", pdfError);
                return NextResponse.json({ error: "Failed to parse PDF: " + pdfError.message }, { status: 500 });
            }
        } else {

            return NextResponse.json({ error: "Unsupported file type. Only PDF is supported." }, { status: 400 });
        }

        if (!extractedText || extractedText.trim().length < 50) {
            console.warn("Extracted text too short or empty");
            return NextResponse.json({ error: "Could not extract enough text from the document. The PDF might be an image or protected." }, { status: 400 });
        }

        if (!process.env.GROQ_API_KEY) {
            console.error("GROQ_API_KEY is not set");
            return NextResponse.json({ error: "API key configuration error" }, { status: 500 });
        }

        console.log("Calling Groq API...");
        // Call Groq API
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: `You are a research paper analysis expert. Your task is to analyze a research paper and provide a structured JSON response. 
          The JSON must follow this exact interface:
          {
            "title": string,
            "summary": string,
            "keyInsights": string[],
            "methodology": string,
            "results": string,
            "conclusions": string,
            "limitations": string[],
            "fieldOfStudy": string,
            "quiz": [
              {
                "question": string,
                "options": string[],
                "correctAnswer": string,
                "explanation": string
              }
            ]
          }
          Provide exactly 5 high-quality quiz questions. Return ONLY the JSON object. Do not include any other text.`
                },
                {
                    role: "user",
                    content: `Analyze the following research paper text and provide the JSON analysis:\n\n${extractedText.substring(0, 30000)}`
                }
            ],
            response_format: { type: "json_object" },
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("Empty response from Groq");
        }

        console.log("Successfully received response from Groq");
        const analysis = JSON.parse(content);

        return NextResponse.json(analysis);
    } catch (error: any) {
        console.error("Unexpected Analysis Error:", error);
        return NextResponse.json(
            { error: error.message || "An unexpected error occurred during analysis" },
            { status: 500 }
        );
    }
}
