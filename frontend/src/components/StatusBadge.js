const StatusBadge = ({ status }) => {
  const statusConfig = {
    recibido: {
      label: 'Recibido',
      className: 'bg-slate-500/10 text-slate-400 border-slate-600/50'
    },
    diagnostico: {
      label: 'Diagnóstico',
      className: 'bg-yellow-500/10 text-yellow-400 border-yellow-600/50'
    },
    reparando: {
      label: 'Reparando',
      className: 'bg-blue-500/10 text-blue-400 border-blue-600/50 animate-pulse'
    },
    listo: {
      label: 'Listo',
      className: 'bg-green-500/10 text-green-400 border-green-600/50 shadow-[0_0_10px_rgba(34,197,94,0.2)]'
    },
    entregado: {
      label: 'Entregado',
      className: 'bg-purple-500/10 text-purple-400 border-purple-600/50'
    }
  };

  const config = statusConfig[status] || statusConfig.recibido;

  return (
    <span 
      data-testid={`status-badge-${status}`}
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${config.className}`}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;
