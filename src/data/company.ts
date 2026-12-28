// Dados institucionais num único sítio (usados no rodapé, contacto e botão WhatsApp).
export const company = {
  legalName: "J C B Rent – Rent A Car, Lda.",
  email: "geral@jcbrentacar.com",
  address: "Rua José Dias da Costa 128, 4780-279 Santo Tirso (Porto)",
  phones: ["252 026 026", "252 830 211", "910 242 448"],
  whatsappNumber: "910 242 448",
  whatsappHref: "https://wa.me/351910242448",
  complaintsBookHref: "https://www.livroreclamacoes.pt",
  mapEmbedSrc:
    "https://www.google.com/maps?q=Rua+Jos%C3%A9+Dias+da+Costa+128,+4780-279+Santo+Tirso&output=embed",
} as const;

export const telHref = (phone: string) => `tel:+351${phone.replace(/\s/g, "")}`;
