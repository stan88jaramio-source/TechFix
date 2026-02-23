import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Edit2,
  Trash2,
  MessageCircle,
  Smartphone,
  User,
  Phone,
  FileText,
  DollarSign,
  Calendar,
  Save,
  X
} from 'lucide-react';
import { getRepair, updateRepair, updateRepairStatus, deleteRepair } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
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
import WhatsAppButton from '../components/WhatsAppButton';
import { generateTicketPDF } from '../utils/pdfGenerator';
import { toast } from 'sonner';
import { formatDate } from '../utils/helpers';

const STATUSES = [
  { value: 'recibido', label: 'Recibido' },
  { value: 'diagnostico', label: 'En Diagnóstico' },
  { value: 'reparando', label: 'Reparando' },
  { value: 'listo', label: 'Listo para Entrega' },
  { value: 'entregado', label: 'Entregado' },
];

const RepairDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [repair, setRepair] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchRepair();
  }, [id]);

  const fetchRepair = async () => {
    try {
      const response = await getRepair(id);
      setRepair(response.data);
      setEditData(response.data);
    } catch (error) {
      console.error('Error fetching repair:', error);
      toast.error('Error al cargar la orden');
      navigate('/reparaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateRepairStatus(id, newStatus);
      toast.success(`Estado actualizado a ${STATUSES.find(s => s.value === newStatus)?.label}`);
      fetchRepair();
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const handleSave = async () => {
    try {
      await updateRepair(id, {
        technician_notes: editData.technician_notes,
        estimated_cost: editData.estimated_cost,
        final_cost: editData.final_cost,
        issue_description: editData.issue_description,
      });
      toast.success('Orden actualizada');
      setEditing(false);
      fetchRepair();
    } catch (error) {
      toast.error('Error al guardar');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRepair(id);
      toast.success('Orden eliminada');
      navigate('/reparaciones');
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const openWhatsApp = (message) => {
    if (repair?.client_phone) {
      const phone = repair.client_phone.replace(/\D/g, '');
      const msg = encodeURIComponent(message);
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    }
  };

  const handleGeneratePDF = () => {
    generateTicketPDF(repair);
    toast.success('Ticket generado');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 animate-pulse">Cargando...</div>
      </div>
    );
  }

  if (!repair) return null;

  const getStatusMessage = () => {
    const messages = {
      recibido: `Hola ${repair.client_name}, confirmamos que hemos recibido su ${repair.device_brand} ${repair.device_model} para reparación. Número de orden: ${repair.order_number}. Le mantendremos informado del progreso.`,
      diagnostico: `Hola ${repair.client_name}, su ${repair.device_brand} ${repair.device_model} está en proceso de diagnóstico. Le informaremos pronto el resultado.`,
      reparando: `Hola ${repair.client_name}, ya estamos reparando su ${repair.device_brand} ${repair.device_model}. Pronto estará listo.`,
      listo: `¡Hola ${repair.client_name}! Su ${repair.device_brand} ${repair.device_model} está listo para recoger. ${repair.final_cost ? `Total a pagar: $${repair.final_cost}` : ''} ¡Le esperamos!`,
      entregado: `Gracias por confiar en TechFix Pro, ${repair.client_name}. ¡Esperamos verle pronto!`,
    };
    return messages[repair.status] || '';
  };

  return (
    <div data-testid="repair-detail" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Button
          variant="ghost"
          data-testid="back-to-repairs-btn"
          onClick={() => navigate('/reparaciones')}
          className="text-slate-400 hover:text-white w-fit"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-heading font-bold text-white">{repair.order_number}</h1>
            <StatusBadge status={repair.status} />
          </div>
          <p className="text-slate-400 mt-1">Creado {formatDate(repair.created_at)}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            data-testid="generate-pdf-btn"
            onClick={handleGeneratePDF}
            variant="outline"
            className="border-slate-700 text-slate-300 hover:bg-slate-800 gap-2"
          >
            <FileText className="w-4 h-4" />
            PDF
          </Button>
          <Button
            data-testid="whatsapp-status-btn"
            onClick={() => openWhatsApp(getStatusMessage())}
            className="bg-green-600 hover:bg-green-500 text-white gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Notificar
          </Button>
          {!editing ? (
            <Button
              data-testid="edit-repair-btn"
              variant="outline"
              onClick={() => setEditing(true)}
              className="border-cyan-700 text-cyan-400 hover:bg-cyan-900/20"
            >
              <Edit2 className="w-4 h-4" />
            </Button>
          ) : (
            <>
              <Button
                data-testid="save-repair-btn"
                onClick={handleSave}
                className="bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                data-testid="cancel-edit-btn"
                variant="outline"
                onClick={() => { setEditing(false); setEditData(repair); }}
                className="border-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </Button>
            </>
          )}
          <Button
            data-testid="delete-repair-btn"
            variant="outline"
            onClick={() => setDeleteOpen(true)}
            className="border-red-800 text-red-400 hover:bg-red-900/20"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Device Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                  Información del Dispositivo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Marca</p>
                    <p className="text-white font-medium mt-1">{repair.device_brand}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Modelo</p>
                    <p className="text-white font-medium mt-1">{repair.device_model}</p>
                  </div>
                  {repair.imei && (
                    <div className="col-span-2">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">IMEI</p>
                      <p className="text-white font-mono mt-1">{repair.imei}</p>
                    </div>
                  )}
                  {repair.accessories && (
                    <div className="col-span-2">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Accesorios</p>
                      <p className="text-white mt-1">{repair.accessories}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Problem Description */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-white">Descripción del Problema</CardTitle>
              </CardHeader>
              <CardContent>
                {editing ? (
                  <Textarea
                    data-testid="edit-issue-description"
                    value={editData.issue_description || ''}
                    onChange={(e) => setEditData({ ...editData, issue_description: e.target.value })}
                    className="bg-slate-950/50 border-slate-700 text-white min-h-[100px]"
                  />
                ) : (
                  <p className="text-slate-300">{repair.issue_description}</p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Technician Notes */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-white">Notas del Técnico</CardTitle>
              </CardHeader>
              <CardContent>
                {editing ? (
                  <Textarea
                    data-testid="edit-technician-notes"
                    value={editData.technician_notes || ''}
                    onChange={(e) => setEditData({ ...editData, technician_notes: e.target.value })}
                    placeholder="Agregar notas sobre la reparación..."
                    className="bg-slate-950/50 border-slate-700 text-white min-h-[100px]"
                  />
                ) : (
                  <p className="text-slate-300">
                    {repair.technician_notes || <span className="text-slate-500 italic">Sin notas</span>}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white">Estado</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={repair.status} onValueChange={handleStatusChange}>
                <SelectTrigger 
                  data-testid="status-select"
                  className="w-full bg-slate-950/50 border-slate-700 text-white"
                >
                  <SelectValue />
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
              
              {/* Status Timeline */}
              <div className="mt-6 space-y-3">
                {STATUSES.map((status, index) => {
                  const currentIndex = STATUSES.findIndex(s => s.value === repair.status);
                  const isPast = index <= currentIndex;
                  return (
                    <div key={status.value} className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${isPast ? 'bg-cyan-400' : 'bg-slate-700'}`} />
                      <span className={`text-sm ${isPast ? 'text-white' : 'text-slate-500'}`}>
                        {status.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Client Info */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <User className="w-5 h-5 text-cyan-400" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-white font-medium">{repair.client_name}</p>
              <div className="flex items-center gap-2 text-slate-400">
                <Phone className="w-4 h-4" />
                <span>{repair.client_phone}</span>
              </div>
            </CardContent>
          </Card>

          {/* Costs */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-cyan-400" />
                Costos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-slate-400 text-sm">Costo Estimado</Label>
                {editing ? (
                  <Input
                    data-testid="edit-estimated-cost"
                    type="number"
                    value={editData.estimated_cost || ''}
                    onChange={(e) => setEditData({ ...editData, estimated_cost: parseFloat(e.target.value) || null })}
                    className="bg-slate-950/50 border-slate-700 text-white mt-1"
                  />
                ) : (
                  <p className="text-2xl font-mono text-white">
                    {repair.estimated_cost ? `$${repair.estimated_cost}` : '-'}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-slate-400 text-sm">Costo Final</Label>
                {editing ? (
                  <Input
                    data-testid="edit-final-cost"
                    type="number"
                    value={editData.final_cost || ''}
                    onChange={(e) => setEditData({ ...editData, final_cost: parseFloat(e.target.value) || null })}
                    className="bg-slate-950/50 border-slate-700 text-white mt-1"
                  />
                ) : (
                  <p className="text-2xl font-mono text-green-400">
                    {repair.final_cost ? `$${repair.final_cost}` : '-'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">¿Eliminar orden?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Esta acción no se puede deshacer. Se eliminará permanentemente la orden {repair.order_number}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 text-slate-300 hover:bg-slate-800">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-delete-repair-btn"
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* WhatsApp FAB */}
      <WhatsAppButton phone={repair.client_phone} clientName={repair.client_name} />
    </div>
  );
};

export default RepairDetail;
