import { Router } from 'express';
import { z } from 'zod';
import { ContentStatus } from '@prisma/client';
import { prisma } from '../../infrastructure/prisma.js';

export const assistantRouter = Router();

// Endpoint d'orientation pour le bot « Inspecteur » — reponses fondees uniquement sur les textes et contenus verifies
assistantRouter.post('/ask', async (req, res, next) => {
  try {
    const { question } = z.object({ question: z.string().min(2).max(500) }).parse(req.body);
    const q = question.toLowerCase();

    if (q.includes('suiv') || q.includes('dossier') || q.includes('code')) {
      res.json({
        answer:
          "Pour suivre votre dossier, utilisez le numero de dossier et le code secret delivres au depot sur la page « Suivre mon dossier ». Vous pouvez aussi y ajouter un complement sans modifier les pieces deja deposees.",
        links: [{ label: 'Suivre mon dossier', to: '/suivre-dossier' }],
      });
      return;
    }

    if (q.includes('saisir') || q.includes('plainte') || q.includes('signal') || q.includes('reclam')) {
      res.json({
        answer:
          "Toute personne lesee peut saisir l'IGTER en ligne (plainte, denonciation, reclamation ou signalement anonyme) selon l'article 20 du Decret n° 19/13. Le depot s'effectue en 6 etapes et possede la meme valeur qu'un ecrit papier (Code du numerique, art. 89-90).",
        links: [
          { label: "Saisir l'IGTER", to: '/saisir-igter' },
          { label: "Comment saisir l'IGTER", to: '/comment-saisir' },
        ],
      });
      return;
    }

    // Recherche dans les contenus publies en base lorsque la question porte sur l'actualite ou les documents
    const published = await prisma.contentItem.findMany({
      where: {
        status: ContentStatus.PUBLISHED,
        OR: [{ title: { contains: question.slice(0, 60) } }, { summary: { contains: question.slice(0, 60) } }],
      },
      take: 3,
      select: { slug: true, title: true, type: true, summary: true },
    });

    if (published.length > 0) {
      res.json({
        answer: `Voici les elements officiels publies qui correspondent : ${published.map((p) => p.title).join(' ; ')}.`,
        links: [{ label: 'Voir les documents officiels', to: '/publications' }],
      });
      return;
    }

    res.json({
      answer:
        "Je suis Inspecteur, l'assistant d'orientation de l'IGTER. Je peux vous guider sur les missions (Decret n° 19/13), les 8 pools et 26 inspections provinciales, les documents officiels, le depot ou le suivi d'une saisine.",
      links: [
        { label: "Saisir l'IGTER", to: '/saisir-igter' },
        { label: 'FAQ', to: '/faq' },
        { label: 'Contact', to: '/contact' },
      ],
    });
  } catch (err) {
    next(err);
  }
});
