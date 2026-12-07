import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { ContentStatus, ContentType, PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

const DRC_PROVINCES: Array<{ name: string; chefLieu: string; poolCode: string }> = [
  { name: 'Bas-Uele', chefLieu: 'Buta', poolCode: 'POOL_NORD' },
  { name: 'Equateur', chefLieu: 'Mbandaka', poolCode: 'POOL_EQUATEUR' },
  { name: 'Haut-Katanga', chefLieu: 'Lubumbashi', poolCode: 'POOL_GRAND_KATANGA' },
  { name: 'Haut-Lomami', chefLieu: 'Kamina', poolCode: 'POOL_GRAND_KATANGA' },
  { name: 'Haut-Uele', chefLieu: 'Isiro', poolCode: 'POOL_NORD' },
  { name: 'Ituri', chefLieu: 'Bunia', poolCode: 'POOL_EST' },
  { name: 'Kasai', chefLieu: 'Tshikapa', poolCode: 'POOL_KASAI' },
  { name: 'Kasai-Central', chefLieu: 'Kananga', poolCode: 'POOL_KASAI' },
  { name: 'Kasai-Oriental', chefLieu: 'Mbuji-Mayi', poolCode: 'POOL_KASAI' },
  { name: 'Kinshasa', chefLieu: 'Kinshasa', poolCode: 'POOL_OUEST' },
  { name: 'Kongo-Central', chefLieu: 'Matadi', poolCode: 'POOL_OUEST' },
  { name: 'Kwango', chefLieu: 'Kenge', poolCode: 'POOL_BANDUNDU' },
  { name: 'Kwilu', chefLieu: 'Bandundu', poolCode: 'POOL_BANDUNDU' },
  { name: 'Lomami', chefLieu: 'Kabinda', poolCode: 'POOL_KASAI' },
  { name: 'Lualaba', chefLieu: 'Kolwezi', poolCode: 'POOL_GRAND_KATANGA' },
  { name: 'Mai-Ndombe', chefLieu: 'Inongo', poolCode: 'POOL_BANDUNDU' },
  { name: 'Maniema', chefLieu: 'Kindu', poolCode: 'POOL_EST' },
  { name: 'Mongala', chefLieu: 'Lisala', poolCode: 'POOL_EQUATEUR' },
  { name: 'Nord-Kivu', chefLieu: 'Goma', poolCode: 'POOL_EST' },
  { name: 'Nord-Ubangi', chefLieu: 'Gbadolite', poolCode: 'POOL_EQUATEUR' },
  { name: 'Sankuru', chefLieu: 'Lusambo', poolCode: 'POOL_KASAI' },
  { name: 'Sud-Kivu', chefLieu: 'Bukavu', poolCode: 'POOL_EST' },
  { name: 'Sud-Ubangi', chefLieu: 'Gemena', poolCode: 'POOL_EQUATEUR' },
  { name: 'Tanganyika', chefLieu: 'Kalemie', poolCode: 'POOL_GRAND_KATANGA' },
  { name: 'Tshopo', chefLieu: 'Kisangani', poolCode: 'POOL_NORD' },
  { name: 'Tshuapa', chefLieu: 'Boende', poolCode: 'POOL_EQUATEUR' },
];

const DEFAULT_SAISINE_THEMES = [
  'Dysfonctionnement dune entite territoriale decentralisee (ETD)',
  'Tracasserie administrative ou fiscale illegale',
  'Litige de gouvernance ou conflit coutumier et administratif',
  'Execution des lois, reglements et instructions territoriales',
  'Atteinte a la securite, ordre public ou droits des usagers',
  'Gestion administrative, financiere ou patrimoniale locale',
  'Autre fait relevant du controle territorial (Decret n° 19/13)',
];

async function main() {
  for (const province of DRC_PROVINCES) {
    await prisma.province.upsert({
      where: { name: province.name },
      update: { chefLieu: province.chefLieu, poolCode: province.poolCode },
      create: province,
    });
  }

  for (const label of DEFAULT_SAISINE_THEMES) {
    await prisma.saisineTheme.upsert({
      where: { label },
      update: { isActive: true },
      create: { label, isActive: true },
    });
  }

  const seedEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (seedEmail && seedPassword) {
    if (seedPassword.length < 12) {
      throw new Error('SEED_ADMIN_PASSWORD doit contenir au moins 12 caracteres (SE-02).');
    }

    const passwordHash = await bcrypt.hash(seedPassword, 12);
    const adminUser = await prisma.user.upsert({
      where: { email: seedEmail },
      update: {
        role: UserRole.DANTIC_ADMIN,
        isSuspended: false,
      },
      create: {
        email: seedEmail,
        fullName: 'Administrateur DANTIC IGTER',
        passwordHash,
        role: UserRole.DANTIC_ADMIN,
      },
    });

    await prisma.contentItem.upsert({
      where: { slug: 'decret-19-13-igter' },
      update: {},
      create: {
        slug: 'decret-19-13-igter',
        type: ContentType.DOCUMENT,
        title: 'Decret n° 19/13 du 16 mai 2019 portant creation, organisation et fonctionnement de lIGTER',
        summary: 'Texte organique instituant lInspection Generale de la Territoriale en R.D.C.',
        status: ContentStatus.PUBLISHED,
        authorId: adminUser.id,
        validatorId: adminUser.id,
        publishedAt: new Date(),
      },
    });

    console.log(`[seed] Administrateur initial verifie : ${adminUser.email}`);
  } else {
    console.log('[seed] SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD absents : aucun compte admin cree.');
  }

  console.log(`[seed] ${DRC_PROVINCES.length} provinces et ${DEFAULT_SAISINE_THEMES.length} thematiques initialisees.`);
}

main()
  .catch((err) => {
    console.error('[seed] Echec :', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
