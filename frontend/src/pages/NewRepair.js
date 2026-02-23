import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Save,
  Smartphone,
  User,
  Search
} from 'lucide-react';
import { getClients, createRepair, createClient } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../components/ui/popover';
import { toast } from 'sonner';

const NewRepair = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedClientId = searchParams.get('client');
  
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientSearchOpen, setClientSearchOpen] = useState(false);
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    device_brand: '',
    device_model: '',
    imei: '',
    issue_description: '',
    estimated_cost: '',
    accessories: '',
    estimated_completion: '',
  });

  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (preselectedClientId && clients.length > 0) {
      const client = clients.find(c => c.id === preselectedClientId);
      if (client) setSelectedClient(client);
    }
  }, [preselectedClientId, clients]);

  const fetchClients = async () => {
    try {
      const response = await getClients();
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedClient) {
      toast.error('Selecciona un cliente');
      return;
    }
    
    if (!formData.device_brand || !formData.device_model || !formData.issue_description) {
      toast.error('Completa los campos requeridos');
      return;
    }

    setLoading(true);
    try {
      const repairData = {
        client_id: selectedClient.id,
        device_brand: formData.device_brand,
        device_model: formData.device_model,
        imei: formData.imei || null,
        issue_description: formData.issue_description,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null,
        accessories: formData.accessories || null,
        estimated_completion: formData.estimated_completion || null,
      };

      const response = await createRepair(repairData);
      toast.success('Orden de reparación creada');
      navigate(`/reparaciones/${response.data.id}`);
    } catch (error) {
      console.error('Error creating repair:', error);
      toast.error('Error al crear la orden');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    try {
      const response = await createClient(newClient);
      toast.success('Cliente creado');
      setSelectedClient(response.data);
      setClients([response.data, ...clients]);
      setNewClientOpen(false);
      setNewClient({ name: '', phone: '', email: '', address: '' });
    } catch (error) {
      toast.error('Error al crear cliente');
    }
  };

  return (
    <div data-testid="new-repair-page" className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          data-testid="back-btn"
          onClick={() => navigate('/reparaciones')}
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-heading font-bold text-white">Nueva Reparación</h1>
          <p className="text-slate-400 mt-1">Registrar un nuevo equipo para reparación</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client Selection */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <User className="w-5 h-5 text-cyan-400" />
                Cliente *
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Popover open={clientSearchOpen} onOpenChange={setClientSearchOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      data-testid="select-client-btn"
                      className="flex-1 justify-start text-left bg-slate-950/50 border-slate-700 text-white hover:bg-slate-800"
                    >
                      <Search className="w-4 h-4 mr-2 text-slate-500" />
                      {selectedClient ? selectedClient.name : 'Buscar cliente...'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0 bg-slate-900 border-slate-800" align="start">
                    <Command className="bg-transparent">
                      <CommandInput 
                        placeholder="Buscar por nombre o teléfono..." 
                        className="text-white"
                      />
                      <CommandList>
                        <CommandEmpty className="text-slate-400 py-6 text-center">
                          No se encontraron clientes
                        </CommandEmpty>
                        <CommandGroup>
                          {clients.map((client) => (
                            <CommandItem
                              key={client.id}
                              value={`${client.name} ${client.phone}`}
                              onSelect={() => {
                                setSelectedClient(client);
                                setClientSearchOpen(false);
                              }}
                              className="text-white hover:bg-slate-800 cursor-pointer"
                            >
                              <div>
                                <p className="font-medium">{client.name}</p>
                                <p className="text-sm text-slate-400">{client.phone}</p>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <Button
                  type="button"
                  data-testid="new-client-btn"
                  onClick={() => setNewClientOpen(true)}
                  variant="outline"
                  className="border-cyan-700 text-cyan-400 hover:bg-cyan-900/20"
                >
                  + Nuevo
                </Button>
              </div>
              
              {selectedClient && (
                <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
                  <p className="text-white font-medium">{selectedClient.name}</p>
                  <p className="text-slate-400 text-sm">{selectedClient.phone}</p>
                  {selectedClient.email && (
                    <p className="text-slate-400 text-sm">{selectedClient.email}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Device Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-cyan-400" />
                Información del Dispositivo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Marca *</Label>
                  <Input
                    data-testid="device-brand-input"
                    placeholder="Ej: Samsung, Apple, Xiaomi"
                    value={formData.device_brand}
                    onChange={(e) => setFormData({ ...formData, device_brand: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Modelo *</Label>
                  <Input
                    data-testid="device-model-input"
                    placeholder="Ej: Galaxy S23, iPhone 14"
                    value={formData.device_model}
                    onChange={(e) => setFormData({ ...formData, device_model: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">IMEI (Opcional)</Label>
                  <Input
                    data-testid="device-imei-input"
                    placeholder="Número IMEI"
                    value={formData.imei}
                    onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Accesorios Entregados</Label>
                  <Input
                    data-testid="device-accessories-input"
                    placeholder="Ej: Cargador, funda, SIM"
                    value={formData.accessories}
                    onChange={(e) => setFormData({ ...formData, accessories: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Problem & Costs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white">Detalles de la Reparación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Descripción del Problema *</Label>
                <Textarea
                  data-testid="issue-description-input"
                  placeholder="Describe el problema reportado por el cliente..."
                  value={formData.issue_description}
                  onChange={(e) => setFormData({ ...formData, issue_description: e.target.value })}
                  className="bg-slate-950/50 border-slate-700 text-white min-h-[120px]"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Costo Estimado ($)</Label>
                  <Input
                    data-testid="estimated-cost-input"
                    type="number"
                    placeholder="0.00"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Fecha Estimada de Entrega</Label>
                  <Input
                    data-testid="estimated-completion-input"
                    type="date"
                    value={formData.estimated_completion}
                    onChange={(e) => setFormData({ ...formData, estimated_completion: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/reparaciones')}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            data-testid="submit-repair-btn"
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Guardando...' : 'Crear Orden'}
          </Button>
        </div>
      </form>

      {/* New Client Dialog */}
      <Dialog open={newClientOpen} onOpenChange={setNewClientOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white">
          <DialogHeader>
            <DialogTitle className="font-heading">Nuevo Cliente</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateClient} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Nombre *</Label>
              <Input
                data-testid="new-client-name-input"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Teléfono *</Label>
              <Input
                data-testid="new-client-phone-input"
                value={newClient.phone}
                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Email</Label>
              <Input
                data-testid="new-client-email-input"
                type="email"
                value={newClient.email}
                onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewClientOpen(false)}
                className="border-slate-700 text-slate-300"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                data-testid="save-new-client-btn"
                className="bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                Guardar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NewRepair;
