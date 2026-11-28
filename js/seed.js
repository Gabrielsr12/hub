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
