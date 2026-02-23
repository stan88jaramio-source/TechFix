import { MessageCircle } from 'lucide-react';

const WhatsAppButton = ({ phone, clientName }) => {
  const handleClick = () => {
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      const message = encodeURIComponent(
        `Hola ${clientName || ''}, le contactamos desde TechFix Pro respecto a su reparación.`
      );
      window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    } else {
      // Open WhatsApp without a specific number
      window.open('https://wa.me/', '_blank');
    }
  };

  return (
    <button
      data-testid="whatsapp-fab"
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-400 text-white p-4 rounded-full shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-transform duration-200 hover:scale-110 active:scale-95"
      title="Abrir WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
};

export default WhatsAppButton;
