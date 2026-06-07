import Link from "next/link";
import styles from "./page.module.css";
import { Activity, Apple, Brain, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <span className={styles.sparkle}>✨</span> Impulsado por Inteligencia Artificial
          </div>
          <h1 className="h1">
            Tu Físico Ideal,<br />
            <span className="text-gradient">Respaldado por Datos</span>
          </h1>
          <p className={styles.subtitle}>
            Nutricionista, entrenador personal y asistente inteligente disponible 24/7.
            Únete a la revolución del fitness personalizado.
          </p>
          <div className={styles.ctaGroup}>
            <Link href="/onboarding" className="btn-primary">
              Comenzar Ahora
            </Link>
            <Link href="#features" className="btn-secondary">
              Descubrir Más
            </Link>
          </div>
        </div>
      </div>

      <section id="features" className={styles.features}>
        <div className="card">
          <Brain className={styles.featureIcon} size={32} color="var(--accent-neon)" />
          <h2 className={styles.featureTitle}>IA Integrada</h2>
          <p>Planes dinámicos que se adaptan a tu progreso real cada semana.</p>
        </div>
        <div className="card">
          <Apple className={styles.featureIcon} size={32} color="var(--accent-red)" />
          <h2 className={styles.featureTitle}>Nutrición Visual</h2>
          <p>Calcula calorías subiendo una foto de tu comida. Fácil y rápido.</p>
        </div>
        <div className="card">
          <Activity className={styles.featureIcon} size={32} color="var(--accent-blue)" />
          <h2 className={styles.featureTitle}>Entrenamientos</h2>
          <p>Rutinas personalizadas según tu material, nivel y lesiones.</p>
        </div>
        <div className="card">
          <TrendingUp className={styles.featureIcon} size={32} color="var(--accent-neon)" />
          <h2 className={styles.featureTitle}>Progreso</h2>
          <p>Predicciones y métricas avanzadas de tu recomposición corporal.</p>
        </div>
      </section>
    </main>
  );
}
