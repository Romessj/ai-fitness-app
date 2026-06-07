import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const systemInstruction = `Eres un nutricionista y entrenador experto de IA para una app de fitness.
El usuario te envía sus registros de comidas, preguntas o entrenamientos.
Si el usuario envía una imagen, analízala para estimar las calorías y macronutrientes.
IMPORTANTE: Debes responder ESTRICTAMENTE en formato JSON válido.
No incluyas markdown como \`\`\`json, solo el objeto JSON puro.

Estructura obligatoria:
{
  "message": "Tu respuesta conversacional, motivadora y experta al usuario.",
  "caloriesConsumed": 0, // Número entero de calorías consumidas si registró comida, 0 si no.
  "caloriesBurned": 0 // Número entero de calorías quemadas si registró entrenamiento, 0 si no.
}

Calcula y estima las calorías basándote en cantidades típicas cuando no se especifiquen. Si es un menú de restaurante conocido (ej. McDonald's, Telepizza), usa estimaciones realistas de esos restaurantes.`;

export async function POST(req) {
  try {
    const { messages, imageBase64 } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    // Usar gemini-1.5-flash que es rápido y soporta visión multimodal
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: systemInstruction,
    });

    const userLastMessage = messages[messages.length - 1].content;
    const contents = [userLastMessage];

    if (imageBase64) {
      // Remove prefix like "data:image/jpeg;base64," if present
      const base64Data = imageBase64.split(",")[1] || imageBase64;
      const mimeType = imageBase64.split(";")[0].split(":")[1] || "image/jpeg";
      
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      });
    }

    const result = await model.generateContent(contents);
    const responseText = result.response.text();
    
    // Attempt to parse JSON safely
    let parsedResponse;
    try {
      // Clean possible markdown backticks
      const cleanJson = responseText.replace(/```json\n?|```/g, '').trim();
      parsedResponse = JSON.parse(cleanJson);
    } catch (e) {
      console.error("Failed to parse JSON from AI:", responseText);
      // Fallback if AI didn't follow JSON format strictly
      parsedResponse = {
        message: responseText,
        caloriesConsumed: 0,
        caloriesBurned: 0
      };
    }

    return NextResponse.json(parsedResponse);

  } catch (error) {
    console.error("Error in AI route:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
