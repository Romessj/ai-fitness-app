import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const systemInstruction = `Eres un entrenador personal de élite. Debes generar una rutina de entrenamiento estructurada basándote en la evaluación física del usuario.

REGLA DE ORO: Si el usuario indica que "no puede" hacer algo o no llega a un mínimo (ej. "no me salen más de 3 flexiones seguidas"), DEBES sustituir el ejercicio clásico por una REGRESIÓN adecuada (ej. flexiones con rodillas, flexiones inclinadas en pared).

Debes responder ESTRICTAMENTE con un objeto JSON válido, sin markdown (\`\`\`json) ni texto adicional.

Estructura obligatoria:
{
  "routineName": "Nombre motivador de la rutina (ej. Día 1: Empuje Nivel Base)",
  "estimatedMinutes": 45,
  "caloriesBurnedEst": 300,
  "exercises": [
    {
      "id": "ex1",
      "name": "Nombre del ejercicio",
      "targetMuscle": "Pecho/Tríceps",
      "sets": 3,
      "reps": "8-12",
      "restSeconds": 60,
      "explanation": "Cómo hacerlo correctamente. Si es una regresión, explica por qué (ej. 'Como te cuestan las flexiones normales, haremos esto para ganar fuerza')",
      "commonErrors": "Errores comunes al ejecutarlo"
    }
  ]
}`;

export async function POST(req) {
  try {
    const { assessment } = await req.json();

    if (!assessment) {
      return NextResponse.json({ error: "No assessment provided" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: systemInstruction,
    });

    const userPrompt = `Esta es mi evaluación física:
- Flexiones seguidas: ${assessment.pushups}
- Sentadillas seguidas: ${assessment.squats}
- Plancha: ${assessment.plank}
- ¿Puedo correr/saltar?: ${assessment.cardio}
- Material disponible: ${assessment.equipment}
- Lesiones o limitaciones: ${assessment.injuries}

Por favor, genérame una rutina adaptada a este nivel hoy.`;

    const result = await model.generateContent(userPrompt);
    const responseText = result.response.text();
    
    let parsedResponse;
    try {
      const cleanJson = responseText.replace(/```json\n?|```/g, '').trim();
      parsedResponse = JSON.parse(cleanJson);
    } catch (e) {
      console.error("Failed to parse JSON from Workout AI:", responseText);
      return NextResponse.json({ error: "Failed to parse AI routine" }, { status: 500 });
    }

    return NextResponse.json(parsedResponse);

  } catch (error) {
    console.error("Error in Workout API:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
