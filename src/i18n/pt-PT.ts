// Todos os textos visíveis do site, em português europeu.
// Textos com valores (preços, prazos, contagens) são funções que os recebem como argumento.
const BRAND = "JCB Rent a Car";

export const ptPT = {
  common: {
    brand: BRAND,
    logoLabel: `${BRAND} — página inicial`,
    logoLine1: "Rent",
    logoLine2: "a Car",
    pageTitle: (title: string) => `${title} | ${BRAND}`,
    days: (n: number) => `${n} dias`,
    years: (n: number) => `${n} anos`,
    perDay: "/dia",
    requestProposal: "Pedir proposta",
    seeFleet: "Ver frota",
    backHome: "Voltar ao início",
    makeBooking: "Fazer uma reserva",
    mostPopular: "Mais popular",
    notifications: "Notificações",
  },

  root: {
    title: `${BRAND} — Aluguer de viaturas em Santo Tirso`,
    description: "Aluguer de carros e carrinhas com e sem condutor em Santo Tirso, Porto.",
    notFoundTitle: "Página não encontrada",
    notFoundText: "A página que procura não existe ou foi movida.",
    errorTitle: "Esta página não carregou",
    errorText: "Algo correu mal. Tente novamente ou volte ao início.",
    retry: "Tentar novamente",
  },

  header: {
    navLabel: "Principal",
    navMobileLabel: "Principal (móvel)",
    fleet: "Frota",
    cars: "Carros",
    vans: "Carrinhas",
    others: "Outros",
    longTerm: "Alugueres de longa duração",
    business: "Empresas",
    withDriver: "Com condutor",
    contact: "Contacto",
    signIn: "Iniciar sessão",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    openSearch: "Reservar viatura",
    closeSearch: "Fechar pesquisa",
  },

  footer: {
    tagline: "Aluguer de viaturas com e sem condutor em Santo Tirso, Porto.",
    legalTitle: "Informação legal",
    contract: "Contrato",
    terms: "Termos e Condições",
    cancellation: "Política de Cancelamento",
    privacy: "Política de Privacidade",
    complaintsBook: "Livro de Reclamações",
    contactsTitle: "Contactos",
    followTitle: "Siga-nos",
    rights: (year: number) => `© ${year} ${BRAND}. Todos os direitos reservados.`,
    whatsappLabel: "Falar connosco no WhatsApp",
  },

  home: {
    metaTitle: `${BRAND} — Aluguer de carros e carrinhas em Santo Tirso`,
    metaDescription:
      "Aluguer de viaturas com e sem condutor em Santo Tirso. Preço final sem taxas escondidas, entrega ao domicílio e quiosque self-service.",
    ogTitle: `${BRAND} — Aluguer de viaturas em Santo Tirso`,
    ogDescription: "Carros e carrinhas para particulares e empresas. Reserve online em minutos.",
    badge: "Santo Tirso · Porto",
    heroLine1: "A viatura certa,",
    heroLine2: "sem surpresas.",
    heroText:
      "Aluguer de carros e carrinhas com e sem condutor. Preço final à vista, levantamento no balcão, à sua porta ou no quiosque.",
    withDriverLink: "Aluguer com condutor →",
    highlightsEyebrow: "Porquê a JCB",
    highlightsTitle: "Aluguer sem complicações",
    highlights: {
      price: { title: "Preço final", text: "O preço que vê é o que paga. Sem taxas escondidas." },
      delivery: {
        title: "Entrega à porta",
        text: "Levamos a viatura a qualquer morada num raio de 10 km.",
      },
      kiosk: {
        title: "Quiosque Self-Service",
        text: "Levante e devolva a qualquer hora, sem filas.",
      },
      protection: { title: "Proteção à medida", text: "Pacotes de cobertura até franquia zero." },
    },
    promosEyebrow: "A decorrer",
    promosTitle: "Promoções",
    promos: [
      {
        tag: "Fim de semana",
        title: "Sexta a segunda, paga 2 dias",
        text: "Em todos os ligeiros do Grupo B. Levantamento à sexta a partir das 14h.",
      },
      {
        tag: "Comerciais",
        title: "-15% em mudanças",
        text: "Ford Transit e Renault Master com km ilimitados incluídos durante novembro.",
      },
      {
        tag: "Online",
        title: "Poupe 5% a pagar online",
        text: "Escolha o pagamento total online no último passo da reserva.",
      },
    ],
    reviewsEyebrow: "Opiniões",
    reviewsTitle: "O que dizem os clientes",
    starsLabel: "5 de 5 estrelas",
    reviews: [
      {
        name: "Marta S.",
        city: "Santo Tirso",
        text: "Entregaram o carro em casa à hora combinada. Processo simples e preço exatamente o indicado.",
      },
      {
        name: "Rui P.",
        city: "Vila Nova de Famalicão",
        text: "Aluguei uma carrinha para a mudança. Viatura impecável e atendimento muito simpático.",
      },
      {
        name: "Ana C.",
        city: "Porto",
        text: "O quiosque self-service é ótimo — devolvi o carro às 23h sem qualquer problema.",
      },
    ],
    businessEyebrow: "Empresas",
    businessTitle: "Frota para o seu negócio",
    businessVans: "Comerciais de 3 a 13 m³",
    businessLongTerm: "Alugueres de longa duração com manutenção incluída",
    businessBilling: "Faturação mensal e gestor dedicado",
    vanAlt: "Carrinha comercial",
  },

  points: {
    name: "JCB Pontos",
    eyebrow: "Programa de fidelização",
    title: "JCB Pontos: alugue e poupe",
    intro: "Cada reserva paga online aproxima o cliente do próximo desconto.",
    earnTitle: (pts: number) => `${pts} ponto por 1 €`,
    earnText: "Por cada euro pago online. Os valores pagos ao balcão não acumulam pontos.",
    redeemTitle: (pts: number, euros: number) => `${pts} pontos = ${euros} €`,
    redeemText: "Desconto a aplicar numa próxima reserva.",
    reviewTitle: (pts: number) => `+${pts} pontos`,
    reviewText: "Por cada avaliação deixada após a devolução da viatura.",
    validityTitle: (months: number) => `${months} meses`,
    validityText: "Validade dos pontos.",
    accountOnly: "Programa disponível apenas para clientes com conta.",
    cta: "Saber mais",
    bookingEarn: (n: number) => `Vai ganhar ${n} ${n === 1 ? "ponto" : "pontos"} com esta reserva`,
    bookingNone: "O pagamento total ao balcão não acumula pontos",
    bookingHint: "1 ponto por cada 1 € pago online, apenas com conta de cliente.",
  },

  account: {
    title: "A minha conta",
    metaDescription:
      "Área de cliente JCB Rent a Car: saldo, movimentos e regras do programa JCB Pontos.",
    eyebrow: "Área de cliente",
    intro: "Consulte o saldo de pontos e saiba como os transformar em desconto.",
    demoNotice:
      "Demonstração: os valores abaixo são um exemplo. As contas de cliente estarão disponíveis em breve.",
    balance: "Saldo de exemplo",
    balancePoints: (n: number) => `${n} pontos`,
    balanceValue: (value: string) => `Equivale a ${value} de desconto`,
    nextReward: (missing: number, value: string) =>
      `Faltam ${missing} pontos para mais ${value} de desconto.`,
    movements: "Movimentos de exemplo",
    movementRows: {
      clio: "Reserva Renault Clio · pago online",
      review: "Avaliação do aluguer",
      transit: "Reserva Ford Transit · pago online",
    },
    howTitle: "Como funciona",
  },

  widget: {
    title: "Reserve a sua viatura",
    vehicleType: "Tipo de viatura",
    commercial: "Comercial",
    passenger: "Ligeiro",
    pickupPlace: "Local de levantamento",
    dropoffPlace: "Local de devolução",
    pickup: "Levantamento",
    dropoff: "Devolução",
    addressLabel: (label: string) => `${label}: morada`,
    addressPlaceholder: "Rua, n.º, localidade (até 10 km de Santo Tirso)",
    addressMissing: "Indique a morada pretendida.",
    dateLabel: (label: string) => `${label} — data`,
    timeLabel: (label: string) => `${label} — hora`,
    driverAge: "Idade do condutor",
    licenceNotice: (years: number) => `${years} anos de carta obrigatórios.`,
    licenceYears: "Anos de carta",
    station: "Balcão",
    submit: "Encontrar carros",
    suggestion: "Pedir sugestão",
  },

  locations: {
    balcao: "Balcão Santo Tirso",
    morada: "Morada (raio de 10 km)",
    quiosque: "Quiosque Self-Service",
    address: (address: string) => `Morada: ${address}`,
    addressPending: "a indicar",
  },

  documents: {
    title: "Documentos",
    help: "Fotografe ou carregue o documento de identificação, a carta de condução e um comprovativo de morada. Lemos os dados automaticamente para lhe poupar tempo; confirme-os abaixo. Os ficheiros são guardados de forma privada e eliminados 30 dias após o fim do contrato.",
    kinds: {
      cc: "Cartão de Cidadão / passaporte",
      carta: "Carta de condução",
      morada: "Comprovativo de morada",
      passaporte: "Passaporte",
    },
    reading: "A ler o documento…",
    read: (pct: number) => `Lido (confiança ${pct} %). Confirme os campos.`,
    saved: "Guardado.",
  },
  confirmationStatus: {
    rascunho: "Rascunho",
    pendente_pagamento: "A aguardar confirmação do pagamento…",
    confirmada: "Reserva confirmada — viatura atribuída",
    em_curso: "Aluguer em curso",
    concluida: "Aluguer concluído",
    cancelada: "Reserva cancelada",
    no_show: "Sem comparência",
  } as Record<string, string>,
  confirmEmail: {
    subject: (ref: string) => `Reserva ${ref} confirmada — JCB Rent a Car`,
    body: (name: string, ref: string, total: number) =>
      `Olá ${name},\n\nA sua reserva ${ref} está confirmada. Total: ${total.toFixed(2).replace(".", ",")} €.\nEnviaremos o contrato para assinatura e as instruções de levantamento.\n\nJCB Rent a Car · 252 026 026 · geral@jcbrentacar.com`,
  },
  payment: {
    simulated: "Pagamento simulado (ambiente de testes)",
    simulateButton: "Simular pagamento e confirmar",
    processing: "A processar o pagamento…",
    failed: "O pagamento não foi concluído. Tente novamente ou escolha outro método.",
    stripeMissing:
      "O pagamento online ainda não está ativo. Escolha «Pagamento ao balcão» ou contacte-nos.",
  },
  quoteLines: {
    daily: "Diária",
    coverage: "Cobertura",
    young: "Suplemento condutor jovem",
    delivery: "Entrega e recolha na morada",
    mode: "Ajuste da modalidade de pagamento",
    points: "Desconto JCB Pontos",
  },
  draft: {
    resumeSubject: "Retome a sua reserva — JCB Rent a Car",
    resumeBody: (link: string) =>
      `Guardámos a sua reserva. Pode retomá-la nas próximas 72 horas aqui:\n${link}\n\nJCB Rent a Car · 252 026 026 · geral@jcbrentacar.com`,
    resumed: "Reserva retomada. Continue onde ficou.",
    expired: "Este rascunho expirou ou já não existe. Faça uma nova pesquisa.",
    saved: "Rascunho guardado. Enviámos um link por e-mail para retomar mais tarde.",
  },
  availability: {
    searching: "A procurar viaturas disponíveis…",
    station: (name: string) => `Balcão: ${name}`,
    delivery: (km: number, fee: string) => `Entrega/recolha a ${km} km: ${fee}`,
    errors: {
      datas_invalidas: "As datas indicadas não são válidas.",
      reserva_minima_2_dias: "A reserva mínima é de 2 dias.",
      idade_insuficiente: "O condutor tem de ter pelo menos 18 anos.",
      carta_insuficiente: "São necessários 2 anos de carta de condução.",
      morada_nao_encontrada: "Não conseguimos localizar a morada indicada. Verifique a localidade.",
      fora_do_raio:
        "A morada fica fora do raio de 10 km do balcão. Escolha o balcão ou o quiosque.",
      balcao_inativo: "Este balcão ainda não está a receber reservas.",
      sem_disponibilidade:
        "Sem viaturas disponíveis para estas datas. Experimente outras datas ou o outro tipo de viatura.",
    } as Record<string, string>,
  },

  rules: {
    datesMissing: "Indique as datas e horas de levantamento e devolução.",
    pastPickup: "A data de levantamento não pode estar no passado.",
    dropoffBeforePickup: "A devolução tem de ser posterior ao levantamento.",
    minDays: (days: number) => `A reserva mínima é de ${days} dias.`,
    minAge: (age: number) =>
      `Não é possível reservar: o condutor tem de ter pelo menos ${age} anos.`,
    youngDriver: (from: number, to: number, perDay: number, max: number) =>
      `Condutor jovem (${from} a ${to} anos): suplemento de ${perDay} €/dia, máximo de ${max} € por aluguer.`,
  },

  vehicle: {
    seats: (n: number) => `${n} lugares`,
    manual: "Manual",
    automatic: "Automática",
    available: "Disponível",
    unavailable: "Indisponível",
    minAgeShort: (age: number) => `Idade mín. ${age}`,
    from: "desde",
  },

  fleet: {
    metaTitle: `Frota — Carros e carrinhas | ${BRAND}`,
    metaDescription:
      "Conheça a frota JCB: ligeiros económicos, familiares, automáticos e comerciais até 13 m³.",
    ogTitle: `Frota ${BRAND}`,
    ogDescription: "Carros, carrinhas e monovolumes para alugar em Santo Tirso.",
    eyebrow: "Frota",
    title: "As nossas viaturas",
    type: "Tipo",
    category: "Categoria",
    transmission: "Transmissão",
    seats: "Lugares",
    count: (n: number) => `${n} viatura(s)`,
    empty: "Nenhuma viatura corresponde aos filtros.",
    clear: "Limpar filtros",
    details: "Ver detalhes",
  },

  vehiclePage: {
    metaTitle: (name: string) => `${name} — Aluguer | ${BRAND}`,
    metaDescription: (name: string, price: number) =>
      `Alugue ${name} desde ${price} €/dia em Santo Tirso.`,
    ogDescription: (group: string, price: number) => `${group} · desde ${price} €/dia.`,
    unavailableTitle: `Viatura indisponível | ${BRAND}`,
    notFound: "Viatura não encontrada",
    back: "← Voltar à frota",
    image: (n: number) => `Imagem ${n}`,
    basePrice: "Preço base",
    baseDeductible: "Franquia base",
    deposit: "Caução",
    minAge: "Idade mínima",
    seatsDoors: "Lugares / portas",
    fuel: "Combustível",
    luggage: "Bagagem / carga",
    features: "Características",
    extras: "Extras disponíveis",
    book: "Reservar esta viatura",
  },

  pricing: {
    protection: {
      base: { name: "Proteção Base", description: "Franquia base da viatura." },
      plus: { name: "Proteção Plus", description: "Franquia reduzida a 50%." },
      total: { name: "Proteção Total", description: "Franquia zero, vidros e pneus incluídos." },
    },
    extras: {
      gps: "GPS",
      cadeira: "Cadeira de criança",
      condutor: "Condutor adicional",
      km: "Quilómetros ilimitados",
    },
    payment: {
      online: { name: "Pagamento total online", note: "Mais barato · poupa 5%" },
      misto: { name: "50% online + 50% ao balcão", note: "Preço base" },
      balcao: { name: "Pagamento total ao balcão", note: "Mais caro · +5%" },
    },
    methods: { cartao: "Cartão", mbway: "MB WAY", multibanco: "Multibanco" },
  },

  booking: {
    metaTitle: `Reservar viatura | ${BRAND}`,
    metaDescription:
      "Reserve o seu carro ou carrinha em 4 passos, com preço final sem taxas escondidas.",
    ogDescription: "Itinerário, cobertura, dados e pagamento — tudo online.",
    title: "Reserva",
    progressLabel: "Progresso da reserva",
    steps: ["Itinerário e viatura", "Cobertura e extras", "Dados e documentos", "Pagamento"],
    itineraryMissing: "Indique o itinerário para ver as viaturas disponíveis.",
    yourItinerary: "O seu itinerário",
    itinerary: "Itinerário",
    changeItinerary: "Alterar itinerário",
    available: (count: number, days: number) =>
      `${count} viatura(s) disponíveis · ${days} dias · preço total já com todas as taxas`,
    totalLine: (days: number, deductible: string) => `total ${days} dias · franquia ${deductible}`,
    youngIncluded: (value: string) => `inclui suplemento condutor jovem: ${value}`,
    choose: "Escolher",
    selected: "Selecionada",
    protectionTitle: "Pacotes de proteção",
    deductible: "Franquia",
    included: "Incluído",
    extrasTitle: "Extras",
    remove: (name: string) => `Remover ${name}`,
    add: (name: string) => `Adicionar ${name}`,
    continue: "Continuar",
    paymentMode: "Modalidade de pagamento",
    method: "Método",
    creditCardBefore: "Confirmo que o condutor apresentará um ",
    creditCard: "cartão de crédito",
    creditCardAfter: (deposit: string) =>
      ` em seu nome no levantamento, obrigatório para a caução de ${deposit}.`,
    simulated: "Pagamento simulado nesta fase — nenhum valor será cobrado.",
    confirm: "Confirmar reserva",
    payAndConfirm: (value: string) => `Pagar ${value} e confirmar`,
    chooseVehicleFirst: "Escolha primeiro uma viatura.",
    backToStep1: "Voltar ao passo 1",
    ageUpdated: (age: number) =>
      `Idade do condutor atualizada para ${age} anos, conforme a data de nascimento. Confirme o novo preço.`,
    summary: "Resumo",
    pickup: "Levantamento",
    dropoff: "Devolução",
    driver: "Condutor",
    driverAge: (age: number, young: boolean) => `${age} anos${young ? " · condutor jovem" : ""}`,
    vehicle: "Viatura",
    rental: (days: number) => `Aluguer (${days} dias)`,
    youngFee: "Suplemento condutor jovem",
    youngFeeDetail: (perDay: number, max: number) => `${perDay} €/dia, máx. ${max} €`,
    protection: "Proteção",
    extras: "Extras",
    modeAdjustment: "Ajuste modalidade",
    total: "Total",
    vatIncluded: "IVA incluído. Sem taxas escondidas.",
    help: "Precisa de ajuda?",
  },

  customer: {
    nome: "Nome completo",
    email: "E-mail",
    telemovel: "Telemóvel",
    dataNascimento: "Data de nascimento",
    nif: "NIF",
    documentoId: "Documento de identificação (CC / passaporte)",
    cartaConducao: "N.º da carta de condução",
    morada: "Morada",
    moradaFaturacao: "Morada de faturação (se diferente)",
    errors: {
      nome: "Indique o nome completo.",
      email: "E-mail inválido.",
      telemovel: "Telemóvel português inválido (ex.: 912345678).",
      dataNascimento: "Indique a data de nascimento.",
      documentoId: "Indique o n.º do documento.",
      cartaConducao: "Indique o n.º da carta de condução.",
      morada: "Indique a morada.",
      nif: "NIF inválido.",
      termos: "Tem de aceitar os termos e condições.",
      vehicleMinAge: (age: number) =>
        `Esta viatura exige pelo menos ${age} anos. Escolha outra viatura no passo 1.`,
    },
    documentsNote: "Os documentos originais serão verificados no levantamento.",
    acceptBefore: "Li e aceito os ",
    acceptMiddle: ", a ",
    acceptAnd: " e a ",
    acceptEnd: ".",
    submit: "Continuar para pagamento",
  },

  confirmation: {
    metaTitle: `Reserva confirmada | ${BRAND}`,
    metaDescription: "Resumo da sua reserva JCB Rent a Car.",
    ogDescription: "Resumo da sua reserva.",
    empty: "Sem reserva recente",
    title: "Reserva confirmada",
    reference: "Referência ",
    sentTo: (email: string) => ` · enviámos o resumo para ${email}.`,
    duration: "Duração",
    none: "Nenhum",
    driver: (name: string, nif: string) => `${name} · NIF ${nif}`,
    mode: "Modalidade",
    atCounter: "Ao balcão",
    paidNow: "Pago agora",
    payAtCounter: "A pagar no balcão",
    pointsValue: (n: number) => `${n} pontos (apenas com conta)`,
  },

  cancellationNotice: {
    title: "Política de cancelamento",
    items: [
      "Cancelamento até 48h antes do levantamento: reembolso total.",
      "Cancelamento com menos de 48h: cobrança de 50% do valor.",
      "Reservas efetuadas com menos de 48h de antecedência não são canceláveis.",
    ],
    link: "Ler política completa",
  },

  forms: {
    name: "Nome",
    email: "E-mail",
    phone: "Telefone",
    phoneOptional: "Telefone (opcional)",
    message: "Mensagem",
    notesOptional: "Observações (opcional)",
    honeypot: "Não preencher",
    select: "Selecione uma opção",
    sending: "A enviar…",
    success: "Obrigado! O seu pedido foi recebido.",
    failure: (phone: string) =>
      `Não foi possível enviar o pedido. Tente novamente ou ligue ${phone}.`,
    privacyNote: "Os dados são usados apenas para responder a este pedido.",
    errors: {
      name: "Indique o seu nome.",
      email: "E-mail inválido.",
      phone: "Indique um telefone válido.",
      message: "Escreva pelo menos 10 caracteres.",
      required: "Campo obrigatório.",
      date: "Indique uma data a partir de hoje.",
      time: "Indique a hora.",
      people: "Indique o número de pessoas (1 a 99).",
    },
  },

  requests: {
    kinds: {
      contacto: "Mensagem de contacto",
      com_condutor: "Pedido de orçamento com condutor",
      longa_duracao: "Pedido de proposta de longa duração",
    },
    emailSubject: (kind: string) => `Novo pedido no site: ${kind}`,
    location: "Estação",
  },

  contact: {
    title: "Contacto",
    metaDescription:
      "Fale com a JCB Rent a Car em Santo Tirso: telefone, WhatsApp, e-mail, formulário e mapa.",
    talkToUs: "Fale connosco",
    suggestionTitle: "Pedir sugestão",
    intro: "Diga-nos o que precisa e ajudamos a escolher a viatura certa.",
    suggestionPrefill: "Gostaria de uma sugestão de viatura para: ",
    submit: "Enviar mensagem",
    emailAlternative: "Se preferir, escreva diretamente para ",
    mapTitle: "Mapa JCB Rent a Car Santo Tirso",
  },

  withDriver: {
    title: "Com condutor",
    description:
      "Transfers, eventos, longa duração e mudanças rápidas com motorista profissional, a partir de Santo Tirso.",
    eyebrow: "Serviço com motorista",
    heroTitle: "Deixe a condução connosco",
    servicesEyebrow: "Serviços",
    servicesTitle: "Quatro formas de viajar com motorista",
    services: {
      transfers: {
        title: "Transfers",
        text: "Aeroportos e estações, com motorista à hora combinada.",
        details: ["Aeroportos", "Estações de comboio e autocarro"],
      },
      eventos: {
        title: "Eventos",
        text: "Deslocações para casamentos e eventos de empresa.",
        details: ["Casamentos", "Empresas"],
      },
      longa_duracao: {
        title: "Longa duração com motorista",
        text: "Viatura e motorista por vários dias, semanas ou meses.",
        details: ["Percursos regulares", "Projetos e estadias prolongadas"],
      },
      mudancas: {
        title: "Mudanças rápidas",
        text: "Transporte de bens com motorista: carrinha e condutor num só serviço.",
        details: ["Carrinha + condutor", "Comerciais até 13 m³"],
      },
    },
    requestQuote: "Pedir orçamento",
    ratesTitle: "Tarifa à hora, ao quilómetro ou ao dia",
    ratesText:
      "Aplicamos a tarifação mais adequada ao percurso e à duração do serviço, indicada no orçamento.",
    formEyebrow: "Orçamento",
    formTitle: "Pedido de orçamento",
    formIntro: "Indique o percurso e a data. Respondemos com um valor para o serviço.",
    service: "Serviço",
    date: "Data",
    time: "Hora",
    origin: "Origem",
    destination: "Destino",
    placePlaceholder: "Morada ou localidade",
    people: "N.º de pessoas",
    volume: "Volume a transportar",
    volumePlaceholder: "Ex.: 8 m³ ou recheio de um T1",
    submit: "Pedir orçamento",
  },

  longTerm: {
    title: "Alugueres de longa duração",
    description:
      "Aluguer mensal e renting de viaturas de 1 a 36 meses, com preço por mês, quilómetros incluídos e renovação digital.",
    eyebrow: "De 1 a 36 meses",
    heroTitle: "Mensalidade fixa, sem surpresas",
    intro: "Aluguer de viaturas de 1 a 36 meses com manutenção, seguro e assistência incluídos.",
    modesEyebrow: "Duas modalidades",
    modesTitle: "Aluguer mensal ou renting",
    modes: [
      {
        title: "Aluguer mensal",
        period: "1 a 11 meses",
        text: "Para necessidades temporárias: um projeto, uma época alta ou a espera por uma viatura nova. O contrato renova-se mês a mês.",
      },
      {
        title: "Renting",
        period: "12 a 36 meses",
        text: "Para quem precisa da viatura todos os dias sem a comprar. Prazo mais longo, mensalidade mais baixa.",
      },
    ],
    plansEyebrow: "Preço por mês",
    plansTitle: "Mensalidade e quilómetros incluídos",
    plansNote:
      "Valores indicativos, com IVA incluído. O preço final consta da proposta e depende da viatura, do prazo e dos quilómetros.",
    monthly: "Aluguer mensal",
    renting: "Renting",
    perMonth: "/mês",
    kmIncluded: (km: string) => `${km} km por mês incluídos`,
    categories: {
      economico: "Ligeiro económico",
      familiar: "Ligeiro familiar",
      comercial_pequeno: "Comercial 3 m³",
      furgao: "Furgão 11 a 13 m³",
    },
    renewalEyebrow: "Contrato",
    renewalTitle: "Renovação digital",
    renewalText: "O contrato renova-se sem deslocações ao balcão.",
    renewalSteps: [
      {
        title: "Aviso",
        text: "Antes do fim do contrato, o cliente recebe a proposta de renovação.",
      },
      { title: "Escolha", text: "Confirma o prazo e os quilómetros, ou pede uma alteração." },
      {
        title: "Assinatura",
        text: "Assina o novo contrato em formato digital e mantém a viatura.",
      },
    ],
    benefitsTitle: "Incluído na mensalidade",
    benefits: [
      { title: "Manutenção incluída", text: "Revisões, pneus e assistência em viagem 24h." },
      { title: "Seguro completo", text: "Cobertura total com franquia reduzida." },
      { title: "Viatura de substituição", text: "Em caso de avaria ou sinistro." },
      { title: "Quilometragem à medida", text: "Planos de 1 500 a 4 000 km/mês." },
      { title: "Sem entrada inicial", text: "Apenas caução reembolsável." },
      { title: "Troca de viatura", text: "Ajuste a frota às suas necessidades." },
    ],
    formEyebrow: "Proposta",
    formTitle: "Pedido de proposta",
    formIntro: "Indique a viatura, o prazo e os quilómetros. Preparamos uma proposta à medida.",
    category: "Tipo de viatura",
    duration: "Duração pretendida",
    durations: {
      "1": "1 mês · aluguer mensal",
      "3": "3 meses · aluguer mensal",
      "6": "6 meses · aluguer mensal",
      "12": "12 meses · renting",
      "24": "24 meses · renting",
      "36": "36 meses · renting",
    },
    km: "Quilómetros por mês",
    kmOptions: {
      "1500": "Até 1 500 km",
      "2500": "Até 2 500 km",
      "4000": "Até 4 000 km",
      mais: "Mais de 4 000 km",
    },
    start: "Data de início",
    companyOptional: "Empresa (opcional)",
    submit: "Pedir proposta",
  },

  business: {
    title: "Empresas",
    description: "Soluções de mobilidade para empresas: comerciais, ligeiros e faturação mensal.",
    heroTitle: "Mobilidade para o seu negócio",
    items: [
      { title: "Gestor dedicado", text: "Um contacto direto para todas as reservas." },
      { title: "Faturação mensal", text: "Uma fatura única com todas as viaturas." },
      { title: "Comerciais de 3 a 13 m³", text: "Kangoo, Transit e Master." },
      { title: "Prioridade de reserva", text: "Disponibilidade garantida para clientes frota." },
      { title: "Entrega nas instalações", text: "Levamos e recolhemos a viatura." },
      { title: "Tarifas negociadas", text: "Condições especiais por volume." },
    ],
  },

  signIn: {
    title: "Iniciar sessão",
    description: "Aceda à sua área de cliente JCB Rent a Car.",
    intro:
      "A área de cliente estará disponível em breve: reservas, documentos e faturas num só lugar.",
    seePoints: "Conhecer o programa JCB Pontos",
  },

  legal: {
    cancellation: {
      title: "Política de Cancelamento",
      description: "Regras de cancelamento e reembolso das reservas JCB Rent a Car.",
      sections: [
        {
          title: "Até 48 horas antes",
          text: "Cancelamentos efetuados até 48 horas antes da hora de levantamento têm reembolso total.",
        },
        {
          title: "Menos de 48 horas",
          text: "Cancelamentos efetuados depois desse prazo implicam a cobrança de 50% do valor da reserva.",
        },
        {
          title: "Reservas de última hora",
          text: "Reservas efetuadas com menos de 48 horas de antecedência não são canceláveis.",
        },
        {
          title: "Como cancelar",
          text: "Através da sua área de cliente ou dos nossos contactos telefónicos.",
        },
      ],
    },
    contract: {
      title: "Contrato de Aluguer",
      description: "Modelo e cláusulas principais do contrato de aluguer de viaturas.",
      sections: [
        {
          title: "Objeto",
          text: "Cedência temporária de utilização da viatura identificada, nas condições acordadas.",
        },
        {
          title: "Obrigações do locatário",
          text: "Utilização diligente, respeito pelo Código da Estrada e devolução no local e hora acordados.",
        },
        {
          title: "Seguro e franquia",
          text: "A viatura tem seguro obrigatório; a franquia aplicável depende do pacote de proteção escolhido.",
        },
        {
          title: "Documentos",
          text: "O contrato é assinado no levantamento, mediante apresentação dos documentos originais.",
        },
      ],
    },
    privacy: {
      title: "Política de Privacidade",
      description:
        "Como a JCB Rent a Car trata os seus dados pessoais, em conformidade com o RGPD.",
      sections: (legalName: string, address: string, email: string) => [
        {
          title: "Responsável pelo tratamento",
          text: `${legalName}, com sede na ${address}. Contacto: ${email}.`,
        },
        {
          title: "Dados recolhidos",
          text: "Identificação, contactos, documento de identificação, carta de condução, NIF e dados de pagamento, estritamente necessários à celebração do contrato de aluguer. Nos formulários do site, os dados e a mensagem indicados no pedido.",
        },
        {
          title: "Finalidades",
          text: "Resposta a pedidos de contacto e de proposta, gestão de reservas e contratos, faturação, cumprimento de obrigações legais e, com consentimento, comunicações comerciais.",
        },
        {
          title: "Direitos",
          text: "Pode exercer os direitos de acesso, retificação, apagamento, oposição e portabilidade através dos nossos contactos. Pode apresentar reclamação à CNPD.",
        },
      ],
    },
    terms: {
      title: "Termos e Condições",
      description: "Condições gerais de aluguer de viaturas JCB Rent a Car.",
      sections: (perDay: number, max: number) => [
        {
          title: "Condutor",
          text: `Idade mínima de 18 anos e carta de condução válida há pelo menos 2 anos, obrigatória para todos os condutores. Entre os 18 e os 23 anos aplica-se o suplemento de condutor jovem: ${perDay} € por dia, até ao máximo de ${max} € por aluguer. Algumas viaturas exigem idade superior.`,
        },
        {
          title: "Reserva",
          text: "Duração mínima de 2 dias. O preço apresentado inclui IVA e todas as taxas obrigatórias.",
        },
        {
          title: "Caução",
          text: "É obrigatório cartão de crédito em nome do condutor principal para a caução.",
        },
        {
          title: "Combustível e devolução",
          text: "A viatura é entregue e devolvida com o mesmo nível de combustível.",
        },
      ],
    },
  },
};
