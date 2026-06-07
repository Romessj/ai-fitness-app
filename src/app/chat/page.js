"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { ArrowLeft, Send, Brain, User, Camera, X } from "lucide-react";
import Link from "next/link";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const savedMessages = localStorage.getItem("chatHistory");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    } else {
      setMessages([
        {
          id: 1,
          role: "ai",
          content: "¡Hola! Soy tu IA experta en nutrición y fitness. Dime qué has comido o entrenado, o envíame una foto de tu plato para que calcule tus calorías."
        }
      ]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chatHistory", JSON.stringify(messages));
    }
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, imagePreview, isLoading]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(URL.createObjectURL(file));
        setImageBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if ((!input.trim() && !imageBase64) || isLoading) return;

    const userMessageContent = input.trim() || "Analiza esta imagen.";
    const userMessage = { 
      id: Date.now(), 
      role: "user", 
      content: userMessageContent,
      image: imagePreview 
    };
    
    setMessages(prev => [...prev, userMessage]);
    const payloadInput = input;
    const payloadImage = imageBase64;
    
    setInput("");
    clearImage();
    setIsLoading(true);

    try {
      // Create chat history format for context if needed, but for MVP we send just the current turn and context
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          imageBase64: payloadImage
        })
      });

      const data = await res.json();
      
      if (res.ok) {
        setMessages(prev => [...prev, { id: Date.now() + 1, role: "ai", content: data.message }]);
        
        // Update LocalStorage DailyStats if AI returned calories
        if (data.caloriesConsumed > 0 || data.caloriesBurned > 0) {
          const storedProfile = localStorage.getItem("userProfile");
          if (storedProfile) { // if onboarded
            // For MVP we just sum it up in localStorage. Normally we'd fetch current and update.
            // But since Dashboard uses a mock state for MVP, let's inject real localStorage stats.
            const savedStats = JSON.parse(localStorage.getItem("dailyStats") || '{"consumed": 0, "burned": 0, "steps": 0}');
            savedStats.consumed += (data.caloriesConsumed || 0);
            savedStats.burned += (data.caloriesBurned || 0);
            localStorage.setItem("dailyStats", JSON.stringify(savedStats));
          }
        }
      } else {
        setMessages(prev => [...prev, { id: Date.now() + 1, role: "ai", content: "Lo siento, ha ocurrido un error al comunicarme con mis servidores. Vuelve a intentarlo." }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "ai", content: "Error de red. Revisa tu conexión." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backButton}>
          <ArrowLeft size={24} />
        </Link>
        <div className={styles.headerTitle}>
          <Brain size={24} color="var(--accent-neon)" />
          <h2>AI Coach</h2>
        </div>
        <div style={{ width: 24 }}></div>
      </header>

      <main className={styles.chatArea}>
        <div className={styles.messagesList}>
          {messages.map((msg) => (
            <div key={msg.id} className={`${styles.messageWrapper} ${msg.role === 'user' ? styles.messageUser : styles.messageAi}`}>
              <div className={styles.avatar}>
                {msg.role === 'user' ? <User size={16} /> : <Brain size={16} />}
              </div>
              <div className={styles.messageBubble}>
                {msg.image && (
                  <img src={msg.image} alt="User upload" className={styles.chatImage} />
                )}
                <p>{msg.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className={`${styles.messageWrapper} ${styles.messageAi}`}>
              <div className={styles.avatar}>
                <Brain size={16} />
              </div>
              <div className={styles.messageBubble}>
                <div className={styles.typingIndicator}>
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className={styles.inputArea}>
        {imagePreview && (
          <div className={styles.imagePreviewContainer}>
            <img src={imagePreview} alt="Preview" className={styles.imagePreview} />
            <button type="button" onClick={clearImage} className={styles.removeImageBtn}>
              <X size={16} />
            </button>
          </div>
        )}
        <form onSubmit={handleSend} className={styles.inputForm}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
          />
          <button type="button" onClick={() => fileInputRef.current?.click()} className={styles.attachButton} title="Subir foto de comida">
            <Camera size={20} />
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe tu comida o entreno..."
            className={styles.inputField}
          />
          <button type="submit" className={styles.sendButton} disabled={(!input.trim() && !imageBase64) || isLoading}>
            <Send size={20} />
          </button>
        </form>
      </footer>
    </div>
  );
}
