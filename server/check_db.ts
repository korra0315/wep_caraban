import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const count = await prisma.caravan.count();
    console.log(`Total Caravans: ${count}`);
    const caravans = await prisma.caravan.findMany();
    console.log(JSON.stringify(caravans, null, 2));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
