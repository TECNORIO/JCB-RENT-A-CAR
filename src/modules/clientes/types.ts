// Módulo clientes — tipos partilhados. Autenticação e perfis chegam na fase seguinte.
export interface CustomerDetails {
  nome: string;
  email: string;
  telemovel: string;
  dataNascimento: string;
  documentoId: string;
  cartaConducao: string;
  morada: string;
  moradaFaturacao: string;
  nif: string;
}
