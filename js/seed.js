/* Projetos cadastrados no código.
   Tudo que estiver aqui aparece no HUB em qualquer navegador, junto com os
   projetos que você criar pela tela. Depois de aparecer, você pode editar
   pelo próprio HUB normalmente (a edição fica salva no navegador).
   Para adicionar um projeto novo para sempre, copie um bloco abaixo e
   troque o "id" por um nome único. */
window.HUB = window.HUB || {};

HUB.seed = {
  portfolio: {
    links: {
      github: 'https://github.com/Gabrielsr12/portifolio-gabriel-souza-ramos',
      vercel: 'https://gabrielramos.vercel.app/'
    }
  },

  projects: [
    {
      id: 'seed-stub',
      title: 'STUB',
      description: 'Diário de filmes e séries: registre o que assistiu, dê notas, escreva resenhas, monte coleções e acompanhe o que os amigos estão vendo. Funciona como app (PWA).',
      thumbnail: 'assets/thumbs/stub.png',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/stub',
        vercel: 'https://stub-taupe.vercel.app'
      },
      tags: ['pwa', 'filmes', 'séries']
    },
    {
      id: 'seed-radar-bato',
      title: 'Radar Batô',
      description: 'Bot que busca tendências do nicho no Google todo dia e um painel que transforma isso em pauta de posts, com kanban de conteúdo.',
      thumbnail: 'assets/thumbs/radar-bato.png',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/radar-bato',
        vercel: 'https://radar-bato.vercel.app'
      },
      tags: ['next.js', 'supabase', 'bot', 'batô']
    },
    {
      id: 'seed-rumo',
      title: 'Rumo — planejador de viagens',
      description: 'Monte uma viagem adicionando lugares e veja no mapa a sequência, as rotas reais, distâncias, tempos, meios de transporte, a agenda de cada dia e alertas de horário.',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/rumo-travel',
        vercel: 'https://rumo-viagens.vercel.app'
      },
      tags: ['viagem', 'next.js', 'mapa']
    },
    {
      id: 'seed-valorant-protocolo',
      title: 'Valorant Protocolo',
      description: 'Projeto de Valorant, com uma API pessoal (vlrggapi) para os dados.',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: '',
        vercel: 'https://valorant-protocolo.vercel.app',
        others: [{ label: 'API (vlrggapi)', url: 'https://vlrggapi-pessoal.vercel.app' }]
      },
      tags: ['valorant', 'games']
    },
    {
      id: 'seed-giro',
      title: 'Giro — newsletter',
      description: 'Newsletter de notícias do Brasil: landing page e API serverless que busca notícias automaticamente, separadas por tema (Poder, Dinheiro, Tela & Código, Cultura, Campo).',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/giro-news',
        vercel: 'https://giro-newsletter.vercel.app'
      },
      tags: ['notícias', 'newsletter', 'api']
    },
    {
      id: 'seed-pit-wall',
      title: 'Pit Wall — F1 Stats',
      description: 'Painel de estatísticas de Fórmula 1.',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/pit-wall',
        vercel: 'https://pit-wall-f1-stats.vercel.app'
      },
      tags: ['f1', 'vite', 'estatísticas']
    },
    {
      id: 'seed-bato',
      title: 'Batô',
      description: 'Site da Batô (batata recheada): cardápio com pedidos e painel do lojista. Inclui o site antigo e o controle financeiro.',
      thumbnail: 'assets/thumbs/bato.png',
      status: 'andamento',
      progress: 80,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/bato-landing-page',
        vercel: 'https://bato-cardapio.vercel.app',
        others: [
          { label: 'Site antigo', url: 'https://bato-landing-page.vercel.app' },
          { label: 'Repo site antigo', url: 'https://github.com/Gabrielsr12/Bato' },
          { label: 'Batô Finanças', url: 'https://github.com/Gabrielsr12/bato-financas' }
        ]
      },
      tags: ['batô', 'cardápio', 'pedidos']
    },
    {
      id: 'seed-hub',
      title: 'HUB de Projetos',
      description: 'Este hub: organiza meus projetos com o Claude e outras IAs, com progresso, links e portfólio.',
      status: 'andamento',
      progress: 70,
      source: 'claude',
      links: {
        github: 'https://github.com/Gabrielsr12/hub',
        vercel: 'https://gabrielsr12.github.io/hub/',
        others: []
      },
      tags: ['html', 'css', 'js']
    }
  ]
};
