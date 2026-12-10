export const getWhatsAppUrl = (number: string | undefined, message: string): string | null => {
  const normalizedNumber = number?.replace(/\D/g, '');
  return normalizedNumber
    ? `https://wa.me/${normalizedNumber}?text=${encodeURIComponent(message)}`
    : null;
};
