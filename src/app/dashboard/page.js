"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { Activity, Flame, HeartPulse, Footprints, Utensils, MessageCircle, Trophy, Dumbbell, Star } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [goals, setGoals] = useState(null);
  const [profile, setProfile] = useState(null);
  
  const [dailyStats, setDailyStats] = useState({
    consumed: 0,
    burned: 0,
    steps: 0,
  });

  const [gamification, setGamification] = useState({
    xp: 0,
    level: 1,
    streak: 0
  });

  useEffect(() => {
    const savedGoals = localStorage.getItem("userGoals");
    const savedProfile = localStorage.getItem("userProfile");
    const savedStats = localStorage.getItem("dailyStats");
    const savedXP = parseInt(localStorage.getItem("userXP") || "0");
    const savedStreak = parseInt(localStorage.getItem("userStreak") || "0");
    
    if (savedGoals && savedProfile) {
      setGoals(JSON.parse(savedGoals));
      setProfile(JSON.parse(savedProfile));
    } else {
      router.push("/onboarding");
    }

    if (savedStats) {
      setDailyStats(JSON.parse(savedStats));
    }

    // Level calculation (every 100 XP is a level)
    const level = Math.floor(savedXP / 100) + 1;
    setGamification({
      xp: savedXP,
      level,
      streak: savedStreak
    });
  }, [router]);

  if (!goals) return <div className={styles.loading}>Cargando tu información...</div>;

  const currentBalance = dailyStats.consumed - goals.tdee - dailyStats.burned;
  const remainingCals = goals.dailyTarget - dailyStats.consumed + dailyStats.burned;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className="h2">Resumen Diario</h1>
          <p className={styles.date}>{new Date().toLocaleDateString('es-ES', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/workouts" className={styles.chatFab} style={{ backgroundColor: 'var(--accent-red)' }} title="Mi Entrenamiento">
            <Dumbbell size={24} color="#fff" />
          </Link>
          <Link href="/chat" className={styles.chatFab} title="AI Coach">
            <MessageCircle size={24} />
          </Link>
        </div>
      </header>

      {/* Gamification Banner */}
      <section className={styles.gamificationBanner}>
        <div className={styles.gamiItem}>
          <div className={styles.gamiIcon} style={{ color: 'var(--accent-neon)' }}><Trophy size={24}/></div>
          <div>
            <p>Nivel {gamification.level}</p>
            <strong>{gamification.xp} XP</strong>
          </div>
        </div>
        <div className={styles.gamiItem}>
          <div className={styles.gamiIcon} style={{ color: 'var(--accent-red)' }}><Flame size={24}/></div>
          <div>
            <p>Racha Activa</p>
            <strong>{gamification.streak} Días</strong>
          </div>
        </div>
        <div className={styles.gamiItem}>
          <div className={styles.gamiIcon} style={{ color: 'var(--accent-blue)' }}><Star size={24}/></div>
          <div>
            <p>Próximo Nivel</p>
            <strong>{100 - (gamification.xp % 100)} XP faltan</strong>
          </div>
        </div>
      </section>

      <div className={styles.grid}>
        {/* Main Rings / Balance Card */}
        <section className={`${styles.card} ${styles.mainCard}`}>
          <div className={styles.balanceHeader}>
            <h3>Balance Calórico</h3>
            <span className={currentBalance < 0 ? styles.deficit : styles.surplus}>
              {currentBalance > 0 ? "+" : ""}{currentBalance} kcal
            </span>
          </div>
          
          <div className={styles.ringsContainer}>
            <div className={styles.ringStats}>
              <div className={styles.statRow}>
                <Utensils size={20} color="var(--accent-blue)" />
                <span>Consumidas</span>
                <strong>{dailyStats.consumed} kcal</strong>
              </div>
              <div className={styles.statRow}>
                <Flame size={20} color="var(--accent-red)" />
                <span>Quemadas (Actividad)</span>
                <strong>{dailyStats.burned} kcal</strong>
              </div>
              <div className={styles.statRow}>
                <HeartPulse size={20} color="var(--accent-neon)" />
                <span>Metabolismo (BMR)</span>
                <strong>{goals.bmr} kcal</strong>
              </div>
            </div>
            
            <div className={styles.targetBox}>
              <p>Restantes Hoy</p>
              <h2>{remainingCals} <span>kcal</span></h2>
              <div className={styles.progressBarWrapper}>
                <div 
                  className={styles.progressBarFilled} 
                  style={{ width: `${Math.min(100, (dailyStats.consumed / goals.dailyTarget) * 100)}%` }} 
                />
              </div>
            </div>
          </div>
        </section>

        {/* Metrics Grid */}
        <section className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricIcon} style={{ backgroundColor: 'rgba(215, 255, 0, 0.1)', color: 'var(--accent-neon)' }}>
              <HeartPulse size={24} />
            </div>
            <div className={styles.metricInfo}>
              <h4>BMR</h4>
              <p>{goals.bmr} kcal</p>
            </div>
          </div>
          
          <div className={styles.metricCard}>
            <div className={styles.metricIcon} style={{ backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)' }}>
              <Flame size={24} />
            </div>
            <div className={styles.metricInfo}>
              <h4>Mantenimiento</h4>
              <p>{goals.tdee} kcal</p>
            </div>
          </div>
          
          <div className={styles.metricCard}>
            <div className={styles.metricIcon} style={{ backgroundColor: 'rgba(0, 122, 255, 0.1)', color: 'var(--accent-blue)' }}>
              <Activity size={24} />
            </div>
            <div className={styles.metricInfo}>
              <h4>Objetivo Diario</h4>
              <p>{goals.dailyTarget} kcal</p>
            </div>
          </div>
          
          <div className={styles.metricCard}>
            <div className={styles.metricIcon} style={{ backgroundColor: 'rgba(215, 255, 0, 0.1)', color: 'var(--accent-neon)' }}>
              <Footprints size={24} />
            </div>
            <div className={styles.metricInfo}>
              <h4>Pasos</h4>
              <p>{dailyStats.steps}</p>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <section className={styles.actions}>
          <Link href="/chat" className="btn-secondary" style={{ textAlign: "center", display: "block" }}>Registrar Comida</Link>
          <Link href="/workouts" className="btn-secondary" style={{ textAlign: "center", display: "block", backgroundColor: "var(--accent-red)", color: "#fff", borderColor: "var(--accent-red)" }}>Empezar Entrenamiento</Link>
        </section>
      </div>
    </div>
  );
}
