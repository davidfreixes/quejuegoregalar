import { useAuth } from '@context/AuthContext';
import PageHead from '@client/general/components/page-head';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChatStats } from '@server/chat-stats/application/chat-stats-service';
import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { user, logout, isAdmin } = useAuth();
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Get today's date in YYYY-MM-DD format for max date restriction
  const today = new Date().toISOString().split('T')[0];

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Only include params if they have values (not empty strings)
      const params: Record<string, string> = {};
      if (startDate && startDate.trim() !== '') {
        params.startDate = startDate;
      }
      if (endDate && endDate.trim() !== '') {
        params.endDate = endDate;
      }

      const response = await axios.get('/api/chat/stats', { params });
      
      if (response.data.success) {
        setStats(response.data.data);
      } else {
        setError(response.data.message || 'Error al cargar estadísticas');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin()) {
      fetchStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  // Auto-filter when dates change (with debounce to avoid too many requests)
  useEffect(() => {
    if (!isAdmin()) return;
    
    // Debounce: wait 500ms after user stops typing/selecting
    const timeoutId = setTimeout(() => {
      fetchStats();
    }, 500);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  const handleResetDates = () => {
    setStartDate('');
    setEndDate('');
    // Fetch stats with empty dates immediately
    if (isAdmin()) {
      // Use a function that doesn't depend on state
      const fetchStatsWithEmptyDates = async () => {
        try {
          setLoading(true);
          setError(null);
          
          const response = await axios.get('/api/chat/stats');
          
          if (response.data.success) {
            setStats(response.data.data);
          } else {
            setError(response.data.message || 'Error al cargar estadísticas');
          }
        } catch (err: any) {
          setError(err.response?.data?.message || 'Error al cargar estadísticas');
        } finally {
          setLoading(false);
        }
      };
      fetchStatsWithEmptyDates();
    }
  };

  if (!isAdmin()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Acceso Denegado
          </h1>
          <p className="text-gray-600">
            No tienes permisos para acceder a esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHead
        title="Dashboard - QueJuegoRegalar"
        description="Panel de administración con estadísticas del chat"
      />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Dashboard de Estadísticas
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Bienvenido, {user?.email}
                </p>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Date Filter Section */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDaysIcon className="h-6 w-6 text-orange-500" />
              <h2 className="text-xl font-bold text-gray-900">
                Filtrar por Fechas
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="startDate"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Fecha Inicio
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                  }}
                  max={today}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Fecha Fin
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                  }}
                  min={startDate || undefined}
                  max={today}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleResetDates}
                  className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Limpiar Filtros
                </button>
              </div>
            </div>
            {(startDate || endDate) && (
              <p className="mt-4 text-sm text-gray-600">
                Mostrando estadísticas{' '}
                {startDate && endDate
                  ? `del ${new Date(startDate).toLocaleDateString('es-ES')} al ${new Date(endDate).toLocaleDateString('es-ES')}`
                  : startDate
                  ? `desde el ${new Date(startDate).toLocaleDateString('es-ES')}`
                  : `hasta el ${new Date(endDate).toLocaleDateString('es-ES')}`}
              </p>
            )}
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {stats && !loading && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Total Sesiones
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {stats.totalSessions}
                      </p>
                    </div>
                    <ChatBubbleLeftRightIcon className="h-12 w-12 text-orange-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Total Mensajes
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {stats.totalMessages}
                      </p>
                    </div>
                    <ChatBubbleLeftRightIcon className="h-12 w-12 text-blue-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Sesiones Completadas
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {stats.completedSessions}
                      </p>
                    </div>
                    <CheckCircleIcon className="h-12 w-12 text-green-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Tasa de Completación
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {stats.completionRate}%
                      </p>
                    </div>
                    <ClockIcon className="h-12 w-12 text-purple-500" />
                  </div>
                </div>
              </div>

              {/* Preferences Section */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Preferencias Más Comunes
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-600">
                      Destinatario
                    </p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {stats.mostCommonRecipient || 'N/A'}
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-600">Edad</p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {stats.mostCommonAge || 'N/A'}
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-600">
                      Jugadores
                    </p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {stats.mostCommonPlayers || 'N/A'}
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-600">
                      Duración
                    </p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {stats.mostCommonDuration || 'N/A'}
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-600">
                      Presupuesto
                    </p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {stats.mostCommonBudget || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Recommended Games */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrophyIcon className="h-6 w-6 text-orange-500" />
                  <h2 className="text-xl font-bold text-gray-900">
                    Top Juegos Recomendados
                  </h2>
                </div>
                {stats.topRecommendedGames.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {stats.topRecommendedGames.map((game, index) => (
                      <div
                        key={game.gameName}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold">
                            {index + 1}
                          </span>
                          <span className="font-medium text-gray-900">
                            {game.gameName}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {game.count} {game.count === 1 ? 'vez' : 'veces'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No hay recomendaciones aún</p>
                )}
              </div>

              {/* Usage by Date */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CalendarDaysIcon className="h-6 w-6 text-blue-500" />
                    <h2 className="text-xl font-bold text-gray-900">
                      Sesiones por Fecha
                      {startDate || endDate
                        ? ''
                        : ' (Últimos 30 días)'}
                    </h2>
                  </div>
                  {stats.sessionsByDate.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {stats.sessionsByDate.map((item) => (
                        <div
                          key={item.date}
                          className="flex items-center justify-between p-2 border rounded"
                        >
                          <span className="text-sm text-gray-600">
                            {new Date(item.date).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">No hay datos disponibles</p>
                  )}
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <UserGroupIcon className="h-6 w-6 text-green-500" />
                    <h2 className="text-xl font-bold text-gray-900">
                      Mensajes por Fecha
                      {startDate || endDate
                        ? ''
                        : ' (Últimos 30 días)'}
                    </h2>
                  </div>
                  {stats.messagesByDate.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {stats.messagesByDate.map((item) => (
                        <div
                          key={item.date}
                          className="flex items-center justify-between p-2 border rounded"
                        >
                          <span className="text-sm text-gray-600">
                            {new Date(item.date).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">No hay datos disponibles</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
