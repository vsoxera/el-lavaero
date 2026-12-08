export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        <div className="text-3xl mb-2">🌾</div>
        <h1 className="text-lg font-bold text-gray-900 mb-2">El Lavaero</h1>
        <p className="text-sm text-gray-600 mb-4">
          Falta configurar la conexión a Supabase. Copia <code className="bg-gray-100 px-1 rounded">.env.example</code> a{' '}
          <code className="bg-gray-100 px-1 rounded">.env</code> y rellena:
        </p>
        <pre className="text-xs bg-gray-900 text-gray-100 rounded-lg p-3 overflow-auto">
{`VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...`}
        </pre>
        <p className="text-xs text-gray-400 mt-4">
          Reinicia el servidor de desarrollo tras guardar el archivo.
        </p>
      </div>
    </div>
  )
}
