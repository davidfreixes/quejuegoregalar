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
import { Button } from '@tailwind/components/ui/button';
import { Calendar } from '@tailwind/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@tailwind/components/ui/popover';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@tailwind/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
} from '@tailwind/components/ui/chart';
import { format } from 'date-fns';
import { CalendarIcon, TrendingUp, Activity, Users, Target } from 'lucide-react';
import { cn } from '@tailwind/lib/utils';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export default function Dashboard() {
  const { user, logout, isAdmin } = useAuth();
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  
  // Get today's date for max date restriction (set to start of today for comparison)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Only include params if they have values
      const params: Record<string, string> = {};
      if (startDate) {
        // Convert Date to YYYY-MM-DD format
        params.startDate = format(startDate, 'yyyy-MM-dd');
      }
      if (endDate) {
        // Convert Date to YYYY-MM-DD format
        params.endDate = format(endDate, 'yyyy-MM-dd');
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
    setStartDate(undefined);
    setEndDate(undefined);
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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                  Dashboard de Estadísticas
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Bienvenido, {user?.email}
                </p>
              </div>
              <Button
                onClick={logout}
                variant="destructive"
                className="shadow-md"
              >
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Date Filter Section */}
          <Card className="mb-8 border-gray-200 shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarDaysIcon className="h-6 w-6 text-orange-500" />
                <CardTitle>Filtrar por Fechas</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="startDate"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Fecha Inicio
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="startDate"
                      variant="outline"
                      data-empty={!startDate}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : <span>Seleccionar fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        setStartDate(date);
                        // If endDate is before the new startDate, clear it
                        if (date && endDate && endDate < date) {
                          setEndDate(undefined);
                        }
                      }}
                      disabled={(date) => {
                        const dateToCompare = new Date(date);
                        dateToCompare.setHours(0, 0, 0, 0);
                        return dateToCompare > today;
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Fecha Fin
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="endDate"
                      variant="outline"
                      data-empty={!endDate}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : <span>Seleccionar fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      disabled={(date) => {
                        const dateToCompare = new Date(date);
                        dateToCompare.setHours(0, 0, 0, 0);
                        // Disable dates after today or before startDate
                        if (dateToCompare > today) return true;
                        if (startDate) {
                          const startDateToCompare = new Date(startDate);
                          startDateToCompare.setHours(0, 0, 0, 0);
                          if (dateToCompare < startDateToCompare) return true;
                        }
                        return false;
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex items-end">
                <Button variant="gray" onClick={handleResetDates} className="w-full">
                  Limpiar Filtros
                </Button>
              </div>
            </div>
              {(startDate || endDate) && (
                <p className="mt-4 text-sm text-gray-600">
                  Mostrando estadísticas{' '}
                  {startDate && endDate
                    ? `del ${format(startDate, 'PPP')} al ${format(endDate, 'PPP')}`
                    : startDate
                    ? `desde el ${format(startDate, 'PPP')}`
                    : `hasta el ${format(endDate, 'PPP')}`}
                </p>
              )}
            </CardContent>
          </Card>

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
            <div className="space-y-8">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-white shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Sesiones
                    </CardTitle>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                      <Activity className="h-5 w-5 text-white" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">
                      {stats.totalSessions.toLocaleString()}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Sesiones de chat iniciadas
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Mensajes
                    </CardTitle>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">
                      {stats.totalMessages.toLocaleString()}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Mensajes intercambiados
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Sesiones Completadas
                    </CardTitle>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                      <CheckCircleIcon className="h-5 w-5 text-white" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">
                      {stats.completedSessions.toLocaleString()}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Sesiones finalizadas exitosamente
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Tasa de Completación
                    </CardTitle>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                      <Target className="h-5 w-5 text-white" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">
                      {stats.completionRate}%
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Porcentaje de éxito
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sessions Chart */}
                <Card className="border-gray-200 shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CalendarDaysIcon className="h-5 w-5 text-blue-500" />
                      <CardTitle>Evolución de Sesiones</CardTitle>
                    </div>
                    <CardDescription>
                      {startDate || endDate
                        ? 'Sesiones en el período seleccionado'
                        : 'Últimos 30 días'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats.sessionsByDate.length > 0 ? (
                      <ChartContainer
                        config={{
                          sessions: {
                            label: 'Sesiones',
                            color: 'hsl(var(--chart-1))',
                          },
                        }}
                        className="h-[300px]"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={stats.sessionsByDate.map((item) => ({
                            date: format(new Date(item.date), 'dd/MM'),
                            fullDate: format(new Date(item.date), 'PPP'),
                            sessions: item.count,
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
                            <XAxis
                              dataKey="date"
                              className="text-xs"
                              stroke="#6b7280"
                            />
                            <YAxis
                              className="text-xs"
                              stroke="#6b7280"
                            />
                            <ChartTooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-white p-2 shadow-md">
                                      <div className="font-medium text-gray-900">
                                        {payload[0].payload.fullDate}
                                      </div>
                                      <div className="text-sm text-blue-600">
                                        Sesiones: {payload[0].value}
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="sessions"
                              stroke="rgb(37, 99, 235)"
                              strokeWidth={2}
                              dot={{ fill: 'rgb(37, 99, 235)', r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-gray-500">
                        No hay datos disponibles
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Messages Chart */}
                <Card className="border-gray-200 shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <UserGroupIcon className="h-5 w-5 text-green-500" />
                      <CardTitle>Evolución de Mensajes</CardTitle>
                    </div>
                    <CardDescription>
                      {startDate || endDate
                        ? 'Mensajes en el período seleccionado'
                        : 'Últimos 30 días'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats.messagesByDate.length > 0 ? (
                      <ChartContainer
                        config={{
                          messages: {
                            label: 'Mensajes',
                            color: 'hsl(var(--chart-2))',
                          },
                        }}
                        className="h-[300px]"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={stats.messagesByDate.map((item) => ({
                            date: format(new Date(item.date), 'dd/MM'),
                            fullDate: format(new Date(item.date), 'PPP'),
                            messages: item.count,
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
                            <XAxis
                              dataKey="date"
                              className="text-xs"
                              stroke="#6b7280"
                            />
                            <YAxis
                              className="text-xs"
                              stroke="#6b7280"
                            />
                            <ChartTooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-white p-2 shadow-md">
                                      <div className="font-medium text-gray-900">
                                        {payload[0].payload.fullDate}
                                      </div>
                                      <div className="text-sm text-green-600">
                                        Mensajes: {payload[0].value}
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="messages"
                              stroke="rgb(34, 197, 94)"
                              strokeWidth={2}
                              dot={{ fill: 'rgb(34, 197, 94)', r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-gray-500">
                        No hay datos disponibles
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              

              {/* Preferences Section */}
              <Card className="border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle>Preferencias Más Comunes</CardTitle>
                  <CardDescription>
                    Distribución de las preferencias de los usuarios
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Recipient Chart */}
                    <div className="flex flex-col items-center">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Destinatario
                      </h3>
                      {stats.recipientDistribution && stats.recipientDistribution.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="h-[300px] w-full"
                        >
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.recipientDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {stats.recipientDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#f97316', '#fb923c', '#fdba74', '#fed7aa'][index % 4]} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const total = stats.recipientDistribution.reduce((sum, item) => sum + item.value, 0);
                                    const percent = ((payload[0].value as number) / total * 100).toFixed(1);
                                    return (
                                      <div className="rounded-lg border bg-white p-2 shadow-md">
                                        <div className="font-medium text-gray-900">
                                          {payload[0].payload.name}
                                        </div>
                                        <div className="text-sm text-orange-600">
                                          {payload[0].value} ({percent}%)
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ color: '#374151' }}
                                formatter={(value, entry: any) => {
                                  const total = stats.recipientDistribution.reduce((sum, item) => sum + item.value, 0);
                                  const percent = ((entry.payload.value / total) * 100).toFixed(1);
                                  return <span style={{ color: '#374151' }}>{`${value}: ${entry.payload.value} (${percent}%)`}</span>;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                          Sin datos
                        </div>
                      )}
                    </div>

                    {/* Age Chart */}
                    <div className="flex flex-col items-center">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Edad
                      </h3>
                      {stats.ageDistribution && stats.ageDistribution.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="h-[300px] w-full"
                        >
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.ageDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {stats.ageDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe'][index % 4]} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const total = stats.ageDistribution.reduce((sum, item) => sum + item.value, 0);
                                    const percent = ((payload[0].value as number) / total * 100).toFixed(1);
                                    return (
                                      <div className="rounded-lg border bg-white p-2 shadow-md">
                                        <div className="font-medium text-gray-900">
                                          {payload[0].payload.name}
                                        </div>
                                        <div className="text-sm text-blue-600">
                                          {payload[0].value} ({percent}%)
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ color: '#374151' }}
                                formatter={(value, entry: any) => {
                                  const total = stats.ageDistribution.reduce((sum, item) => sum + item.value, 0);
                                  const percent = ((entry.payload.value / total) * 100).toFixed(1);
                                  return <span style={{ color: '#374151' }}>{`${value}: ${entry.payload.value} (${percent}%)`}</span>;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                          Sin datos
                        </div>
                      )}
                    </div>

                    {/* Players Chart */}
                    <div className="flex flex-col items-center">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Jugadores
                      </h3>
                      {stats.playersDistribution && stats.playersDistribution.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="h-[300px] w-full"
                        >
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.playersDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {stats.playersDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#22c55e', '#4ade80', '#86efac', '#bbf7d0'][index % 4]} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const total = stats.playersDistribution.reduce((sum, item) => sum + item.value, 0);
                                    const percent = ((payload[0].value as number) / total * 100).toFixed(1);
                                    return (
                                      <div className="rounded-lg border bg-white p-2 shadow-md">
                                        <div className="font-medium text-gray-900">
                                          {payload[0].payload.name}
                                        </div>
                                        <div className="text-sm text-green-600">
                                          {payload[0].value} ({percent}%)
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ color: '#374151' }}
                                formatter={(value, entry: any) => {
                                  const total = stats.playersDistribution.reduce((sum, item) => sum + item.value, 0);
                                  const percent = ((entry.payload.value / total) * 100).toFixed(1);
                                  return <span style={{ color: '#374151' }}>{`${value}: ${entry.payload.value} (${percent}%)`}</span>;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                          Sin datos
                        </div>
                      )}
                    </div>

                    {/* Duration Chart */}
                    <div className="flex flex-col items-center">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Duración
                      </h3>
                      {stats.durationDistribution && stats.durationDistribution.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="h-[300px] w-full"
                        >
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.durationDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {stats.durationDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff'][index % 4]} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const total = stats.durationDistribution.reduce((sum, item) => sum + item.value, 0);
                                    const percent = ((payload[0].value as number) / total * 100).toFixed(1);
                                    return (
                                      <div className="rounded-lg border bg-white p-2 shadow-md">
                                        <div className="font-medium text-gray-900">
                                          {payload[0].payload.name}
                                        </div>
                                        <div className="text-sm text-purple-600">
                                          {payload[0].value} ({percent}%)
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ color: '#374151' }}
                                formatter={(value, entry: any) => {
                                  const total = stats.durationDistribution.reduce((sum, item) => sum + item.value, 0);
                                  const percent = ((entry.payload.value / total) * 100).toFixed(1);
                                  return <span style={{ color: '#374151' }}>{`${value}: ${entry.payload.value} (${percent}%)`}</span>;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                          Sin datos
                        </div>
                      )}
                    </div>

                    {/* Budget Chart */}
                    <div className="flex flex-col items-center">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Presupuesto
                      </h3>
                      {stats.budgetDistribution && stats.budgetDistribution.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="h-[300px] w-full"
                        >
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.budgetDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {stats.budgetDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#ec4899', '#f472b6', '#f9a8d4', '#fce7f3'][index % 4]} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const total = stats.budgetDistribution.reduce((sum, item) => sum + item.value, 0);
                                    const percent = ((payload[0].value as number) / total * 100).toFixed(1);
                                    return (
                                      <div className="rounded-lg border bg-white p-2 shadow-md">
                                        <div className="font-medium text-gray-900">
                                          {payload[0].payload.name}
                                        </div>
                                        <div className="text-sm text-pink-600">
                                          {payload[0].value} ({percent}%)
                                        </div>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ color: '#374151' }}
                                formatter={(value, entry: any) => {
                                  const total = stats.budgetDistribution.reduce((sum, item) => sum + item.value, 0);
                                  const percent = ((entry.payload.value / total) * 100).toFixed(1);
                                  return <span style={{ color: '#374151' }}>{`${value}: ${entry.payload.value} (${percent}%)`}</span>;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ChartContainer>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                          Sin datos
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Top Games Chart */}
              <Card className="border-gray-200 shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <TrophyIcon className="h-5 w-5 text-orange-500" />
                    <CardTitle>Top 10 Juegos Recomendados</CardTitle>
                  </div>
                  <CardDescription>
                    Los juegos más recomendados por la IA
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {stats.topRecommendedGames.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {stats.topRecommendedGames.slice(0, 10).map((game, index) => {
                        const position = index + 1;
                        const isTopThree = position <= 3;
                        const maxCount = stats.topRecommendedGames[0]?.count || 1;
                        const percentage = (game.count / maxCount) * 100;

                        return (
                          <div
                            key={game.gameName}
                            className={cn(
                              "flex items-center gap-4 p-4 rounded-lg border transition-all hover:shadow-md",
                              isTopThree
                                ? "bg-gradient-to-r from-orange-50 to-white border-orange-200"
                                : "bg-white border-gray-200"
                            )}
                          >
                            {/* Position Badge */}
                            <div className="flex-shrink-0">
                              {position === 1 ? (
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 text-white font-bold text-lg shadow-lg">
                                  🥇
                                </div>
                              ) : position === 2 ? (
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 text-white font-bold text-lg shadow-lg">
                                  🥈
                                </div>
                              ) : position === 3 ? (
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-orange-300 to-orange-500 text-white font-bold text-lg shadow-lg">
                                  🥉
                                </div>
                              ) : (
                                <div className={cn(
                                  "flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg",
                                  isTopThree
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-gray-100 text-gray-700"
                                )}>
                                  {position}
                                </div>
                              )}
                            </div>

                            {/* Game Name and Bar */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className={cn(
                                  "font-semibold truncate",
                                  isTopThree ? "text-gray-900 text-lg" : "text-gray-800"
                                )}>
                                  {game.gameName}
                                </h4>
                                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                                  <span className={cn(
                                    "font-bold",
                                    isTopThree ? "text-orange-600 text-lg" : "text-gray-600"
                                  )}>
                                    {game.count}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {game.count === 1 ? 'vez' : 'veces'}
                                  </span>
                                </div>
                              </div>
                              {/* Progress Bar */}
                              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                <div
                                  className={cn(
                                    "h-full rounded-full transition-all duration-500",
                                    position === 1
                                      ? "bg-gradient-to-r from-yellow-400 to-yellow-600"
                                      : position === 2
                                      ? "bg-gradient-to-r from-gray-300 to-gray-500"
                                      : position === 3
                                      ? "bg-gradient-to-r from-orange-300 to-orange-500"
                                      : "bg-gradient-to-r from-orange-400 to-orange-600"
                                  )}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-[400px] flex items-center justify-center text-gray-500">
                      No hay recomendaciones aún
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          )}
        </main>
      </div>
    </>
  );
}
