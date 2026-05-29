import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import EventFeed from '../src/models/EventFeed';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

// MongoDB connection string (adjust if needed)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub';

async function main() {
    console.log('🌱 Starting database seeding...\n');

    // ============================================
    // STEP 0: Connect to MongoDB
    // ============================================
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // ============================================
    // CLEAN STATE: Delete all existing records
    // ============================================
    console.log('🧹 Cleaning existing data...');

    // Clean PostgreSQL
    await prisma.$transaction([
        prisma.registration.deleteMany(),
        prisma.event.deleteMany(),
        prisma.venue.deleteMany(),
        prisma.user.deleteMany(),
    ]);
    console.log('✅ PostgreSQL cleaned');

    // Clean MongoDB
    await EventFeed.deleteMany({});
    console.log('✅ MongoDB cleaned\n');

    // ============================================
    // STEP 1: Create Users (PostgreSQL)
    // ============================================
    console.log('👥 Creating users...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const admin = await prisma.user.create({
        data: {
            email: 'admin@campus.com',
            name: 'Admin User',
            passwordHash: hashedPassword,
            role: 'admin',
            bio: 'Campus Administrator',
        },
    });
    console.log(`✅ Admin created: ${admin.email} (ID: ${admin.id})`);

    const organizer = await prisma.user.create({
        data: {
            email: 'organizer@campus.com',
            name: 'Sarah Johnson',
            passwordHash: hashedPassword,
            role: 'admin',
            bio: 'President of Tech Club, passionate about bringing the campus community together through technology events.',
        },
    });
    console.log(`✅ Organizer created: ${organizer.email} (ID: ${organizer.id})`);

    const alice = await prisma.user.create({
        data: {
            email: 'alice@campus.com',
            name: 'Alice Chen',
            passwordHash: hashedPassword,
            role: 'student',
            bio: 'Computer Science major, robotics enthusiast, and coffee addict.',
        },
    });
    console.log(`✅ Student created: ${alice.email} (ID: ${alice.id})`);

    const bob = await prisma.user.create({
        data: {
            email: 'bob@campus.com',
            name: 'Bob Martinez',
            passwordHash: hashedPassword,
            role: 'student',
            bio: 'Engineering student who loves networking events and meeting new people.',
        },
    });
    console.log(`✅ Student created: ${bob.email} (ID: ${bob.id})`);

    const charlie = await prisma.user.create({
        data: {
            email: 'charlie@campus.com',
            name: 'Charlie Williams',
            passwordHash: hashedPassword,
            role: 'student',
            bio: 'Art and technology intersection explorer. Always curious about new tech.',
        },
    });
    console.log(`✅ Student created: ${charlie.email} (ID: ${charlie.id})`);

    const diana = await prisma.user.create({
        data: {
            email: 'diana@campus.com',
            name: 'Diana Patel',
            passwordHash: hashedPassword,
            role: 'student',
            bio: 'Business major interested in tech startups and innovation.',
        },
    });
    console.log(`✅ Student created: ${diana.email} (ID: ${diana.id})\n`);

    // ============================================
    // STEP 2: Create Venues (PostgreSQL)
    // ============================================
    console.log('🏛️  Creating venues...');

    const auditorium = await prisma.venue.create({
        data: {
            name: 'Main Auditorium',
            location: 'Building A, Ground Floor',
            capacity: 500,
        },
    });
    console.log(`✅ Venue created: ${auditorium.name}`);

    const lab = await prisma.venue.create({
        data: {
            name: 'Engineering Lab 3',
            location: 'Engineering Building, 3rd Floor',
            capacity: 30,
        },
    });
    console.log(`✅ Venue created: ${lab.name}`);

    const lawn = await prisma.venue.create({
        data: {
            name: 'Campus Lawn',
            location: 'Central Campus, Outdoor Area',
            capacity: 1000,
        },
    });
    console.log(`✅ Venue created: ${lawn.name}`);

    const gallery = await prisma.venue.create({
        data: {
            name: 'Art Gallery',
            location: 'Arts Building, 2nd Floor',
            capacity: 100,
        },
    });
    console.log(`✅ Venue created: ${gallery.name}\n`);

    // ============================================
    // STEP 3: Create Events (PostgreSQL)
    // ============================================
    console.log('📅 Creating events...');

    // Calculate dates
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    // Event A: Upcoming & Popular - Tech Summit 2024
    const techSummit = await prisma.event.create({
        data: {
            title: 'Tech Summit 2024',
            category: 'Technology',
            description: 'Join us for the biggest tech event of the year! Featuring keynote speakers from leading tech companies, hands-on workshops, and networking opportunities. Topics include AI, Web Development, Cloud Computing, and more.',
            startDate: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 15, 9, 0),
            endDate: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 15, 17, 0),
            capacity: 450,
            creatorId: organizer.id,
            venueId: auditorium.id,
            tags: ['technology', 'conference', 'ai'],
            imageUrl: 'https://images.eventhubcampus.com/tech-summit.jpg',
        },
    });
    console.log(`✅ Event created: ${techSummit.title} (ID: ${techSummit.id})`);

    // Event B: Past - Welcome Party
    const welcomeParty = await prisma.event.create({
        data: {
            title: 'Welcome Party',
            category: 'Social',
            description: 'Welcome back to campus! Join fellow students for an evening of music, food, and fun. Meet new friends and reconnect with old ones as we kick off the new semester.',
            startDate: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 10, 18, 0),
            endDate: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 10, 22, 0),
            capacity: 800,
            creatorId: organizer.id,
            venueId: lawn.id,
            tags: ['community', 'music', 'food'],
            imageUrl: 'https://images.eventhubcampus.com/welcome-party.jpg',
        },
    });
    console.log(`✅ Event created: ${welcomeParty.title} (ID: ${welcomeParty.id})`);

    // Event C: Niche - Robotics Workshop
    const roboticsWorkshop = await prisma.event.create({
        data: {
            title: 'Robotics Workshop',
            category: 'Workshop',
            description: 'Hands-on robotics workshop for beginners and intermediate learners. Learn to build and program your own robot using Arduino and sensors. All materials provided.',
            startDate: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate(), 14, 0),
            endDate: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate(), 17, 0),
            capacity: 25,
            creatorId: organizer.id,
            venueId: lab.id,
            tags: ['engineering', 'robotics', 'hands-on'],
            imageUrl: 'https://images.eventhubcampus.com/robotics-workshop.jpg',
        },
    });
    console.log(`✅ Event created: ${roboticsWorkshop.title} (ID: ${roboticsWorkshop.id})`);

    // Event D: Full - VIP Networking
    const vipNetworking = await prisma.event.create({
        data: {
            title: 'VIP Networking',
            category: 'Business',
            description: 'Exclusive networking event with industry leaders and successful alumni. Limited seats available. Dress code: Business formal.',
            startDate: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate() + 3, 19, 0),
            endDate: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate() + 3, 21, 0),
            capacity: 2,
            creatorId: organizer.id,
            venueId: gallery.id,
            tags: ['networking', 'career', 'alumni'],
            imageUrl: 'https://images.eventhubcampus.com/vip-networking.jpg',
        },
    });
    console.log(`✅ Event created: ${vipNetworking.title} (ID: ${vipNetworking.id})\n`);

    // ============================================
    // STEP 4: Create Registrations (PostgreSQL)
    // ============================================
    console.log('📝 Creating registrations...');

    // Tech Summit - Popular event with multiple registrations
    await prisma.registration.create({
        data: { userId: alice.id, eventId: techSummit.id },
    });
    await prisma.registration.create({
        data: { userId: bob.id, eventId: techSummit.id },
    });
    await prisma.registration.create({
        data: { userId: charlie.id, eventId: techSummit.id },
    });
    await prisma.registration.create({
        data: { userId: diana.id, eventId: techSummit.id },
    });
    console.log(`✅ 4 registrations created for: ${techSummit.title}`);

    // Welcome Party - Past event
    await prisma.registration.create({
        data: { userId: alice.id, eventId: welcomeParty.id },
    });
    await prisma.registration.create({
        data: { userId: bob.id, eventId: welcomeParty.id },
    });
    console.log(`✅ 2 registrations created for: ${welcomeParty.title}`);

    // Robotics Workshop - Niche event
    await prisma.registration.create({
        data: { userId: alice.id, eventId: roboticsWorkshop.id },
    });
    await prisma.registration.create({
        data: { userId: charlie.id, eventId: roboticsWorkshop.id },
    });
    console.log(`✅ 2 registrations created for: ${roboticsWorkshop.title}`);

    // VIP Networking - Fill to capacity (2 spots)
    await prisma.registration.create({
        data: { userId: bob.id, eventId: vipNetworking.id },
    });
    await prisma.registration.create({
        data: { userId: diana.id, eventId: vipNetworking.id },
    });
    console.log(`✅ 2 registrations created for: ${vipNetworking.title} (FULL)\n`);

    // ============================================
    // STEP 5: Create Event Feeds & Comments (MongoDB)
    // ============================================
    console.log('💬 Creating event feeds and comments...');

    // Tech Summit Feed
    await EventFeed.create({
        eventId: techSummit.id,
        posts: [
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Welcome to Tech Summit 2024! We have an amazing lineup of speakers and workshops planned. Stay tuned for the detailed schedule!',
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
                type: 'announcement',
                postId: randomUUID(),
            },
            {
                authorId: alice.id,
                authorName: alice.name,
                content: 'So excited for this! Will there be workshops on machine learning?',
                timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Yes! We have two ML workshops scheduled. One for beginners and one advanced session. Check the schedule page for details.',
                timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 3600000), // 4 days ago + 1 hour
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: bob.id,
                authorName: bob.name,
                content: 'Is a laptop required for the workshops?',
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: charlie.id,
                authorName: charlie.name,
                content: "Can't wait! This is going to be amazing! 🚀",
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'IMPORTANT: Please bring your student ID for check-in. Doors open at 8:30 AM. See you all there!',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                type: 'announcement',
                postId: randomUUID(),
            },
        ],
    });
    console.log(`✅ Event feed created for: ${techSummit.title}`);

    // Welcome Party Feed
    await EventFeed.create({
        eventId: welcomeParty.id,
        posts: [
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Welcome everyone! Food and drinks will be served starting at 6:30 PM. Live music starts at 7 PM!',
                timestamp: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 10, 12, 0),
                type: 'announcement',
                postId: randomUUID(),
            },
            {
                authorId: alice.id,
                authorName: alice.name,
                content: 'This was such a great event! Thanks for organizing!',
                timestamp: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 11, 10, 0),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: bob.id,
                authorName: bob.name,
                content: 'Had an amazing time! Met so many cool people!',
                timestamp: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 11, 14, 0),
                type: 'comment',
                postId: randomUUID(),
            },
        ],
    });
    console.log(`✅ Event feed created for: ${welcomeParty.title}`);

    // Robotics Workshop Feed
    await EventFeed.create({
        eventId: roboticsWorkshop.id,
        posts: [
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Get ready to build some robots! All materials will be provided. No prior experience necessary.',
                timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                type: 'announcement',
                postId: randomUUID(),
            },
            {
                authorId: alice.id,
                authorName: alice.name,
                content: 'Do we need to bring anything? Laptop?',
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Just bring yourself and your curiosity! We have laptops and all equipment ready.',
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 1800000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: charlie.id,
                authorName: charlie.name,
                content: 'Where exactly is the entrance to Engineering Lab 3?',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Take the main entrance of the Engineering Building, go to the 3rd floor, and it\'s the second door on the right. We\'ll have signs posted!',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3600000),
                type: 'comment',
                postId: randomUUID(),
            },
        ],
    });
    console.log(`✅ Event feed created for: ${roboticsWorkshop.title}`);

    // VIP Networking Feed
    await EventFeed.create({
        eventId: vipNetworking.id,
        posts: [
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'This exclusive event is now FULL. We have confirmed attendance from 3 Fortune 500 executives and 5 successful alumni entrepreneurs. Dress code: Business formal.',
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                type: 'announcement',
                postId: randomUUID(),
            },
            {
                authorId: bob.id,
                authorName: bob.name,
                content: 'Looking forward to this opportunity!',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: diana.id,
                authorName: diana.name,
                content: 'Thank you for this amazing opportunity! Any tips for making the most of the event?',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                type: 'comment',
                postId: randomUUID(),
            },
            {
                authorId: organizer.id,
                authorName: organizer.name,
                content: 'Prepare your elevator pitch, bring business cards if you have them, and don\'t be shy to introduce yourself. This is a great opportunity to make meaningful connections!',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 7200000),
                type: 'comment',
                postId: randomUUID(),
            },
        ],
    });
    console.log(`✅ Event feed created for: ${vipNetworking.title}\n`);

    // ============================================
    // Summary
    // ============================================
    console.log('✨ Seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log('   - Users: 6 (1 admin, 1 organizer, 4 students)');
    console.log('   - Venues: 4');
    console.log('   - Events: 4 (1 upcoming popular, 1 past, 1 niche, 1 full)');
    console.log('   - Registrations: 10');
    console.log('   - Event Feeds: 4 (with multiple posts each)\n');
    console.log('🔑 Test Credentials (all passwords: password123):');
    console.log(`   - Admin: admin@campus.com (ID: ${admin.id})`);
    console.log(`   - Organizer: organizer@campus.com (ID: ${organizer.id})`);
    console.log(`   - Student 1: alice@campus.com (ID: ${alice.id})`);
    console.log(`   - Student 2: bob@campus.com (ID: ${bob.id})`);
    console.log(`   - Student 3: charlie@campus.com (ID: ${charlie.id})`);
    console.log(`   - Student 4: diana@campus.com (ID: ${diana.id})\n`);
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await mongoose.disconnect();
        await prisma.$disconnect();
        console.log('👋 Disconnected from databases');
    });
