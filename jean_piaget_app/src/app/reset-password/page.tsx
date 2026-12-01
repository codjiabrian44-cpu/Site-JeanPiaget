import ResetPasswordClient from "./ResetPasswordClient";

export default function ResetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token;

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-jp-ink p-4">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-jp-red text-white rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
            ⚠️
          </div>
          <h1 className="text-2xl font-outfit font-bold text-white mb-2">Lien invalide</h1>
          <p className="text-gray-400 font-inter text-sm mb-6">Le lien de réinitialisation est invalide ou manquant.</p>
          <a href="/forgot-password" className="inline-block bg-jp-primary hover:bg-jp-primaryLight text-white font-semibold py-3 px-6 rounded-xl transition-all">
            Faire une nouvelle demande
          </a>
        </div>
      </div>
    );
  }

  return <ResetPasswordClient token={token} />;
}
