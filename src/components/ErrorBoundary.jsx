import { Component } from 'react'

// Captura errores de render en cualquier parte del árbol para que un fallo
// puntual no deje toda la app en blanco obligando a recargar.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturó un error:', error, info?.componentStack)
  }

  handleReset = () => { this.props.onReset?.(); this.setState({ error: null }) }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">⚠️</span>
            <h2 className="text-base font-bold text-gray-900">Algo ha fallado</h2>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            Ha ocurrido un error al mostrar esta pantalla. Tus datos están a salvo.
            Puedes cerrar este aviso y seguir usando la app.
          </p>
          <pre className="text-[11px] leading-snug text-red-700 bg-red-50 rounded-lg p-3 mb-4 overflow-auto max-h-40 whitespace-pre-wrap break-words">
            {String(error?.message || error)}
          </pre>
          <div className="flex gap-2">
            <button onClick={this.handleReset}
              className="flex-1 py-2.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold transition-colors">
              Volver
            </button>
            <button onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors">
              Recargar
            </button>
          </div>
        </div>
      </div>
    )
  }
}
