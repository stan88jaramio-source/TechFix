import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Wrench, 
  Users, 
  CheckCircle, 
  Clock,
  TrendingUp,
  ArrowRight,
  Smartphone,
  DollarSign
} from 'lucide-react';
import { getDashboardStats } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import StatusBadge from '../components/StatusBadge';
import WhatsAppButton from '../components/WhatsAppButton';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 animate-pulse text-xl font-heading">Cargando dashboard...</div>
      </div>
    );
  }

  const statCards = [
    { 
      title: 'Reparaciones Activas', 
      value: stats?.pending_repairs || 0, 
      icon: Wrench, 
      color: 'cyan',
      bgColor: 'bg-cyan-500/10',
      iconColor: 'text-cyan-400',
      borderColor: 'border-cyan-500/30'
    },
    { 
      title: 'Clientes Registrados', 
      value: stats?.total_clients || 0, 
      icon: Users, 
      color: 'purple',
      bgColor: 'bg-purple-500/10',
      iconColor: 'text-purple-400',
      borderColor: 'border-purple-500/30'
    },
    { 
      title: 'Completados Hoy', 
      value: stats?.completed_today || 0, 
      icon: CheckCircle, 
      color: 'green',
      bgColor: 'bg-green-500/10',
      iconColor: 'text-green-400',
      borderColor: 'border-green-500/30'
    },
    { 
      title: 'Ingresos Totales', 
      value: `$${(stats?.total_revenue || 0).toLocaleString()}`, 
      icon: DollarSign, 
      color: 'yellow',
      bgColor: 'bg-yellow-500/10',
      iconColor: 'text-yellow-400',
      borderColor: 'border-yellow-500/30'
    },
  ];

  return (
    <div data-testid="dashboard" className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Resumen de actividad del taller</p>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statCards.map((stat, index) => (
          <motion.div key={stat.title} variants={itemVariants}>
            <Card 
              data-testid={`stat-card-${index}`}
              className={`bg-slate-900/50 border ${stat.borderColor} hover:border-opacity-60 transition-colors duration-300`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                    <p className="text-3xl font-heading font-bold text-white mt-2">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Status Distribution & Recent Repairs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution */}
        <motion.div variants={itemVariants} initial="hidden" animate="show">
          <Card className="bg-slate-900/50 border border-slate-800 h-full">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                Estado de Reparaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats?.status_counts && Object.entries(stats.status_counts).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <StatusBadge status={status} />
                  <span className="text-xl font-bold text-white">{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Repairs */}
        <motion.div 
          variants={itemVariants} 
          initial="hidden" 
          animate="show"
          className="lg:col-span-2"
        >
          <Card className="bg-slate-900/50 border border-slate-800 h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-cyan-400" />
                Reparaciones Recientes
              </CardTitle>
              <Link 
                to="/reparaciones" 
                data-testid="view-all-repairs-link"
                className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center gap-1"
              >
                Ver todas <ArrowRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {stats?.recent_repairs?.length > 0 ? (
                <div className="space-y-3">
                  {stats.recent_repairs.map((repair) => (
                    <Link
                      key={repair.id}
                      to={`/reparaciones/${repair.id}`}
                      data-testid={`recent-repair-${repair.id}`}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-cyan-400">{repair.order_number}</span>
                          <StatusBadge status={repair.status} />
                        </div>
                        <p className="text-white font-medium mt-1">
                          {repair.device_brand} {repair.device_model}
                        </p>
                        <p className="text-slate-400 text-sm">{repair.client_name}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-500" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Wrench className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No hay reparaciones recientes</p>
                  <Link 
                    to="/reparaciones/nueva" 
                    className="text-cyan-400 hover:text-cyan-300 text-sm mt-2 inline-block"
                  >
                    Crear primera reparación
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* WhatsApp FAB */}
      <WhatsAppButton />
    </div>
  );
};

export default Dashboard;
