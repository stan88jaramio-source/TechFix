import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Wrench,
  Filter,
  ChevronRight,
  Smartphone
} from 'lucide-react';
import { getRepairs } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/helpers';
import { toast } from 'sonner';

const STATUSES = [
  { value: 'todos', label: 'Todos los estados' },
  { value: 'recibido', label: 'Recibido' },
  { value: 'diagnostico', label: 'En Diagnóstico' },
  { value: 'reparando', label: 'Reparando' },
  { value: 'listo', label: 'Listo' },
  { value: 'entregado', label: 'Entregado' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
};

const Repairs = () => {
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  useEffect(() => {
    fetchRepairs();
  }, [statusFilter]);

  const fetchRepairs = async (searchTerm = search) => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter && statusFilter !== 'todos') params.status = statusFilter;
      
      const response = await getRepairs(params);
      setRepairs(response.data);
    } catch (error) {
      console.error('Error fetching repairs:', error);
      toast.error('Error al cargar reparaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    fetchRepairs(value);
  };

  return (
    <div data-testid="repairs-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white">Reparaciones</h1>
          <p className="text-slate-400 mt-1">{repairs.length} órdenes de trabajo</p>
        </div>
        
        <Link to="/reparaciones/nueva">
          <Button 
            data-testid="new-repair-btn"
            className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            Nueva Reparación
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <Input
            data-testid="repair-search-input"
            placeholder="Buscar por número, cliente o dispositivo..."
            value={search}
            onChange={handleSearch}
            className="pl-12 bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger 
            data-testid="status-filter-select"
            className="w-full sm:w-48 bg-slate-900/50 border-slate-800 text-white"
          >
            <Filter className="w-4 h-4 mr-2 text-slate-500" />
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            {STATUSES.map((status) => (
              <SelectItem 
                key={status.value} 
                value={status.value}
                className="text-white hover:bg-slate-800 focus:bg-slate-800"
              >
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Repairs List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-cyan-400 animate-pulse">Cargando reparaciones...</div>
        </div>
      ) : repairs.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wrench className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-xl font-heading text-white mb-2">No hay reparaciones</h3>
            <p className="text-slate-400 mb-4">Crea una nueva orden de trabajo</p>
            <Link to="/reparaciones/nueva">
              <Button className="bg-cyan-600 hover:bg-cyan-500 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Nueva Reparación
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-3"
        >
          {repairs.map((repair) => (
            <motion.div key={repair.id} variants={itemVariants}>
              <Link to={`/reparaciones/${repair.id}`} data-testid={`repair-card-${repair.id}`}>
                <Card className="bg-slate-900/50 border-slate-800 hover:border-cyan-500/30 transition-colors cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      {/* Device Icon */}
                      <div className="hidden sm:flex w-12 h-12 rounded-lg bg-slate-800 items-center justify-center">
                        <Smartphone className="w-6 h-6 text-cyan-400" />
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-mono text-xs text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">
                            {repair.order_number}
                          </span>
                          <StatusBadge status={repair.status} />
                        </div>
                        <h3 className="text-lg font-semibold text-white mt-2 group-hover:text-cyan-400 transition-colors">
                          {repair.device_brand} {repair.device_model}
                        </h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-slate-400">
                          <span>{repair.client_name}</span>
                          <span>•</span>
                          <span>{formatDate(repair.created_at)}</span>
                        </div>
                        <p className="text-slate-500 text-sm mt-2 line-clamp-1">
                          {repair.issue_description}
                        </p>
                      </div>

                      {/* Price & Arrow */}
                      <div className="flex items-center gap-4">
                        {repair.estimated_cost && (
                          <div className="text-right hidden md:block">
                            <p className="text-xs text-slate-500">Estimado</p>
                            <p className="text-lg font-mono text-white">${repair.estimated_cost}</p>
                          </div>
                        )}
                        <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Repairs;
