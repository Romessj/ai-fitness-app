"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";

const STEPS = [
  { id: "personal", title: "Datos Personales" },
  { id: "activity", title: "Nivel de Actividad" },
  { id: "goals", title: "Tus Objetivos" },
  { id: "training", title: "Entrenamiento" },
];

export default function Onboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    weight: "",
    height: "",
    activityLevel: "",
    mainGoal: "",
    targetWeeks: "",
    trainingLevel: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Calculate BMR and TDEE here, then save to state/localstorage and redirect to dashboard
      calculateAndSaveGoals();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const calculateAndSaveGoals = () => {
    // Mifflin-St Jeor Equation
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    const age = parseFloat(formData.age);
    
    let bmr = 0;
    if (formData.gender === "male") {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      high: 1.725
    };
    
    const tdee = bmr * activityMultipliers[formData.activityLevel];
    
    let dailyTarget = tdee;
    if (formData.mainGoal === "cut") {
      dailyTarget -= 500; // 500 kcal deficit
    } else if (formData.mainGoal === "bulk") {
      dailyTarget += 500; // 500 kcal surplus
    } // recomp stays at maintenance

    const goals = {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      dailyTarget: Math.round(dailyTarget),
      deficit: Math.round(dailyTarget - tdee)
    };

    localStorage.setItem("userProfile", JSON.stringify(formData));
    localStorage.setItem("userGoals", JSON.stringify(goals));
    
    router.push("/dashboard");
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className={styles.formGroup}>
            <div className={styles.inputRow}>
              <div className={styles.inputItem}>
                <label>Edad</label>
                <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Ej. 25" className={styles.input} />
              </div>
              <div className={styles.inputItem}>
                <label>Sexo</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className={styles.select}>
                  <option value="">Selecciona...</option>
                  <option value="male">Hombre</option>
                  <option value="female">Mujer</option>
                </select>
              </div>
            </div>
            <div className={styles.inputRow}>
              <div className={styles.inputItem}>
                <label>Peso (kg)</label>
                <input type="number" name="weight" value={formData.weight} onChange={handleChange} placeholder="Ej. 75" className={styles.input} />
              </div>
              <div className={styles.inputItem}>
                <label>Altura (cm)</label>
                <input type="number" name="height" value={formData.height} onChange={handleChange} placeholder="Ej. 180" className={styles.input} />
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className={styles.formGroup}>
            <label>Nivel de Actividad Diaria</label>
            <div className={styles.radioGroup}>
              {[
                { value: "sedentary", label: "Sedentario", desc: "Poco o ningún ejercicio" },
                { value: "light", label: "Ligero", desc: "Ejercicio ligero 1-3 días/semana" },
                { value: "moderate", label: "Moderado", desc: "Ejercicio moderado 3-5 días/semana" },
                { value: "high", label: "Alto", desc: "Ejercicio fuerte 6-7 días/semana" },
              ].map((act) => (
                <label key={act.value} className={`${styles.radioCard} ${formData.activityLevel === act.value ? styles.active : ""}`}>
                  <input type="radio" name="activityLevel" value={act.value} checked={formData.activityLevel === act.value} onChange={handleChange} className={styles.hiddenRadio} />
                  <div className={styles.radioContent}>
                    <h4>{act.label}</h4>
                    <p>{act.desc}</p>
                  </div>
                  {formData.activityLevel === act.value && <CheckCircle className={styles.checkIcon} size={20} />}
                </label>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className={styles.formGroup}>
            <label>Objetivo Principal</label>
            <select name="mainGoal" value={formData.mainGoal} onChange={handleChange} className={styles.select}>
              <option value="">Selecciona...</option>
              <option value="cut">Definición (Pérdida de Grasa)</option>
              <option value="bulk">Volumen (Ganancia Muscular)</option>
              <option value="recomp">Recomposición Corporal</option>
            </select>
            
            <label style={{ marginTop: "1rem", display: "block" }}>Tiempo Objetivo (Semanas)</label>
            <input type="number" name="targetWeeks" value={formData.targetWeeks} onChange={handleChange} placeholder="Ej. 12" className={styles.input} />
          </div>
        );
      case 3:
        return (
          <div className={styles.formGroup}>
            <label>Nivel de Entrenamiento</label>
            <div className={styles.radioGroup}>
              {[
                { value: "beginner", label: "Principiante", desc: "Nunca he entrenado o llevo poco tiempo" },
                { value: "intermediate", label: "Intermedio", desc: "Entreno regularmente (1-2 años)" },
                { value: "advanced", label: "Avanzado", desc: "Entrenamiento consistente (+2 años)" },
              ].map((lvl) => (
                <label key={lvl.value} className={`${styles.radioCard} ${formData.trainingLevel === lvl.value ? styles.active : ""}`}>
                  <input type="radio" name="trainingLevel" value={lvl.value} checked={formData.trainingLevel === lvl.value} onChange={handleChange} className={styles.hiddenRadio} />
                  <div className={styles.radioContent}>
                    <h4>{lvl.label}</h4>
                    <p>{lvl.desc}</p>
                  </div>
                  {formData.trainingLevel === lvl.value && <CheckCircle className={styles.checkIcon} size={20} />}
                </label>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0: return formData.age && formData.gender && formData.weight && formData.height;
      case 1: return formData.activityLevel !== "";
      case 2: return formData.mainGoal && formData.targetWeeks;
      case 3: return formData.trainingLevel !== "";
      default: return false;
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <div className={styles.progressContainer}>
          <div className={styles.progressBar} style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }} />
        </div>
        
        <div className={styles.header}>
          <h2 className="h2">{STEPS[currentStep].title}</h2>
          <p className={styles.stepIndicator}>Paso {currentStep + 1} de {STEPS.length}</p>
        </div>

        <div className={styles.content}>
          {renderStepContent()}
        </div>

        <div className={styles.footer}>
          <button className={`btn-secondary ${styles.btnBack}`} onClick={handleBack} disabled={currentStep === 0}>
            <ArrowLeft size={18} /> Atrás
          </button>
          <button className="btn-primary" onClick={handleNext} disabled={!isStepValid()}>
            {currentStep === STEPS.length - 1 ? "Finalizar" : "Siguiente"} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </main>
  );
}
