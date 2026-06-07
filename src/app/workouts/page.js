"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { ArrowLeft, CheckCircle, Flame, Dumbbell, Clock } from "lucide-react";
import Link from "next/link";

export default function Workouts() {
  const router = useRouter();
  const [routine, setRoutine] = useState(null);
  const [completedExercises, setCompletedExercises] = useState({});
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const savedRoutine = localStorage.getItem("currentRoutine");
    if (savedRoutine) {
      setRoutine(JSON.parse(savedRoutine));
    } else {
      router.push("/workouts/assessment");
    }
  }, [router]);

  const toggleExercise = (id) => {
    setCompletedExercises(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleFinishRoutine = () => {
    // Gamification Logic
    const savedXP = parseInt(localStorage.getItem("userXP") || "0");
    const newXP = savedXP + 50; // 50 XP per routine
    localStorage.setItem("userXP", newXP.toString());

    // Streaks
    const currentStreak = parseInt(localStorage.getItem("userStreak") || "0");
    localStorage.setItem("userStreak", (currentStreak + 1).toString());

    // Update Daily Calories Burned
    if (routine.caloriesBurnedEst) {
      const savedStats = JSON.parse(localStorage.getItem("dailyStats") || '{"consumed": 0, "burned": 0, "steps": 0}');
      savedStats.burned += routine.caloriesBurnedEst;
      localStorage.setItem("dailyStats", JSON.stringify(savedStats));
    }

    setIsFinished(true);
    
    // Redirect to Dashboard after 3 seconds
    setTimeout(() => {
      localStorage.removeItem("currentRoutine"); // Clear current so they need to generate a new one next time
      router.push("/dashboard");
    }, 3000);
  };

  if (!routine) return <div className={styles.loading}>Cargando rutina...</div>;

  const totalExercises = routine.exercises.length;
  const completedCount = Object.values(completedExercises).filter(Boolean).length;
  const allCompleted = completedCount === totalExercises && totalExercises > 0;

  if (isFinished) {
    return (
      <div className={styles.finishedContainer}>
        <div className={styles.celebration}>
          <Flame size={64} color="var(--accent-red)" />
          <h1 className="h1">¡Rutina Completada!</h1>
          <p>Has ganado +50 XP y aumentado tu racha diaria.</p>
          <p className={styles.redirectText}>Volviendo al Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <Link href="/dashboard" className={styles.backButton}>
            <ArrowLeft size={24} />
          </Link>
          <div className={styles.progressText}>
            {completedCount} / {totalExercises} Completados
          </div>
        </div>
        <h1 className="h2">{routine.routineName}</h1>
        <div className={styles.routineMeta}>
          <span className={styles.metaBadge}><Clock size={16} /> {routine.estimatedMinutes} min</span>
          <span className={styles.metaBadge}><Flame size={16} color="var(--accent-red)"/> {routine.caloriesBurnedEst} kcal</span>
        </div>
      </header>

      <main className={styles.exerciseList}>
        {routine.exercises.map((ex, index) => {
          const isDone = completedExercises[ex.id];
          return (
            <div key={ex.id} className={`${styles.exerciseCard} ${isDone ? styles.done : ""}`} onClick={() => toggleExercise(ex.id)}>
              <div className={styles.exHeader}>
                <div className={styles.exTitleGroup}>
                  <span className={styles.exNumber}>{index + 1}</span>
                  <h3>{ex.name}</h3>
                </div>
                <button className={`${styles.checkBtn} ${isDone ? styles.checkBtnDone : ""}`}>
                  <CheckCircle size={24} />
                </button>
              </div>

              <div className={styles.exDetails}>
                <div className={styles.exTarget}>{ex.targetMuscle}</div>
                <div className={styles.exMetrics}>
                  <strong>{ex.sets}</strong> series × <strong>{ex.reps}</strong> repeticiones
                </div>
                <div className={styles.exRest}>
                  Descanso: {ex.restSeconds}s
                </div>
              </div>

              <div className={styles.exInstructions}>
                <p><strong>Instrucciones:</strong> {ex.explanation}</p>
                {ex.commonErrors && (
                  <p className={styles.exErrors}><strong>Evita:</strong> {ex.commonErrors}</p>
                )}
              </div>
            </div>
          );
        })}

        <button 
          className={`btn-primary ${styles.finishBtn}`} 
          onClick={handleFinishRoutine}
          disabled={!allCompleted}
        >
          {allCompleted ? "Finalizar Entrenamiento" : "Completa todos los ejercicios"}
        </button>
      </main>
    </div>
  );
}
