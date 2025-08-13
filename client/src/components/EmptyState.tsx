export default function EmptyState() {
  return (
    <div className="flex-1 bg-whatsapp-bg flex items-center justify-center" data-testid="empty-state">
      <div className="text-center">
        <div className="w-64 h-64 mx-auto mb-8 bg-white rounded-full flex items-center justify-center shadow-lg">
          <i className="fas fa-comments text-6xl text-whatsapp-green"></i>
        </div>
        <h2 className="text-2xl font-light text-whatsapp-text mb-2">WhatsApp Web</h2>
        <p className="text-whatsapp-secondary max-w-md mx-auto">
          Send and receive messages without keeping your phone online.<br />
          Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
        </p>
      </div>
    </div>
  );
}
