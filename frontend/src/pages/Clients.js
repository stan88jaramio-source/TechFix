import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Users, 
  Phone, 
  Mail,
  ChevronRight,
  Wrench,
  UserPlus
} from 'lucide-react';
import { getClients, createClient } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { toast } from 'sonner';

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

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async (searchTerm = '') => {
    try {
      const response = await getClients(searchTerm);
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    fetchClients(value);
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    try {
      await createClient(newClient);
      toast.success('Cliente creado exitosamente');
      setDialogOpen(false);
      setNewClient({ name: '', phone: '', email: '', address: '' });
      fetchClients(search);
    } catch (error) {
      toast.error('Error al crear cliente');
    }
  };

  return (
    <div data-testid="clients-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white">Clientes</h1>
          <p className="text-slate-400 mt-1">{clients.length} clientes registrados</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              data-testid="add-client-btn"
              className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800 text-white">
            <DialogHeader>
              <DialogTitle className="font-heading">Agregar Nuevo Cliente</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateClient} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Nombre *</Label>
                <Input
                  data-testid="client-name-input"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="bg-slate-950/50 border-slate-700 text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Teléfono *</Label>
                <Input
                  data-testid="client-phone-input"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  className="bg-slate-950/50 border-slate-700 text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Email</Label>
                <Input
                  data-testid="client-email-input"
                  type="email"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  className="bg-slate-950/50 border-slate-700 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Dirección</Label>
                <Input
                  data-testid="client-address-input"
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="bg-slate-950/50 border-slate-700 text-white"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  data-testid="save-client-btn"
                  className="bg-cyan-600 hover:bg-cyan-500 text-white"
                >
                  Guardar Cliente
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <Input
          data-testid="client-search-input"
          placeholder="Buscar por nombre, teléfono o email..."
          value={search}
          onChange={handleSearch}
          className="pl-12 bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500"
        />
      </div>

      {/* Clients List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-cyan-400 animate-pulse">Cargando clientes...</div>
        </div>
      ) : clients.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-xl font-heading text-white mb-2">No hay clientes</h3>
            <p className="text-slate-400 mb-4">Agrega tu primer cliente para comenzar</p>
            <Button 
              onClick={() => setDialogOpen(true)}
              className="bg-cyan-600 hover:bg-cyan-500 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Cliente
            </Button>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {clients.map((client) => (
            <motion.div key={client.id} variants={itemVariants}>
              <Link to={`/clientes/${client.id}`} data-testid={`client-card-${client.id}`}>
                <Card className="bg-slate-900/50 border-slate-800 hover:border-cyan-500/30 transition-colors cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          {client.name}
                        </h3>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center gap-2 text-slate-400">
                            <Phone className="w-4 h-4" />
                            <span className="text-sm">{client.phone}</span>
                          </div>
                          {client.email && (
                            <div className="flex items-center gap-2 text-slate-400">
                              <Mail className="w-4 h-4" />
                              <span className="text-sm truncate">{client.email}</span>
                            </div>
                          )}
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <div className="flex items-center gap-1 text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded">
                            <Wrench className="w-3 h-3" />
                            {client.total_repairs || 0} reparaciones
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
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

export default Clients;
