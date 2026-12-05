/** Números sem código do país são tratados como do Brasil. */
function numero(telefone: string) {
  const digitos = telefone.replace(/\D/g, '');
  return digitos.length <= 11 ? `55${digitos}` : digitos;
}

/** Abre o WhatsApp com a mensagem pronta; o envio é feito pela própria pessoa (gratuito). */
export const linkWhatsapp = (telefone: string, texto?: string) =>
  `https://wa.me/${numero(telefone)}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

/** Sem número: o WhatsApp pergunta para qual conversa ou grupo enviar. */
export const compartilharWhatsapp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;
