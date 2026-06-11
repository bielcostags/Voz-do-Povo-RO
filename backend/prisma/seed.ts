import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const categorias = [
  { nome: 'Buraco na Via', slug: 'buraco-na-via', icone: 'construction' },
  { nome: 'Iluminação Pública', slug: 'iluminacao-publica', icone: 'lightbulb' },
  { nome: 'Esgoto a Céu Aberto', slug: 'esgoto-ceu-aberto', icone: 'droplets' },
  { nome: 'Queimada Urbana', slug: 'queimada-urbana', icone: 'flame' },
  { nome: 'Terreno Abandonado', slug: 'terreno-abandonado', icone: 'trees' },
  { nome: 'Lixo Acumulado', slug: 'lixo-acumulado', icone: 'trash-2' },
  { nome: 'Falta de Água', slug: 'falta-de-agua', icone: 'droplet' },
  { nome: 'Problemas de Trânsito', slug: 'problemas-transito', icone: 'car' },
  { nome: 'Segurança Pública', slug: 'seguranca-publica', icone: 'shield' },
  { nome: 'Outros', slug: 'outros', icone: 'more-horizontal' },
];

async function main() {
  for (const cat of categorias) {
    await prisma.categoria.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@vozdopovo.ro.gov.br' },
    update: {},
    create: {
      email: 'admin@vozdopovo.ro.gov.br',
      password: adminPassword,
      name: 'Administrador',
      role: UserRole.ADMIN,
    },
  });

  console.log('Seed concluído: categorias e admin criados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
