import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MapPin,
  Edit2,
  Trash2,
  Wrench,
  Plus,
  MessageCircle
} from 'lucide-react';
import { getClient, updateClient, deleteClient, getRepairs } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import StatusBadge from '../components/StatusBadge';
import { toast } from 'sonner';
import { formatDate } from '../utils/helpers';

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [clientRes, repairsRes] = await Promise.all([
        getClient(id),
        getRepairs({ client_id: id })
      ]);
      setClient(clientRes.data);
      setRepairs(repairsRes.data);
      setEditData(clientRes.data);
    } catch (error) {
      console.error('Error fetching client:', error);
      toast.error('Error al cargar cliente');
      navigate('/clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateClient(id, editData);
      toast.success('Cliente actualizado');
      setEditOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteClient(id);
      toast.success('Cliente eliminado');
      navigate('/clientes');
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const openWhatsApp = () => {
    if (client?.phone) {
      const phone = client.phone.replace(/\D/g, '');
      const message = encodeURIComponent(`Hola ${client.name}, le contactamos desde TechFix Pro.`);
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 animate-pulse">Cargando...</div>
      </div>
    );
  }

  if (!client) return null;

  return (
    <div data-testid="client-detail" className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          data-testid="back-btn"
          onClick={() => navigate('/clientes')}
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-heading font-bold text-white">{client.name}</h1>
          <p className="text-slate-400 mt-1">Cliente desde {formatDate(client.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <Button
            data-testid="whatsapp-client-btn"
            onClick={openWhatsApp}
            className="bg-green-600 hover:bg-green-500 text-white gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </Button>
          <Button
            data-testid="edit-client-btn"
            variant="outline"
            onClick={() => setEditOpen(true)}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            data-testid="delete-client-btn"
            variant="outline"
            onClick={() => setDeleteOpen(true)}
            className="border-red-800 text-red-400 hover:bg-red-900/20"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Client Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-cyan-500/10">
                  <Phone className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Teléfono</p>
                  <p className="text-white font-medium">{client.phone}</p>
                </div>
              </div>
              {client.email && (
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-purple-500/10">
                    <Mail className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Email</p>
                    <p className="text-white font-medium">{client.email}</p>
                  </div>
                </div>
              )}
              {client.address && (
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-green-500/10">
                    <MapPin className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Dirección</p>
                    <p className="text-white font-medium">{client.address}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Repairs History */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-400" />
            Historial de Reparaciones ({repairs.length})
          </CardTitle>
          <Link to={`/reparaciones/nueva?client=${id}`}>
            <Button 
              data-testid="new-repair-for-client-btn"
              className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              Nueva Reparación
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {repairs.length === 0 ? (
            <div className="text-center py-8">
              <Wrench className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No hay reparaciones registradas</p>
            </div>
          ) : (
            <div className="space-y-3">
              {repairs.map((repair) => (
                <Link
                  key={repair.id}
                  to={`/reparaciones/${repair.id}`}
                  data-testid={`repair-history-${repair.id}`}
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
                    <p className="text-slate-500 text-sm">{formatDate(repair.created_at)}</p>
                  </div>
                  {repair.final_cost && (
                    <span className="text-green-400 font-mono">${repair.final_cost}</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white">
          <DialogHeader>
            <DialogTitle className="font-heading">Editar Cliente</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Nombre</Label>
              <Input
                data-testid="edit-client-name"
                value={editData.name || ''}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Teléfono</Label>
              <Input
                data-testid="edit-client-phone"
                value={editData.phone || ''}
                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Email</Label>
              <Input
                data-testid="edit-client-email"
                value={editData.email || ''}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Dirección</Label>
              <Input
                data-testid="edit-client-address"
                value={editData.address || ''}
                onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                className="bg-slate-950/50 border-slate-700 text-white"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                className="border-slate-700 text-slate-300"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                data-testid="save-edit-client-btn"
                className="bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                Guardar Cambios
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">¿Eliminar cliente?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Esta acción no se puede deshacer. Se eliminará permanentemente el cliente {client.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 text-slate-300 hover:bg-slate-800">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-delete-client-btn"
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ClientDetail;
