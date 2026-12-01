"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { requestPasswordReset } from "../actions/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await requestPasswordReset(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-jp-ink relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.5, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "mirror" }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-jp-primary rounded-full blur-[120px]"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ duration: 3, delay: 1, repeat: Infinity, repeatType: "mirror" }}
          className="absolute top-1/3 -right-1/4 w-1/2 h-1/2 bg-jp-green rounded-full blur-[150px]"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
          
          <Link href="/login" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6">
            <ArrowLeft size={16} /> Retour à la connexion
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-outfit font-bold text-white mb-2">Mot de passe oublié</h1>
            <p className="text-gray-400 font-inter text-sm">Entrez votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
          </div>

          {success ? (
            <div className="bg-jp-green/20 border border-jp-green/50 text-green-400 p-6 rounded-xl text-center">
              <span className="text-4xl block mb-4">📧</span>
              <h3 className="font-bold text-lg mb-2">E-mail envoyé</h3>
              <p className="text-sm">Si l'adresse correspond à un compte, un lien de réinitialisation vous a été envoyé. Vérifiez votre boîte de réception.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-jp-red/20 border border-jp-red/50 text-jp-red p-3 rounded-xl text-sm font-medium text-center">
                  {error}
                </div>
              )}
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider ml-1">Adresse Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <Mail size={18} />
                  </div>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-jp-primary focus:ring-1 focus:ring-jp-primary transition-all"
                    placeholder="prenom.nom@example.com"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-jp-primary hover:bg-jp-primaryLight text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-jp-primary/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    Envoyer le lien
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </main>
  );
}
