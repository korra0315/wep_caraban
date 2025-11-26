import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // 1. Delete all data
    console.log('Deleting all data...');
    await prisma.review.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.caravan.deleteMany();
    await prisma.user.deleteMany();

    // Create Admin
    const adminPassword = await bcrypt.hash('password123', 10);
    await prisma.user.create({
        data: {
            email: 'admin@example.com',
            password: adminPassword,
            name: 'Admin User',
            role: 'ADMIN',
            isVerified: true,
            phone: '010-0000-0000'
        }
    });

    // 2. Create Test Accounts
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Host: test1
    const host = await prisma.user.create({
        data: {
            email: 'test1@example.com',
            password: hashedPassword,
            name: 'Test Host',
            role: 'HOST',
            isVerified: true,
            phone: '010-1234-5678',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=TestHost`,
        },
    });
    console.log(`Created Host: ${host.email}`);

    // Guest: test2
    const guest = await prisma.user.create({
        data: {
            email: 'test2@example.com',
            password: hashedPassword,
            name: 'Test Guest',
            role: 'GUEST',
            isVerified: true,
            phone: '010-8765-4321',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=TestGuest`,
        },
    });
    console.log(`Created Guest: ${guest.email}`);

    // 3. Create Caravans
    const caravanData = [
        {
            title: '감성 가득한 숲속 카라반',
            description: '도심을 떠나 자연 속에서 힐링하세요. 편안한 침구와 바베큐 시설이 완비되어 있습니다.',
            location: '강원도 춘천시',
            pricePerDay: 150000,
            images: [
                'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1537572263231-4314a30d444f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            ]
        },
        {
            title: '바다가 보이는 오션뷰 카라반',
            description: '눈 뜨면 펼쳐지는 동해바다의 절경. 파도 소리와 함께하는 낭만적인 밤을 선물합니다.',
            location: '강원도 강릉시',
            pricePerDay: 200000,
            images: [
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
            ]
        },
        {
            title: '별이 쏟아지는 사막 카라반',
            description: '밤하늘 가득한 별을 보며 불멍을 즐겨보세요. 조용하고 프라이빗한 공간입니다.',
            location: '경기도 가평군',
            pricePerDay: 180000,
            images: [
                'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1537572263231-4314a30d444f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
            ]
        },
        {
            title: '레트로 빈티지 에어스트림',
            description: '70년대 감성의 빈티지 카라반에서 특별한 추억을 만들어보세요. 인스타 감성 가득!',
            location: '제주도 서귀포시',
            pricePerDay: 250000,
            images: [
                'https://images.unsplash.com/photo-1537572263231-4314a30d444f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
            ]
        },
        {
            title: '럭셔리 글램핑 카라반',
            description: '호텔급 침구와 어메니티가 준비된 럭셔리 카라반입니다. 몸만 오시면 됩니다.',
            location: '부산광역시 기장군',
            pricePerDay: 300000,
            images: [
                'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1537572263231-4314a30d444f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            ]
        },
        {
            title: '반려견과 함께하는 펫 카라반',
            description: '넓은 잔디 마당에서 반려견과 마음껏 뛰어노세요. 애견 용품 완비.',
            location: '경기도 양평군',
            pricePerDay: 160000,
            images: [
                'https://images.unsplash.com/photo-1510312305653-8ed496efae75?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
                'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80',
                'https://images.unsplash.com/photo-1537572263231-4314a30d444f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
            ]
        }
    ];

    const createdCaravans = [];
    for (const data of caravanData) {
        const caravan = await prisma.caravan.create({
            data: {
                hostId: host.id,
                title: data.title,
                description: data.description,
                location: data.location,
                pricePerDay: data.pricePerDay,
                capacity: 4,
                amenities: JSON.stringify(['WiFi', '에어컨', '바베큐', '불멍', '주차장']),
                images: JSON.stringify(data.images),
            },
        });
        createdCaravans.push(caravan);
        console.log(`Created Caravan: ${caravan.title}`);
    }

    // 4. Create Booking on the last caravan
    const targetCaravan = createdCaravans[createdCaravans.length - 1];
    await prisma.booking.create({
        data: {
            caravanId: targetCaravan.id,
            guestId: guest.id,
            startDate: new Date('2025-12-01'),
            endDate: new Date('2025-12-02'),
            totalPrice: targetCaravan.pricePerDay,
            status: 'CONFIRMED',
        },
    });
    console.log(`Created Booking for Guest: ${guest.email} on ${targetCaravan.title} (2025-12-01 ~ 2025-12-02)`);

    // 5. Create another Booking on the first caravan
    const firstCaravan = createdCaravans[0];
    await prisma.booking.create({
        data: {
            caravanId: firstCaravan.id,
            guestId: guest.id,
            startDate: new Date('2025-11-10'),
            endDate: new Date('2025-11-12'),
            totalPrice: firstCaravan.pricePerDay * 2,
            status: 'CONFIRMED',
        },
    });
    console.log(`Created Booking for Guest: ${guest.email} on ${firstCaravan.title} (2025-11-10 ~ 2025-11-12)`);

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
