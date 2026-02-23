import { jsPDF } from 'jspdf';

export const generateTicketPDF = (repair) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 200] // Thermal receipt size
  });

  const pageWidth = 80;
  let y = 10;
  const lineHeight = 5;
  const margin = 5;

  // Helper functions
  const centerText = (text, yPos) => {
    doc.text(text, pageWidth / 2, yPos, { align: 'center' });
  };

  const leftText = (text, yPos) => {
    doc.text(text, margin, yPos);
  };

  const rightText = (text, yPos) => {
    doc.text(text, pageWidth - margin, yPos, { align: 'right' });
  };

  const dashedLine = (yPos) => {
    doc.setLineDashPattern([1, 1], 0);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.setLineDashPattern([], 0);
  };

  // Header
  doc.setFont('courier', 'bold');
  doc.setFontSize(14);
  centerText('TECHFIX PRO', y);
  y += lineHeight + 2;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  centerText('Sistema de Reparaciones', y);
  y += lineHeight;
  centerText('Tel: (555) 123-4567', y);
  y += lineHeight + 2;

  dashedLine(y);
  y += lineHeight;

  // Order Info
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  centerText('ORDEN DE REPARACION', y);
  y += lineHeight + 2;

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  centerText(repair.order_number, y);
  y += lineHeight + 2;

  dashedLine(y);
  y += lineHeight;

  // Date
  doc.setFontSize(8);
  const date = new Date(repair.created_at);
  leftText(`Fecha: ${date.toLocaleDateString('es-MX')}`, y);
  y += lineHeight;
  leftText(`Hora: ${date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`, y);
  y += lineHeight + 2;

  dashedLine(y);
  y += lineHeight;

  // Client Info
  doc.setFont('courier', 'bold');
  leftText('CLIENTE:', y);
  y += lineHeight;
  doc.setFont('courier', 'normal');
  leftText(repair.client_name || 'N/A', y);
  y += lineHeight;
  leftText(`Tel: ${repair.client_phone || 'N/A'}`, y);
  y += lineHeight + 2;

  dashedLine(y);
  y += lineHeight;

  // Device Info
  doc.setFont('courier', 'bold');
  leftText('DISPOSITIVO:', y);
  y += lineHeight;
  doc.setFont('courier', 'normal');
  leftText(`${repair.device_brand} ${repair.device_model}`, y);
  y += lineHeight;
  if (repair.imei) {
    leftText(`IMEI: ${repair.imei}`, y);
    y += lineHeight;
  }
  if (repair.accessories) {
    leftText(`Acc: ${repair.accessories}`, y);
    y += lineHeight;
  }
  y += 2;

  dashedLine(y);
  y += lineHeight;

  // Problem Description
  doc.setFont('courier', 'bold');
  leftText('PROBLEMA:', y);
  y += lineHeight;
  doc.setFont('courier', 'normal');
  
  // Word wrap for description
  const maxWidth = pageWidth - (margin * 2);
  const splitDesc = doc.splitTextToSize(repair.issue_description || 'N/A', maxWidth);
  splitDesc.forEach(line => {
    leftText(line, y);
    y += lineHeight;
  });
  y += 2;

  dashedLine(y);
  y += lineHeight;

  // Status
  const statusLabels = {
    recibido: 'RECIBIDO',
    diagnostico: 'EN DIAGNOSTICO',
    reparando: 'REPARANDO',
    listo: 'LISTO PARA ENTREGA',
    entregado: 'ENTREGADO'
  };

  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  centerText(`[ ${statusLabels[repair.status] || repair.status.toUpperCase()} ]`, y);
  y += lineHeight + 2;

  // Costs
  if (repair.estimated_cost || repair.final_cost) {
    dashedLine(y);
    y += lineHeight;

    doc.setFontSize(8);
    if (repair.estimated_cost) {
      leftText('Costo Estimado:', y);
      rightText(`$${repair.estimated_cost.toFixed(2)}`, y);
      y += lineHeight;
    }
    if (repair.final_cost) {
      doc.setFont('courier', 'bold');
      leftText('TOTAL:', y);
      rightText(`$${repair.final_cost.toFixed(2)}`, y);
      y += lineHeight;
    }
  }

  y += 2;
  dashedLine(y);
  y += lineHeight + 2;

  // Footer
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  centerText('Conserve este ticket como', y);
  y += lineHeight - 1;
  centerText('comprobante de su reparacion', y);
  y += lineHeight + 2;
  centerText('Gracias por su preferencia!', y);
  y += lineHeight;
  centerText('www.techfixpro.com', y);

  // Save
  doc.save(`ticket-${repair.order_number}.pdf`);
};
