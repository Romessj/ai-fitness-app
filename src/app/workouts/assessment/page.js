"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

export default function Assessment() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    pushups: "",
    squats: "",
    plank: "",
    cardio: "Sí, sin problemas",
    equipment: "Ninguno (Peso corporal)",
    injuries: "Ninguna",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment: formData })
      });

      if (res.ok) {
        const routine = await res.json();
        // Save routine to localStorage to be consumed by the /workouts page
        localStorage.setItem("currentRoutine", JSON.stringify(routine));
        router.push("/workouts");
      } else {
        alert("Error generando la rutina. Intenta de nuevo.");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backButton}>
          <ArrowLeft size={24} />
        </Link>
        <h1 className="h2" style={{ marginBottom: 0 }}>Evaluación Física</h1>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <p className={styles.description}>
            Para generarte la rutina perfecta, la IA necesita conocer tus capacidades reales. ¡Sé honesto!
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>¿Cuántas flexiones puedes hacer seguidas con buena técnica?</label>
              <input type="text" name="pushups" value={formData.pushups} onChange={handleChange} placeholder="Ej: Sé hacer pero no paso de 3" className={styles.input} required />
            </div>

            <div className={styles.formGroup}>
              <label>¿Cuántas sentadillas puedes hacer seguidas?</label>
              <input type="text" name="squats" value={formData.squats} onChange={handleChange} placeholder="Ej: Unas 20 sin cansarme mucho" className={styles.input} required />
            </div>

            <div className={styles.formGroup}>
              <label>¿Cuánto tiempo aguantas en posición de plancha abdominal?</label>
              <input type="text" name="plank" value={formData.plank} onChange={handleChange} placeholder="Ej: 30 segundos" className={styles.input} required />
            </div>

            <div className={styles.formGroup}>
              <label>¿Puedes correr o saltar? (Impacto)</label>
              <select name="cardio" value={formData.cardio} onChange={handleChange} className={styles.input}>
                <option value="Sí, sin problemas">Sí, sin problemas</option>
                <option value="No puedo hacer saltos">No puedo hacer saltos</option>
                <option value="No puedo correr">No puedo correr</option>
                <option value="Nada de impacto">Nada de impacto</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>¿Qué material tienes disponible?</label>
              <input type="text" name="equipment" value={formData.equipment} onChange={handleChange} placeholder="Ej: Un par de mancuernas de 5kg" className={styles.input} required />
            </div>

            <div className={styles.formGroup}>
              <label>¿Tienes alguna lesión o dolencia que debamos saber?</label>
              <input type="text" name="injuries" value={formData.injuries} onChange={handleChange} placeholder="Ej: Dolor en rodilla derecha al bajar mucho" className={styles.input} />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '10px' }} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className={styles.spinner} size={20} />
                  IA Generando Rutina...
                </>
              ) : (
                <>Generar Mi Rutina <ArrowRight size={20} /></>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
